const fs = require('fs'), sharp = require('sharp');
require('./load-catalog.cjs');
const { VEHICLES } = require('../src/data/vehicles.ts');
const root = '.qa/official-brochures-more';
const metadata = JSON.parse(fs.readFileSync(root + '/metadata.json'));
const selected = {
  'veh-toyota-fortuner': 1, 'veh-kia-sonet': 1, 'veh-jeep-wrangler': 1,
  'veh-toyota-vellfire': 1, 'veh-maruti-fronx': 2, 'veh-maruti-suzuki-alto-k10': 2,
  'veh-toyota-urban-cruiser-taisor': 1, 'veh-kia-carens-clavis-ev': 3,
  'veh-maruti-swift': 4, 'veh-hyundai-tucson': 1, 'veh-maruti-grand-vitara': 1,
};
const extra = [];
const web = [];const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const write = (f, x) => fs.writeFileSync(f, JSON.stringify(x, null, 2) + '\n');
(async () => {
  const attrs = read('public/images/ATTRIBUTION.json');
  const reviews = read('src/data/image-reviews.json');
  const manifest = read('src/data/official-images.json');
  const items = Object.entries(selected).map(([id, page]) => {
    const item = metadata.find(x => x.id === id && x.page === page);
    if (!item) throw new Error('Missing brochure image ' + id);
    return {id, path:root + '/' + item.file, url:item.url + '#page=' + page, original:item.url,
      evidence:'Full vehicle visually reviewed in manufacturer brochure, page ' + page + '.'};
  });
  for (const id of extra) {
    const item = web.find(x => x.id === id);
    if (!item) throw new Error('Missing website image ' + id);
    items.push({id,path:'.qa/official-v3/' + item.file,url:item.sourcePage,original:item.imageUrl,
      evidence:'Full vehicle visually reviewed from manufacturer model page.'});
  }
  for (const item of items) {
    const vehicle = VEHICLES.find(v => v.id === item.id);
    if (!vehicle) throw new Error('Unknown vehicle ' + item.id);
    const file = item.id.slice(4) + '-manufacturer.webp';
    await sharp(item.path).rotate().resize({width:1600,withoutEnlargement:true}).webp({quality:90})
      .toFile('public/images/' + file);
    attrs[file] = {title:vehicle.name + ' manufacturer image', author:vehicle.manufacturerName,
      license:'Manufacturer copyright; reuse permission not established', commonsUrl:item.url,
      originalUrl:item.original, sourceType:'manufacturer'};
    reviews[file] = {status:'Exact Match', generation:'Manufacturer India model imagery',
      identifiers:'Full exterior shown in manufacturer imagery.', evidence:item.evidence, reference:item.url};
    manifest[item.id] = {file, sourcePage:item.url};
  }
  write('public/images/ATTRIBUTION.json', attrs);
  write('src/data/image-reviews.json', reviews);
  write('src/data/official-images.json', manifest);
})();

