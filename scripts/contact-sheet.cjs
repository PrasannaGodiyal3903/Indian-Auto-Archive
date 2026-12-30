const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const dir = path.join(process.cwd(), 'public/images');
const files = fs.readdirSync(dir).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f)).sort();
const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
(async () => {
  fs.mkdirSync('.qa', {recursive:true});
  for (let start=0;start<files.length;start+=20) {
    const batch=files.slice(start,start+20), layers=[];
    for (let i=0;i<batch.length;i++) {
      const x=(i%4)*300,y=Math.floor(i/4)*210;
      const img=await sharp(path.join(dir,batch[i])).resize(292,170,{fit:'contain',background:'#20242a'}).png().toBuffer();
      layers.push({input:img,left:x+4,top:y+2});
      const label=Buffer.from('<svg width="298" height="35"><text x="3" y="19" font-size="12" fill="white">'+escape(batch[i])+'</text></svg>');
      layers.push({input:label,left:x+1,top:y+174});
    }
    await sharp({create:{width:1200,height:Math.ceil(batch.length/4)*210,channels:3,background:'#101216'}}).composite(layers).png().toFile('.qa/contact-'+start+'.png');
  }
  console.log(files.length, 'images');
})();
