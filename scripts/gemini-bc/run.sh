#!/usr/bin/env bash
# The online transport is reachable only from the explicit run-bc subcommand.
set -euo pipefail
umask 077
mode=${1:-plan}
case "$mode" in
  preflight|run-bc)
    if [[ $# != 2 || ! $2 =~ ^[0-9a-f]{64}$ ]]; then echo "Serve l'impronta SHA-256 approvata dal titolare." >&2; exit 2; fi ;;
  plan|test|init|credential-id|blind|score|reconcile)
    if [[ $# -gt 1 ]]; then echo 'Argomenti inattesi.' >&2; exit 2; fi ;;
  *) echo 'Uso: run.sh plan|test|init|credential-id|preflight SHA256|run-bc SHA256|blind|score|reconcile' >&2; exit 2 ;;
esac
root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
base=62680d61134d816e195525f5d3222dd681e4c07d
release=d31c88177159b1a3d5ab81fb53c9e79eedac5ee9
stage=$(mktemp -d)
stage=$(cd "$stage" && pwd -P)
trap 'rm -rf -- "$stage"' EXIT
mkdir "$stage/release"
git -C "$root" archive "$release" supabase/functions/_shared supabase/functions/product-admin-ai | tar -xf - -C "$stage/release"
git -C "$root" archive "$base" scripts/offline/editor-qualita | tar -xf - -C "$stage"
cp "$stage/scripts/offline/editor-qualita/"*.ts "$stage/"
cp "$root/scripts/gemini-bc/"*.ts "$stage/"
export DENO_NO_UPDATE_CHECK=1 DENO_NO_PROMPT=1
common=(--no-config --no-lock --no-npm --cached-only --no-prompt --deny-run)
cd "$stage"
if [[ $mode == test ]]; then
  mkdir "$stage/test-data"
  deno test "${common[@]}" --deny-env --deny-net --allow-read="$stage" --allow-write="$stage/test-data" ./pair_test.ts ./phase4_test.ts
  exit
fi
# Canonical OS account home, independent of the checkout and caller's environment.
account_dir=$(python3 -c 'import os,pwd; print(os.path.realpath(pwd.getpwuid(os.getuid()).pw_dir))')
private_dir="$account_dir/.onlinegarden-gemini-bc-62680d6"
if git -C "$account_dir" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo 'La directory privata deve essere fuori da Git.' >&2; exit 1
fi
permissions=(--deny-net --deny-env --deny-write)
case "$mode" in
  init|blind|score) permissions=(--deny-net --deny-env --allow-read="$private_dir" --allow-write="$private_dir") ;;
  reconcile) permissions=(--deny-net --deny-env --allow-read="$private_dir" --deny-write) ;;
  credential-id) permissions=(--deny-net --allow-env=OG_YUCCA_BC_GATEWAY_KEY --deny-write) ;;
  preflight) permissions=(--deny-net --allow-env=OG_YUCCA_BC_GATEWAY_KEY --allow-read="$private_dir" --deny-write) ;;
  run-bc) permissions=(--allow-net=ai.gateway.lovable.dev:443 --allow-env=OG_YUCCA_BC_GATEWAY_KEY --allow-read="$private_dir" --allow-write="$private_dir") ;;
esac
deno run "${common[@]}" "${permissions[@]}" ./main.ts "$mode" "$private_dir" "${2:-}"
