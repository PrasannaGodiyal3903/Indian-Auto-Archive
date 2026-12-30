const fs = require('fs'), sharp = require('sharp');
require('./load-catalog.cjs');
const { VEHICLES } = require('../src/data/vehicles.ts');
const root = '.qa/official-brochures';
const metadata = JSON.parse(fs.readFileSync(root + '/metadata.json'));
const selected = {
  'veh-honda-amaze': 2, 'veh-honda-city': 4, 'veh-honda-elevate': 4,
  'veh-hyundai-grand-i10-nios': 1, 'veh-hyundai-i20-n-line': 1,
  'veh-isuzu-hi-lander': 1, 'veh-isuzu-mu-x': 1, 'veh-isuzu-v-cross': 1,
  'veh-jeep-grand-cherokee': 1, 'veh-kia-carens-clavis': 1,
  'veh-kia-carnival': 1, 'veh-kia-ev6': 1, 'veh-lexus-lm': 1,
  'veh-maruti-suzuki-dzire': 1, 'veh-maruti-suzuki-s-presso': 2,
  'veh-mg-zs-ev': 2, 'veh-tata-altroz': 1, 'veh-tata-punch-ev': 3,
  'veh-toyota-hilux': 2, 'veh-toyota-innova-crysta': 3,
  'veh-toyota-urban-cruiser-hyryder': 2, 'veh-volkswagen-tiguan-r-line': 4,
};
const extra = ['veh-hyundai-creta-n-line','veh-toyota-lc300','veh-toyota-legender','veh-renault-duster'];
const web = JSON.parse(fs.readFileSync('.qa/official-v3/candidates.json'));
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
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
