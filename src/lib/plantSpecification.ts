// Exclude only absent values or the standalone editorial placeholder.
// A longer editorial note containing the same words remains visible.
export function hasSpecValue(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 &&
    !/^da\s+confermare$/iu.test(value.trim());
}
