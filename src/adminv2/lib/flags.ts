import type { AdminContext } from './adminApi';
import { ADMIN_READ_ONLY_RELEASE } from './readOnlyRelease';
// F6 — Feature flag tecnici (transizione). Nessun flag abilita scritture:
// lo stato di sola lettura arriva sempre dal server (product-admin-api).
const read = (key: string, fallback: string) =>
  (import.meta.env[key as keyof ImportMetaEnv] as string | undefined) ?? fallback;

/** Strumenti e route legacy: visibili solo a tech_admin durante la transizione. */
export const LEGACY_TOOLS_ENABLED = !ADMIN_READ_ONLY_RELEASE && read('VITE_ADMIN_LEGACY_TOOLS', 'true') !== 'false';

/** Authorized botanical release; false remains a frontend-only rollback switch. */
export const MARCO_EDITOR_ENABLED = !ADMIN_READ_ONLY_RELEASE && read('VITE_MARCO_EDITOR_ENABLED', 'true') !== 'false';

export function canOpenBotanicalDrafts(context?: AdminContext) {
  return MARCO_EDITOR_ENABLED && context?.ordinaryCatalog && context.canWrite &&
    context.roles.includes('editor') && context.editableFieldKeys?.includes('description');
}
