require('./load-catalog.cjs');
const fs = require('fs');
const path = require('path');
const { RAW_VEHICLES, VEHICLES } = require('../src/data/vehicles.ts');
const { MANUFACTURERS } = require('../src/data/manufacturers.ts');
const reviews = require('../src/data/image-reviews.json');
const attribution = require('../public/images/ATTRIBUTION.json');
const output = process.argv.includes('--write');
const issues = [];
const keys = new Set();
const reviewedFaceliftYears = { 'hyundai-creta.png': 2024, 'tata-nexon-facelift-rear.jpg': 2023 };
const records = RAW_VEHICLES.map(v => {
  const key = v.manufacturerSlug + '/' + v.slug;
  if (keys.has(key)) issues.push('Duplicate route: ' + key);
  keys.add(key);
  if (!MANUFACTURERS.some(m => m.slug === v.manufacturerSlug)) issues.push('Unknown manufacturer: ' + key);
  const files = [...new Set([v.heroImageUrl, ...v.generations.flatMap(g => g.assets.map(a => a.url))].filter(Boolean))];
  const photos = files.map(url => {
    const filename = path.basename(url);
    const a = attribution[filename];
    const r = reviews[filename];
    const exists = fs.existsSync(path.join('public/images', filename));
    if (!exists) issues.push('Missing file: ' + filename);
    if (!a?.author || !a?.license || !a?.commonsUrl) issues.push('Incomplete attribution: ' + filename);
    return {
      filename, actualPhotographedGeneration: r?.generation ?? 'Undetermined',
      indiaSpecMatchStatus: r?.status ?? 'Unverified',
      license: a?.license ?? null, photographer: a?.author ?? null,
      sourceUrl: a?.commonsUrl ?? null, originalUrl: a?.originalUrl ?? null,
      verificationStatus: r?.status ?? 'Unverified',
      visualEvidence: r?.evidence ?? 'Contact sheet reviewed; generation and India-spec equivalence require further comparison.',
      referenceUrl: r?.reference ?? null,
      displayed: VEHICLES.find(x => x.id === v.id)?.heroImageUrl === url
    };
  });
  return {
    manufacturer: v.manufacturerName, model: v.name,
    currentIndianMarketGeneration: reviews[path.basename(v.heroImageUrl || '')]?.status === 'Exact Match'
      ? reviews[path.basename(v.heroImageUrl)].generation : 'Not independently verified',
    latestFaceliftModelYear: reviewedFaceliftYears[path.basename(v.heroImageUrl || '')] ?? null,
    expectedVisualIdentifiers: reviews[path.basename(v.heroImageUrl || '')]?.identifiers ?? 'Not verified',
    ...(photos[0] ?? {
      filename: null, actualPhotographedGeneration: null, indiaSpecMatchStatus: 'Missing Image',
      license: null, photographer: null, sourceUrl: null, originalUrl: null,
      verificationStatus: 'Missing Image', displayed: false
    }),
    photos
  };
});
const summary = {
  models: records.length, manufacturers: MANUFACTURERS.length,
  statuses: records.reduce((a,r) => (a[r.verificationStatus]=(a[r.verificationStatus]||0)+1,a), {}),
  displayedHeroes: records.filter(r => r.displayed).length, issues
};
if (output) fs.writeFileSync('vehicle-image-audit.json', JSON.stringify({ auditDate:'2026-12-29', summary, records }, null, 2) + '\n');
console.log(JSON.stringify(summary, null, 2));
if (issues.length) process.exitCode = 1;
