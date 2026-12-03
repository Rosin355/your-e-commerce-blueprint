import { decodeEditorialList } from "../../../supabase/functions/_shared/editorial-list-codec";
import type { ShopifyProduct } from "@/lib/shopify";

type Metafield = { value?: string | null; type?: string } | null | undefined;

type ProductNode = ShopifyProduct["node"];

export interface ProductAttribute {
  key: string;
  value: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeasonalCalendarSlot {
  id: "flowering" | "pruning" | "planting" | "harvest";
  label: string;
  value: string;
}

export interface BotanicalInfo {
  commonName: string | null;
  botanicalName: string | null;
  cultivationDifficulty: string | null;
}

export function parseSingleLineMetafield(mf: Metafield): string | null {
  const value = mf?.value?.trim();
  return value && value.length > 0 ? value : null;
}

// Shopify rich_text_field is a tree. Render only its text leaves through React.
function richTextParagraphs(raw: string): string[] {
  type Node = {type:string;value?:string;children?:Node[]};
  function block(node: Node): string {
    if (node.type === 'text' && typeof node.value === 'string') return node.value;
    if (!Array.isArray(node.children) || !['root','paragraph','heading','link','list','list-item'].includes(node.type)) throw Error('Nodo rich text inatteso');
    const inline = ['paragraph','heading','link','list-item'].includes(node.type);
    return node.children.map(block).join(inline ? '' : '\n');
  }
  try {
    const root = JSON.parse(raw);
    return root?.type === 'root' ? block(root).split('\n').map(s=>s.trim()).filter(Boolean) : [];
  } catch { return []; }
}

export function parseMultilineMetafield(mf: Metafield, fallback: string[] = []): string[] {
  if (!mf?.value) return fallback;
  if (mf.type === 'rich_text_field') return richTextParagraphs(mf.value);
  if (mf.type === 'json' || mf.type === 'list.single_line_text_field') {
    try { return decodeEditorialList(mf.value, mf.type); } catch { return fallback; }
  }
  const items = mf.value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}

/** New benefits only: fail closed on incompatible data, suppress exact cross-section duplicates. */
export function parseKeyBenefits(mf: { value?: string | null; type?: string } | null | undefined, alreadyVisible: readonly string[] = []): string[] {
  if (!mf?.value || !mf.type) return [];
  try {
    const existing = new Set(alreadyVisible);
    return decodeEditorialList(mf.value, mf.type).filter(item => !existing.has(item));
  } catch { return []; }
}

function parseJsonMetafield<T>(mf: Metafield): T | null {
  const raw = mf?.value?.trim();
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function parseProductAttributes(mf: Metafield): ProductAttribute[] {
  const parsed = parseJsonMetafield<unknown>(mf);
  if (!Array.isArray(parsed)) return [];
  const items: ProductAttribute[] = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const key = typeof obj.key === "string" ? obj.key.trim() : "";
    const value = typeof obj.value === "string" ? obj.value.trim() : "";
    if (key && value) items.push({ key, value });
  }
  return items;
}

export function parseFaqItems(mf: Metafield): FaqItem[] {
  const parsed = parseJsonMetafield<unknown>(mf);
  if (!Array.isArray(parsed)) return [];
  const items: FaqItem[] = [];
  for (const entry of parsed) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    const question = typeof obj.question === "string" ? obj.question.trim() : "";
    const answer = typeof obj.answer === "string" ? obj.answer.trim() : "";
    if (question && answer) items.push({ question, answer });
  }
  return items;
}

export function parseBotanicalInfo(node: ProductNode): BotanicalInfo {
  return {
    commonName: parseSingleLineMetafield(node.commonName),
    botanicalName: parseSingleLineMetafield(node.botanicalName),
    cultivationDifficulty: parseSingleLineMetafield(node.cultivationDifficulty),
  };
}

export function parseSeasonalCalendar(node: ProductNode): SeasonalCalendarSlot[] {
  const slots: Array<{ id: SeasonalCalendarSlot["id"]; label: string; mf: Metafield }> = [
    { id: "flowering", label: "Fioritura", mf: node.floweringPeriod },
    { id: "pruning", label: "Potatura", mf: node.pruningPeriod },
    { id: "planting", label: "Messa a dimora", mf: node.plantingPeriod },
    { id: "harvest", label: "Raccolta", mf: node.harvestPeriod },
  ];
  const result: SeasonalCalendarSlot[] = [];
  for (const slot of slots) {
    const value = parseSingleLineMetafield(slot.mf);
    if (value) result.push({ id: slot.id, label: slot.label, value });
  }
  return result;
}

/**
 * Riconosce un prodotto "rose" per decidere se mostrare l'Ibridatore.
 * Segnale primario: Shopify product type == "Rose" (case-insensitive, tollera plurale/parziale).
 * Fallback: tag prodotto che contiene "rosa"/"rose".
 * NB: evita match troppo larghi (es. "rosmarino") ancorando alla radice "ros" + confine parola.
 */
export function isRoseProduct(node: ProductNode): boolean {
  const type = (node.productType ?? "").toLowerCase().trim();
  if (/\bros[ae]\b/.test(type)) return true;

  const tags = Array.isArray(node.tags) ? node.tags : [];
  return tags.some((tag) => /\bros[ae]\b/.test((tag ?? "").toLowerCase().trim()));
}

export type DifficultyLevel = "easy" | "medium" | "hard" | "unknown";

export function getDifficultyLevel(value: string | null): DifficultyLevel {
  if (!value) return "unknown";
  const normalized = value.toLowerCase().trim();
  if (/\b(facile|bassa|easy|semplice|principiante)\b/.test(normalized)) return "easy";
  if (/\b(media|intermedia|medium|moderata)\b/.test(normalized)) return "medium";
  if (/\b(esperto|alta|difficile|hard|avanzato)\b/.test(normalized)) return "hard";
  return "unknown";
}
