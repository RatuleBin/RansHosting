const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../index.php'), 'utf8');
const fields = { 'rh-sort': { value: 'amount' }, 'rh-owner-filter': { value: 'Alpha' }, 'rh-type-filter': { value: 'domain' }, 'rh-search': { value: 'test' }, 'rh-toggle-all': { dataset: {} } };
const rhState = { tab: 'expired', open: new Set() };
const ctx = vm.createContext({ rhState, $: id => fields[id], rhBalance: row => row.balanceDue, RH: { bdtRates: { USD: 120 }, bdtCurrencies: { '$': 'USD', 'CA$': 'CAD' } } });
const part = (a, b) => source.slice(source.indexOf(a), source.indexOf(b));
vm.runInContext(part('function rhResetFilters', 'function rhGroupHead') + part('function rhOutstandingBdt', 'function rhRenderStats') + part('function rhUpdateExpandAll', 'function rhSetOpen'), ctx);
const rows = [
  { id: 1, domain: 'z.example', owner: 'Alpha', balanceDue: 800, currency: '৳', daysLeft: 1 },
  { id: 2, domain: 'a.example', owner: 'Zeta', balanceDue: 10, currency: '$', daysLeft: 2 },
  { id: 3, domain: 'm.example', owner: 'Other', balanceDue: 1000, currency: 'CA$', daysLeft: 0 },
];
assert.equal(ctx.rhSort(rows).map(row => row.id).join(','), '2,1,3');
assert.equal(ctx.rhGroupList(rows).map(([owner]) => owner).join(','), 'Zeta,Alpha,Other');
fields['rh-sort'].value = 'name';
assert.equal(ctx.rhGroupList(ctx.rhSort(rows)).map(([owner]) => owner).join(','), 'Zeta,Other,Alpha');
ctx.rhResetFilters();
assert.equal(rhState.tab, 'all');
assert.equal(fields['rh-type-filter'].value, 'all');
assert.equal(fields['rh-owner-filter'].value, 'all');
assert.equal(fields['rh-search'].value, '');
ctx.rhUpdateExpandAll([]);
assert.equal(fields['rh-toggle-all'].disabled, true);
rhState.open.add(1);
ctx.rhUpdateExpandAll([rows[0]]);
assert.equal(fields['rh-toggle-all'].textContent, 'Collapse all');
console.log('Service sorting and control checks passed');
