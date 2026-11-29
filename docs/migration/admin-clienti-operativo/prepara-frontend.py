"""Produce su stdout la patch frontend #84 per la revisione Git indicata. Nessuna scrittura Git."""
import difflib
import subprocess
import sys

SOURCE = 'f82b99afe67ae65e2dacdda13cd913c142ba0d40'
PARENT = '3684bf6e29d93a90a5ea3a6609e3f71b849c6157'
APP = 'src/App.tsx'
PATHS = [
    'src/adminv2/pages/CustomerArchivePage.tsx',
    'src/adminv2/components/AdminShell.tsx',
    'src/adminv2/hooks/useAdminData.ts',
    'src/integrations/supabase/types.ts',
]


def git(*args):
    return subprocess.check_output(['git', *args], encoding='utf-8')


def unique(lines, fragment):
    matches = [line for line in lines if fragment in line]
    if len(matches) != 1:
        raise ValueError('Contesto della route divergente')
    return matches[0]


def main():
    if len(sys.argv) not in (2, 3):
        sys.exit('Uso: prepara-frontend.py REVISIONE_BASE [REVISIONE_PR84] > candidato.patch')
    base = git('rev-parse', '--verify', '--end-of-options', sys.argv[1] + '^{commit}').strip()
    source = git('rev-parse', '--verify', '--end-of-options', sys.argv[2] + '^{commit}').strip() if len(sys.argv) == 3 else SOURCE
    subprocess.run(['git', 'merge-base', '--is-ancestor', SOURCE, source], check=True)
    candidate = git('show', source + ':' + APP).splitlines(keepends=True)
    before = git('show', base + ':' + APP).splitlines(keepends=True)
    if any('CustomerArchive' in line or 'path="clienti-storici"' in line for line in before):
        sys.exit('Route archivio già presente: riconciliare prima la base')
    after = before.copy()
    after.insert(after.index(unique(after, 'const AdminGuard = lazy(')), unique(candidate, 'const CustomerArchive = lazy('))
    guard = unique(after, '<Route path="/admin" element=')
    if '<AdminV2Guard />' not in guard:
        sys.exit('Protezione Admin della base divergente')
    after.insert(after.index(guard) + 1, unique(candidate, '<Route path="clienti-storici"'))
    # Le sole quattro modifiche restanti sono estratte dalla PR, senza copiare file condivisi.
    output = git('diff', '--binary', '--no-ext-diff', PARENT, source, '--', *PATHS)
    sys.stdout.write(output + ''.join(difflib.unified_diff(before, after, 'a/'+APP, 'b/'+APP)))


if __name__ == '__main__':
    main()
