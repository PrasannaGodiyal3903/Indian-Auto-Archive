// Import only photographs explicitly reviewed against the linked India references.
const fs = require('fs');
const sharp = require('sharp');
const root = '.qa/commons/review';
const entries = JSON.parse(fs.readFileSync(root + '/metadata.json'));
const approvals = {
  'veh-mahindra-xuv-3xo': {
    author: 'LuvsMG481', license: 'CC BY-SA 4.0',
    generation: 'XUV 3XO, launched 2024',
    identifiers: 'Angular headlamps, vertical grille accents, black lower bumper, compact SUV body.',
    reference: 'https://auto.mahindra.com/suv/xuv3xo/X3XO.html',
    evidence: 'Front three-quarter photograph shows the XUV 3XO grille, lamps and body matching the India brochure.'
  },
  'veh-mahindra-be6': {
    author: 'Cppfront', license: 'CC0',
    generation: 'BE 6, launched 2024',
    identifiers: 'Angular C-shaped front lighting, coupe roofline, sharply sculpted front bumper.',
    reference: 'https://auto.mahindra.com/press-release/mahindra-unveils-be-6-formula-edition.html',
    evidence: 'Front three-quarter photograph shows the BE 6 angular lighting and coupe body.'
  },
  'veh-kia-syros': {
    author: 'The Drivers Hub', license: 'CC BY 3.0',
    generation: 'Syros, launched 2025',
    identifiers: 'Upright body, vertical front lamps, dark lower grille, pronounced wheel arches.',
    reference: 'https://www.kia.com/in/our-vehicles/syros/showroom.html',
    evidence: 'Front three-quarter photograph shows the upright Syros body and vertical front lamps matching Kia India exterior references.'
  }
};
const read = f => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
const write = (f, data) => fs.writeFileSync(f, JSON.stringify(data, null, 2) + '\n');
(async () => {
  const attrs = read('public/images/ATTRIBUTION.json');
  const reviews = read('src/data/image-reviews.json');
  for (const [id, approval] of Object.entries(approvals)) {
    const item = entries.find(e => e.id === id);
    if (!item || item.license !== approval.license) throw new Error('Metadata mismatch: ' + id);
    const file = id.slice(4) + '-reviewed.webp';
    await sharp(root + '/' + item.file).rotate().resize({width:1600, withoutEnlargement:true}).webp({quality:88}).toFile('public/images/' + file);
    attrs[file] = {title:'File:' + item.title, author:approval.author, license:approval.license,
      commonsUrl:item.source, originalUrl:item.original, modifications:'Resized and converted to WebP.'};
    reviews[file] = {...approval, status:'Exact Match'};
  }
  write('public/images/ATTRIBUTION.json', attrs);
  write('src/data/image-reviews.json', reviews);
})();
