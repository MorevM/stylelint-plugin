#!/bin/sh
set -eu

consumer=$(mktemp -d)
trap 'rm -rf "$consumer"' EXIT

if [ -n "${PACKAGE_TARBALL:-}" ]; then
	tarball=$(node -p "require('node:fs').realpathSync(process.env.PACKAGE_TARBALL)")
else
	tarball="$consumer/plugin.tgz"
	pnpm build
	pnpm pack --ignore-scripts --out "$tarball"
fi

stylelint_version=${STYLELINT_VERSION:-$(node -p "require('stylelint/package.json').version")}
node_major=$(node -p 'process.versions.node.split(".")[0]')
cp scripts/package-consumer/* "$consumer/"
cd "$consumer"
npm init --yes > /dev/null
npm install --engine-strict --no-audit --no-fund \
	"$tarball" "stylelint@$stylelint_version" typescript@6 "@types/node@$node_major"
node lint.mjs

cp exports.mts exports.cts
npm exec -- tsc
node exports.mjs
node exports.cjs

printf 'Package checks passed on Node.js %s with Stylelint %s.\n' \
	"$(node -v)" "$(node -p "require('stylelint/package.json').version")"
