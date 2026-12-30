const fs = require('fs'), sharp = require('sharp');
const dir = process.argv[2] || '.qa/official-v2';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.original')).sort();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  for (let start = 0; start < files.length; start += 24) {
    const batch = files.slice(start, start + 24), layers = [];
    for (const [i, file] of batch.entries()) {
      const x = i % 4 * 320, y = Math.floor(i / 4) * 215;
      try {
        const input = await sharp(dir + '/' + file).resize(310, 180, {fit:'contain', background:'#252932'}).png().toBuffer();
        layers.push({input, left:x+5, top:y+2});
        layers.push({input:Buffer.from('<svg width="318" height="30"><text x="3" y="19" font-size="13" fill="white">'+esc(file)+'</text></svg>'), left:x+1, top:y+184});
      } catch (err) { console.error(file, err.message); }
    }
    await sharp({create:{width:1280,height:Math.ceil(batch.length/4)*215,channels:3,background:'#101216'}})
      .composite(layers).png().toFile(dir + '/sheet-' + start + '.png');
  }
  console.log(files.length, 'candidates');
})();
