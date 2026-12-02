// electron-builder leaves node_modules out of extraResources, so copy the Remotion runtime in after packing,
// before the installer is made.
const fs = require('node:fs');
const path = require('node:path');

exports.default = async function afterPack(context) {
  const src = path.join(context.packager.projectDir, 'runtime', 'node_modules');
  const dst = path.join(context.appOutDir, 'resources', 'runtime', 'node_modules');
  if (!fs.existsSync(src)) throw new Error('runtime/node_modules is missing. Run: npm ci --prefix runtime');
  fs.rmSync(dst, { recursive: true, force: true });
  fs.cpSync(src, dst, { recursive: true, dereference: true, filter: (p) => !p.includes(`${path.sep}.cache${path.sep}`) && !p.endsWith(`${path.sep}.cache`) });
  console.log(`  • copied Remotion runtime  to=${dst}`);
};
