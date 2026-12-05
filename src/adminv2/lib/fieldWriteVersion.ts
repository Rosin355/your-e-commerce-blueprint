import type { AdminField } from './adminApi';

export function fieldWriteVersion(field: AdminField): number | null {
  if (!field.capabilities.canUpdate) return null;
  const token = field.expectedUpdateVersion === undefined ? field.version : field.expectedUpdateVersion;
  if (token === null || !Number.isSafeInteger(token)) return null;
  if (!field.capabilities.currentValueExists) return token === 0 ? token : null;
  return token > 0 && token === field.version ? token : null;
}
