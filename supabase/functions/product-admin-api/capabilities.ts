// Fase 2B — Capability field-by-field calcolate esclusivamente sul server.
import { editableColorRow, isColorKey, manualColorDefinition } from '../_shared/admin-plant-colors.ts';
import { isCatalogFaq, isManualDraftCuriosity } from "./field-policy.ts";
import {
  canManageLockedManualValues,
  canWrite,
  canWriteCanary,
} from "./permissions.ts";
import { isCanaryField, type WriteMode } from "./commands.ts";
import { isFieldEditable, currentValueOf } from "./validation.ts";
import type { AppRole, CurrentValueRow, FieldDefinition } from "./types.ts";
import { aiValueEligibility } from "../_shared/admin-ai-core.ts";
import { isClientCreatableMissingFieldKey } from "./field-policy.ts";

export type ProductEntityType = "simple" | "variable" | "variation";

export type FieldCapabilityReason =
  | "allowed"
  | "writes_disabled"
  | "role_forbidden"
  | "not_applicable"
  | "definition_readonly"
  | "canary_field_not_allowed"
  | "current_value_missing"
  | "current_value_locked"
  | "legacy_review_not_required"
  | "phase_2c"
  | "ai_not_allowed"
  | "manual_only"
  | "structural_field"
  | "unsupported_ai_strategy"
  | "empty_or_unsupported_value"
  | "product_inactive";

export interface FieldCapabilities {
  definitionEditable: boolean;
  manualOnly: boolean;
  isLocked: boolean;
  protectedOnReimport: boolean;
  aiAllowed: boolean;
  appliesTo: FieldDefinition["applies_to"];
  applicable: boolean;
  currentValueExists: boolean;
  canUpdate: boolean;
  canConfirmLegacy: boolean;
  canRejectLegacy: boolean;
  canSuggestAi: boolean;
  updateBlockReason: FieldCapabilityReason;
  confirmLegacyBlockReason: FieldCapabilityReason;
  rejectLegacyBlockReason: FieldCapabilityReason;
  aiBlockReason: FieldCapabilityReason;
}

export interface CapabilityContext {
  roles: AppRole[];
  writesEnabled: boolean;
  writeMode: WriteMode;
  productActive?: boolean;
  scopedActions?: string[];
  scopedFieldKeys?: string[];
  aiEnabled?: boolean;
  syncAllowed?: boolean;
  aiFieldKeys?: readonly string[];
  syncFieldKeys?: readonly string[];
}

/** Simple e variable/parent usano campi product; solo variation usa campi variant. */
export function appliesToEntity(
  appliesTo: FieldDefinition["applies_to"],
  entityType: ProductEntityType,
): boolean {
  if (appliesTo === "both") return true;
  if (entityType === "variation") return appliesTo === "variant";
  return appliesTo === "product";
}

function writeGate(
  def: FieldDefinition,
  row: CurrentValueRow | undefined,
  entityType: ProductEntityType,
  context: CapabilityContext,
): FieldCapabilityReason {
  if (!context.writesEnabled) return "writes_disabled";
  if (def.key === 'faq') {
    if (entityType === 'variation') return 'not_applicable';
    if (!context.productActive) return 'product_inactive';
    if (context.writeMode !== 'full' || !context.roles.includes('editor') ||
        !context.scopedFieldKeys?.includes('faq') || !context.scopedActions?.includes('update_field')) return 'role_forbidden';
    if (!isCatalogFaq(def)) return 'definition_readonly';
  }
  if (isColorKey(def.key)) {
    if (entityType === 'variation') return 'not_applicable';
    if (!context.productActive) return 'product_inactive';
    if (context.writeMode !== 'full' || !context.roles.includes('editor') ||
        !context.scopedFieldKeys?.includes(def.key) || !context.scopedActions?.includes('update_field')) return 'role_forbidden';
    if (!manualColorDefinition(def)) return 'definition_readonly';
    if (row && !editableColorRow(row)) return 'current_value_locked';
  }
  if (context.scopedFieldKeys && !context.scopedFieldKeys.includes(def.key)) {
    return context.writeMode === "canary" ? "canary_field_not_allowed" : "role_forbidden";
  }

  const roleAllowed = context.writeMode === "canary"
    ? canWriteCanary(context.roles)
    : canWrite(context.roles);
  if (!roleAllowed) return "role_forbidden";

  if (!appliesToEntity(def.applies_to, entityType)) return "not_applicable";
  if (!isFieldEditable(def).ok) return "definition_readonly";
  if (context.writeMode === "canary" && !isCanaryField(def)) {
    return "canary_field_not_allowed";
  }
  return "allowed";
}

export function calculateFieldCapabilities(
  def: FieldDefinition,
  row: CurrentValueRow | undefined,
  entityType: ProductEntityType,
  context: CapabilityContext,
): FieldCapabilities {
  const applicable = appliesToEntity(def.applies_to, entityType);
  const baseReason = writeGate(def, row, entityType, context);
  const locked = row?.is_locked === true;
  const legacyReview = !isColorKey(def.key) && row?.review_status === "legacy_unverified";
  const manualAdmin = def.manual_only &&
    canManageLockedManualValues(context.roles);
  const clientMissingCreate = isCatalogFaq(def) || manualColorDefinition(def) ||
    ((!def.manual_only || isManualDraftCuriosity(def)) && isClientCreatableMissingFieldKey(def.key));

  const updateReason = context.scopedActions && !context.scopedActions.includes("update_field") ? "role_forbidden" : baseReason !== "allowed"
    ? baseReason
    : !row && !manualAdmin && !clientMissingCreate
    ? "current_value_missing"
    : locked && !manualAdmin
    ? "current_value_locked"
    : "allowed";

  // La RPC consente confirm_legacy_value anche quando is_locked=true.
  const confirmReason = context.scopedActions && !context.scopedActions.includes("confirm_legacy_value") ? "role_forbidden" : baseReason !== "allowed"
    ? baseReason
    : !row
    ? "current_value_missing"
    : !legacyReview
    ? "legacy_review_not_required"
    : "allowed";

  // La RPC rifiuta reject_legacy_value sui current value locked.
  const rejectReason = context.scopedActions && !context.scopedActions.includes("reject_legacy_value") ? "role_forbidden" : baseReason !== "allowed"
    ? baseReason
    : !row
    ? "current_value_missing"
    : locked
    ? "current_value_locked"
    : !legacyReview
    ? "legacy_review_not_required"
    : "allowed";

  const effectiveAiAllowed = (!context.aiFieldKeys || context.aiFieldKeys.includes(def.key)) && def.ai_allowed && !def.manual_only && applicable;
  const ordinaryEligibility = aiValueEligibility(def, row);
  const candidateValue = row ? currentValueOf(row) : null;
  const aiEligibility = ['current_value_missing','empty_or_unsupported_value'].includes(ordinaryEligibility) && (candidateValue == null || candidateValue === '' || (Array.isArray(candidateValue) && candidateValue.length===0)) &&
    ['description','optimized_description','short_description','key_benefits','key_features','special_bullets'].includes(def.key) && !row?.is_locked && effectiveAiAllowed && !def.manual_only ? 'allowed' : ordinaryEligibility;
  const aiReason = (context.aiEnabled === false || (context.aiFieldKeys && !context.aiFieldKeys.includes(def.key))) ? "phase_2c" : context.productActive === false
    ? "product_inactive"
    : baseReason !== "allowed"
    ? baseReason
    : aiEligibility;

  return {
    definitionEditable: def.editable,
    manualOnly: def.manual_only,
    isLocked: locked,
    // La protezione è conservativa: una policy del registry non può essere
    // indebolita da un flag false eventualmente presente sulla singola riga.
    protectedOnReimport: def.protected_on_reimport ||
      row?.protected_on_reimport === true,
    aiAllowed: effectiveAiAllowed,
    appliesTo: def.applies_to,
    applicable,
    currentValueExists: !!row,
    canUpdate: updateReason === "allowed",
    canConfirmLegacy: confirmReason === "allowed",
    canRejectLegacy: rejectReason === "allowed",
    canSuggestAi: aiReason === "allowed",
    updateBlockReason: updateReason,
    confirmLegacyBlockReason: confirmReason,
    rejectLegacyBlockReason: rejectReason,
    aiBlockReason: aiReason,
  };
}
