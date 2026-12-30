const fs = require('fs');
require('./load-catalog.cjs');
const { RAW_VEHICLES, VEHICLES } = require('../src/data/vehicles.ts');
const { MANUFACTURERS } = require('../src/data/manufacturers.ts');
const errors = [];
const routes = new Set();
for (const v of VEHICLES) {
  const route = v.manufacturerSlug + '/' + v.slug;
  if (routes.has(route)) errors.push('Duplicate route ' + route);
  routes.add(route);
  const m = MANUFACTURERS.find(m => m.slug === v.manufacturerSlug);
  if (!m || m.id !== v.manufacturerId) errors.push('Manufacturer mismatch ' + route);
  if (!v.generations.length || !v.generations[0].variants.length) errors.push('Missing generation or variants ' + route);
  for (const g of v.generations) for (const a of g.assets) {
    if (a.type === 'image' && a.url.startsWith('/images/') && !fs.existsSync('public' + a.url)) errors.push('Missing ' + a.url);
  }
}
const summary = { records: VEHICLES.length, active: VEHICLES.filter(v => v.status === 'Active').length,
  manufacturers: MANUFACTURERS.length, rawRecords: RAW_VEHICLES.length, errors };
console.log(JSON.stringify(summary, null, 2));
if (errors.length) process.exitCode = 1;
