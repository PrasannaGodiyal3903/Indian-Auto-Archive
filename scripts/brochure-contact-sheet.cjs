const fs = require('fs'), sharp = require('sharp');
const dir = process.argv[2] || '.qa/official-brochures';
const entries = JSON.parse(fs.readFileSync(dir + '/metadata.json')).sort((a,b) => a.id.localeCompare(b.id) || a.page-b.page);
(async () => {
  for (let start = 0; start < entries.length; start += 24) {
    const batch = entries.slice(start, start + 24), layers = [];
    for (const [i, e] of batch.entries()) {
      const x = i % 4 * 320, y = Math.floor(i / 4) * 215;
      try {
        const input = await sharp(dir + '/' + e.file).resize(310,180,{fit:'contain',background:'#252932'}).png().toBuffer();
        layers.push({input,left:x+5,top:y+2});
        const label = Buffer.from('<svg width="318" height="30"><text x="3" y="19" font-size="13" fill="white">'+e.id+' p'+e.page+'</text></svg>');
        layers.push({input:label,left:x+1,top:y+184});
      } catch (err) { console.error(e.file, err.message); }
    }
    await sharp({create:{width:1280,height:Math.ceil(batch.length/4)*215,channels:3,background:'#101216'}})
      .composite(layers).png().toFile(dir + '/sheet-' + start + '.png');
  }
  console.log(entries.length, 'brochure candidates');
})();
