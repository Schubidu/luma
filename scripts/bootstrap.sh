#!/usr/bin/env bash
# The Codespaces default image includes nvm. Use the existing toolchain when suitable.
set -e
ready() {
  node -e 'const [major,minor]=process.argv[1].split(".").map(Number)
    if (!import.meta.main || Number(process.versions.node.split(".")[0])<24 ||
      major<11 || (major===11 && minor<15)) process.exit(1)' --input-type=module "$(npm -v)"
}
if ! ready; then
  source "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  nvm install 24
  ready || { echo "Use Node 24 and npm 11.15 or newer." >&2; exit 1; }
fi
node scripts/bootstrap.js
