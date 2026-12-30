const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const root = '.qa/commons/review';
const entries = JSON.parse(fs.readFileSync(path.join(root, 'metadata.json')));
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const layers = [];
  for (const [i, entry] of entries.entries()) {
    const x = i % 3 * 360, y = Math.floor(i / 3) * 245;
    const input = await sharp(path.join(root, entry.file)).resize(350, 205, {fit:'contain',background:'#20242a'}).png().toBuffer();
    layers.push({input, left:x+5, top:y+3});
    layers.push({input:Buffer.from('<svg width="355" height="32"><text x="3" y="18" font-size="15" fill="white">'+escape(entry.name)+'</text></svg>'), left:x+3, top:y+210});
  }
  await sharp({create:{width:1080,height:Math.ceil(entries.length/3)*245,channels:3,background:'#101216'}}).composite(layers).png().toFile('.qa/commons/contact.png');
})();
