// Full-vehicle images selected after contact-sheet review.
const fs = require('fs'), sharp = require('sharp');
const root = '.qa/official-v2';
const candidates = JSON.parse(fs.readFileSync(root + '/candidates.json'));
const approved = [
  'veh-mahindra-thar-roxx', 'veh-mahindra-scorpio-n', 'veh-mahindra-be6',
  'veh-mahindra-xev-9e', 'veh-mahindra-xuv-3xo', 'veh-mahindra-thar',
  'veh-mahindra-xuv-7xo', 'veh-mahindra-scorpio-classic',
  'veh-hyundai-creta', 'veh-hyundai-ioniq5', 'veh-hyundai-verna',
  'veh-hyundai-venue', 'veh-hyundai-exter', 'veh-hyundai-alcazar',
  'veh-hyundai-venue-n-line', 'veh-kia-seltos', 'veh-kia-ev9',
  'veh-nissan-magnite', 'veh-nissan-gravite', 'veh-renault-kiger',
  'veh-renault-kwid', 'veh-toyota-rumion', 'veh-lexus-nx', 'veh-lexus-rx',
];
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const write = (f, data) => fs.writeFileSync(f, JSON.stringify(data, null, 2) + '\n');
(async () => {
  const attrs = read('public/images/ATTRIBUTION.json');
  const reviews = read('src/data/image-reviews.json');
  const manifest = {};
  for (const id of approved) {
    const c = candidates.find(x => x.id === id);
    if (!c) throw new Error('Missing candidate ' + id);
    const file = id.slice(4) + '-manufacturer.webp';
    await sharp(root + '/' + c.file).rotate().resize({width:1600, withoutEnlargement:true})
      .webp({quality:90}).toFile('public/images/' + file);
    attrs[file] = {title:c.name + ' manufacturer image', author:c.brand,
      license:'Manufacturer copyright; reuse permission not established',
      commonsUrl:c.sourcePage, originalUrl:c.imageUrl, sourceType:'manufacturer'};
    reviews[file] = {status:'Exact Match', generation:'Manufacturer India model imagery',
      identifiers:'Full exterior shown in manufacturer model imagery.',
      evidence:'Full vehicle inspected on contact sheet; source is the manufacturer model page.',
      reference:c.sourcePage};
    manifest[id] = {file, sourcePage:c.sourcePage};
  }
  write('public/images/ATTRIBUTION.json', attrs);
  write('src/data/image-reviews.json', reviews);
  write('src/data/official-images.json', manifest);
})();
