#!/usr/bin/env bash
# The audit branch and the deployed Admin have different histories. Never switch
# the caller's checkout or fetch a release from inside an offline test.
set -euo pipefail
root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
release=d31c88177159b1a3d5ab81fb53c9e79eedac5ee9
if ! git -C "$root" cat-file -e "$release^{commit}"; then
  echo "Serve l'oggetto Git della release d31c881 nel clone locale (branch codex/ai-product-editor-v3-20261127)." >&2
  exit 1
fi
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
mkdir "$stage/release"
git -C "$root" archive "$release" supabase/functions/_shared supabase/functions/product-admin-ai |
  tar -x -C "$stage/release"
cp "$root/scripts/offline/editor-qualita/"*.ts "$stage/"
cd "$stage"
export DENO_NO_UPDATE_CHECK=1 DENO_NO_PROMPT=1
args=(--no-config --no-lock --no-npm --cached-only --no-prompt --deny-net --deny-env --deny-write --deny-run)
case "${1:-test}" in
  test) deno test "${args[@]}" ./quality_test.ts ;;
  report) deno run "${args[@]}" ./comparison.ts ;;
  *) echo 'Uso: bash scripts/offline/editor-qualita/run.sh [test|report]' >&2; exit 2 ;;
esac
