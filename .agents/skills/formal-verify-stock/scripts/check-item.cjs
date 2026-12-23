const fs = require('node:fs');
const ts = require('typescript');

const source = fs.readFileSync('src/app/portfolio/summary/item.ts', 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
const exportsObject = {};
new Function('exports', js)(exportsObject);

const prices = Array.from({ length: 41 }, (_, i) => i - 20);
const costs = [null, ...prices];
let checked = 0;

for (const name of ['TWSEItem', 'OTCItem', 'ETFItem']) {
  const ItemClass = exportsObject[name];
  for (const price of prices) {
    for (const cost of costs) {
      const item = new ItemClass('test', 'test', price, cost);
      const diff = item.priceDiff;
      const percent = item.percentDiff;
      const fail = (property) => {
        throw new Error(JSON.stringify({ property, name, price, cost, diff, percent }));
      };
      if (cost === null) {
        if (diff !== null || percent !== null) fail('missing cost');
      } else {
        if (diff !== price - cost) fail('price difference');
        if (diff + cost !== price) fail('difference reconstruction');
        if (cost === 0) {
          if (percent !== null) fail('zero cost');
        } else {
          if (typeof percent !== 'number' || !Number.isFinite(percent)) fail('finite return');
          if (Math.abs(percent - diff / cost) > 0.000050000001) fail('rounding error bound');
        }
      }
      checked++;
    }
  }
}
console.log('PASS: ' + checked + ' cases across three item types (integer domain -20..20, nullable cost).');

