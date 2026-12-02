const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const name of ['blocky', 'knit', 'illus']) {
    const p = await b.newPage({ viewport: { width: 600, height: 1000 } });
    p.on('pageerror', e => console.log(name, 'ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(name, m.text()));
    await p.goto('http://localhost:8766/' + name + '.html');
    if (name !== 'illus') await p.waitForFunction(() => window.done, null, { timeout: 60000 });
    await p.waitForTimeout(300); await p.screenshot({ path: name + '.png' });
  }
  await b.close();
})();
