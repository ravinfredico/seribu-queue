const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, url] of [['flat2d', 'flat2d.html'], ['blocky', 'three3d.html?mode=blocky'], ['toy', 'three3d.html?mode=toy']]) {
    const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
    p.on('pageerror', e => console.log(name, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(name, m.text()));
    await p.goto('http://localhost:8765/' + url);
    if (name !== 'flat2d') await p.waitForFunction(() => window.done, null, { timeout: 30000 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: name + '.png' });
  }
  await b.close();
})();
