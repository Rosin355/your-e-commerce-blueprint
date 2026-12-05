import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  CLIENT_CREATABLE_MISSING_FIELD_KEYS,
  DIFFICULTY_OPTIONS,
  MONTHS,
  isClientCreatableMissingFieldKey,
} from "../../supabase/functions/_shared/admin-v2-field-policy.ts";
import { isCanaryField } from "../../supabase/functions/_shared/admin-v2-commands.ts";
import {
  validateCommand,
  validateValue,
} from "../../supabase/functions/_shared/admin-v2-validation.ts";
import {
  calculateFieldCapabilities,
} from "../../supabase/functions/product-admin-api/capabilities.ts";
import { serializeField } from "../../supabase/functions/product-admin-api/serializers.ts";
import type {
  CurrentValueRow,
  FieldDefinition,
} from "../../supabase/functions/_shared/admin-v2-types.ts";
import {
  editorKind,
  isEditorValueSupported,
  normalizeEditorValue,
} from "../../src/adminv2/lib/fieldValueCodecs.ts";

function definition(overrides: Partial<FieldDefinition> = {}): FieldDefinition {
  return {
    key: "periodo_di_fioritura",
    label: "Periodo di fioritura",
    field_group: "botanical",
    editor_type: "multiselect",
    data_type: "array",
    visible: true,
    editable: true,
    ai_allowed: false,
    manual_only: false,
    publishable: true,
    required: false,
    protected_on_reimport: true,
    applies_to: "product",
    sort_order: 1,
    help_text: null,
    validation_rules: { enum: MONTHS },
    shopify_mapping: {
      type: "metafield",
      namespace: "custom",
      key: "periodo_di_fioritura",
    },
    review_policy: "none",
    ...overrides,
  };
}

const writable = {
  roles: ["admin"] as const,
  writesEnabled: true,
  writeMode: "canary" as const,
};

function currentSeasonalValue(value: string[]): CurrentValueRow {
  return {
    id: "value-1",
    product_id: "product-1",
    sku: "OG_TEST",
    field_key: "periodo_di_fioritura",
    entity_type: "product",
    value_text: null,
    value_number: null,
    value_json: value,
    value_origin: "manual",
    origin: "manual",
    review_status: "approved",
    publish_blocked: false,
    protected_on_reimport: true,
    source_snapshot_id: null,
    is_locked: false,
    version: 1,
    updated_at: "2026-10-06T00:00:00Z",
  };
}

test("allowlist missing-value contiene campi stagionali e soli campi editoriali previsti", () => {
  assert.deepEqual([...CLIENT_CREATABLE_MISSING_FIELD_KEYS], [
    "periodo_di_fioritura",
    "periodo_di_messa_a_dimora",
    "periodo_di_raccolta",
    "periodo_ottimale_di_potatura",
    "attributi_prodotto", "origini_e_habitat", "conosci_meglio_la_tua_pianta", "come_prendersene_cura", "care_info", "curiosita",
    "description", "optimized_description", "short_description", "tags", "title", "seo_title", "seo_description", "key_benefits", "key_features", "special_bullets",
    "difficolta_di_coltivazione",
  ]);
  for (const key of CLIENT_CREATABLE_MISSING_FIELD_KEYS) {
    assert.equal(isClientCreatableMissingFieldKey(key), true, key);
    assert.equal(isCanaryField({ key, manual_only: false }), !['attributi_prodotto','origini_e_habitat','conosci_meglio_la_tua_pianta','come_prendersene_cura','care_info','curiosita','tags','key_benefits','key_features','special_bullets'].includes(key), key);
  }
  for (const key of [
    "price",
    "inventory_quantity",
    "handle",
    "publication_status",
    "shopify_product_id",
    "faq",
    "raw_unmapped",
  ]) {
    assert.equal(isClientCreatableMissingFieldKey(key), false, key);
  }
});

test("campo stagionale mancante espone versione zero, capability e multiselect", () => {
  const def = definition();
  const capabilities = calculateFieldCapabilities(def, undefined, "simple", writable);
  assert.equal(capabilities.applicable, true);
  assert.equal(capabilities.definitionEditable, true);
  assert.equal(capabilities.currentValueExists, false);
  assert.equal(capabilities.canUpdate, true);
  assert.equal(capabilities.updateBlockReason, "allowed");

  const field = serializeField(def, undefined, "simple", writable);
  assert.equal(field.version, 0);
  assert.equal(field.value, null);
  assert.equal(editorKind(field), "month_multiselect");
  assert.equal(isEditorValueSupported(field, null), true);
});

test("missing periodo_di_fioritura accetta solo string[] canonico", () => {
  const def = definition();
  const value = ["Marzo", "Aprile"];
  assert.equal(validateCommand("update_field", def, undefined, value, {
    expectedVersion: 0,
  }).ok, true);
  assert.deepEqual(
    normalizeEditorValue(serializeField(def, undefined, "simple", writable), value),
    { ok: true, value },
  );
  assert.equal(validateCommand("update_field", def, undefined, ["Marzo"], {
    expectedVersion: 0,
  }).ok, true);
  assert.equal(validateCommand("update_field", def, undefined, [], {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
  assert.deepEqual(
    normalizeEditorValue(serializeField(def, undefined, "simple", writable), []),
    { ok: false, message: "Seleziona almeno un mese." },
  );

  assert.equal(validateCommand("update_field", def, undefined, "Marzo", {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
  assert.equal(validateCommand("update_field", def, undefined, ["Marzo", "Primavera"], {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
  assert.equal(validateCommand("update_field", def, undefined, ["Marzo", "Marzo"], {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
  assert.equal(validateCommand("update_field", def, undefined, ["Aprile", "Marzo"], {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
});

test("periodo stagionale esistente non può essere svuotato tramite update_field", () => {
  const result = validateCommand(
    "update_field",
    definition(),
    currentSeasonalValue(["Marzo"]),
    [],
    { expectedVersion: 1 },
  );
  assert.equal(result.code, "VALIDATION_ERROR");
  assert.equal(result.message, "Seleziona almeno un mese.");
});

test("difficolta mancante usa select ed enum chiuso", () => {
  const def = definition({
    key: "difficolta_di_coltivazione",
    label: "Difficoltà",
    editor_type: "select",
    data_type: "text",
    validation_rules: { enum: DIFFICULTY_OPTIONS },
    shopify_mapping: {
      type: "metafield",
      namespace: "custom",
      key: "difficolta_di_coltivazione",
    },
  });
  assert.equal(validateCommand("update_field", def, undefined, "Media", {
    expectedVersion: 0,
  }).ok, true);
  assert.equal(validateCommand("update_field", def, undefined, "Esperto", {
    expectedVersion: 0,
  }).code, "VALIDATION_ERROR");
  const field = serializeField(def, undefined, "simple", writable);
  assert.equal(editorKind(field), "select");
  assert.equal(isEditorValueSupported(field, null), true);
});

test("campo mancante non allowlisted resta FIELD_NOT_EDITABLE", () => {
  const result = validateCommand(
    "update_field",
    definition({
      key: "care_guide",
      editor_type: "textarea",
      data_type: "text",
      validation_rules: {},
      shopify_mapping: { type: "core", field: "descriptionHtml" },
    }),
    undefined,
    "Nuova descrizione",
    { expectedVersion: 0 },
  );
  assert.equal(result.code, "FIELD_NOT_EDITABLE");
});

test("creazione manual_only esistente resta riservata al canale Admin", () => {
  const manual = definition({
    key: "nome_comune",
    editor_type: "text",
    data_type: "text",
    manual_only: true,
    validation_rules: {},
  });
  assert.equal(validateCommand("update_field", manual, undefined, "Rosa", {
    expectedVersion: 0,
    allowLockedManual: true,
  }).ok, true);
  assert.equal(validateCommand("update_field", manual, undefined, "Rosa", {
    expectedVersion: 0,
    allowLockedManual: false,
  }).code, "FIELD_NOT_EDITABLE");
});

test("salvataggio interno resta separato dalla rete Shopify e dalla sync esplicita", async () => {
  const api = await readFile(
    new URL("../../supabase/functions/product-admin-api/index.ts", import.meta.url),
    "utf8",
  );
  const migration = await readFile(
    new URL(
      "../../supabase/migrations/20261006170000_admin_missing_field_creation.sql",
      import.meta.url,
    ),
    "utf8",
  );
  const drizzleMigration = await readFile(
    new URL(
      "../../drizzle/migrations/0012_admin_missing_field_creation.sql",
      import.meta.url,
    ),
    "utf8",
  );
  const fieldCard = await readFile(
    new URL("../../src/adminv2/components/FieldCard.tsx", import.meta.url),
    "utf8",
  );
  assert.match(api, /if \(action === "sync_field"\)/);
  assert.match(api, /syncFieldToShopify/);
  assert.match(fieldCard, /field\.capabilities\.currentValueExists/);
  assert.match(fieldCard, /seasonalDraftEmpty/);
  assert.match(fieldCard, /Seleziona almeno un mese\./);
  assert.match(fieldCard, /!dirty \|\| seasonalDraftEmpty/);
  assert.doesNotMatch(migration, /\b(?:fetch|curl|http_post|net\.http_)\b/i);
  assert.equal(drizzleMigration, migration);
  assert.match(migration, /'pending_publish'/);
  assert.match(migration, /'PENDING_SYNC'/);
  assert.equal(validateValue(definition(), ["Marzo", "Aprile"]).ok, true);
});

test('la UI utilizza esclusivamente il token concorrente autorizzato dal server', async () => {
  const { fieldWriteVersion } = await import('../../src/adminv2/lib/fieldWriteVersion');
  const field = (version: number|null, token: number|null|undefined, exists: boolean, allowed=true) =>
    ({version,expectedUpdateVersion:token,capabilities:{currentValueExists:exists,canUpdate:allowed}} as import('../../src/adminv2/lib/adminApi').AdminField);
  assert.equal(fieldWriteVersion(field(null,0,false)),0);
  assert.equal(fieldWriteVersion(field(null,undefined,false)),null);
  assert.equal(fieldWriteVersion(field(null,0,false,false)),null);
  assert.equal(fieldWriteVersion(field(3,2,true)),null);
  assert.equal(fieldWriteVersion(field(3,3,true)),3);
  assert.equal(fieldWriteVersion(field(0,undefined,false)),0);
});

test('cura Yucca, grant nominativo e destinazione verificata per il primo valore', () => {
  const def = definition({key:'care_info',editor_type:'textarea',data_type:'text',
    shopify_mapping:{type:'metafield',namespace:'custom',key:'care_info'}});
  const context = {roles:['editor' as const],writesEnabled:true,writeMode:'full' as const,scopedActions:['update_field']};
  const marco = serializeField(def,undefined,'simple',{...context,scopedFieldKeys:['care_info']});
  assert.equal(marco.expectedUpdateVersion,0);
  assert.equal(marco.shopifyDestination,'custom.care_info');
  const owner = serializeField(def,undefined,'simple',{...context,roles:['admin','editor'],scopedFieldKeys:['description']});
  assert.equal(owner.expectedUpdateVersion,null);
  assert.equal(owner.capabilities.updateBlockReason,'role_forbidden');
});
