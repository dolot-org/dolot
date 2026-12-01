#!/usr/bin/env bash
set -euo pipefail

fail() {
  printf '%s\n' "$*" >&2
  exit 1
}

download() {
  curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' \
    --retry 2 --output "$2" "$1"
}

install_release() {
  local platform arch asset tag base expected actual
  case "$(uname -s)" in
    Linux) platform=linux ;;
    Darwin) platform=macos ;;
    *) fail "Use install-mcp.ps1 on Windows" ;;
  esac
  case "$(uname -m)" in
    x86_64|amd64) arch=x64 ;;
    aarch64|arm64) arch=arm64 ;;
    *) fail "No prebuilt Dotlo MCP binary for this architecture. Use --from-source from a Dotlo checkout" ;;
  esac
  asset="dotlo-mcp-${platform}-${arch}"
  tag="${DOTLO_MCP_RELEASE:-mcp-v0.1.0}"
  [[ "$tag" =~ ^mcp-v[0-9][A-Za-z0-9.-]*$ ]] || fail "Set DOTLO_MCP_RELEASE to an MCP release tag"
  base="https://github.com/dolot-org/dolot/releases/download/$tag"

  download "$base/SHA256SUMS" "$workdir/SHA256SUMS" ||
    fail "Could not fetch $tag from GitHub. Use --from-source from a Dotlo checkout"
  download "$base/$asset" "$exe" || fail "Could not download $asset from $tag"
  expected=$(awk -v asset="$asset" '
    ($2 == asset || $2 == "*" asset) && length($1) == 64 && $1 ~ /^[[:xdigit:]]+$/ {
      hash = tolower($1)
      count++
    }
    END { if (count == 1) print hash; else exit 1 }
  ' "$workdir/SHA256SUMS") || fail "The release has no unique SHA-256 checksum for $asset"
  if command -v sha256sum >/dev/null; then
    actual=$(sha256sum < "$exe")
  else
    actual=$(shasum -a 256 < "$exe")
  fi
  [[ "${actual%% *}" == "$expected" ]] || fail "SHA-256 mismatch for $asset"
  chmod u+x "$exe"
}

from_source=false
if [[ "${1:-}" == --from-source ]]; then
  from_source=true
  shift
fi

if [[ $# == 0 && -z "${DOTLO_URL:-}" ]]; then
  read -r -p 'Dotlo instance URL: ' instance </dev/tty ||
    fail "Pass --url with the address of your Dotlo instance"
  [[ -n "$instance" ]] || fail "Enter the address of your Dotlo instance"
  set -- --url "$instance"
fi

workdir=$(mktemp -d "${TMPDIR:-/tmp}/dotlo-mcp.XXXXXXXX")
trap 'rm -r -- "$workdir"' EXIT
exe="$workdir/bin/dotlo-mcp"

if "$from_source"; then
  repo=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
  [[ -f "$repo/mcp/Cargo.toml" ]] || fail "Run --from-source from a Dotlo checkout"
  cargo install --locked --path "$repo/mcp" --root "$workdir"
else
  mkdir -p -- "$workdir/bin"
  install_release
fi

"$exe" install "$@"
