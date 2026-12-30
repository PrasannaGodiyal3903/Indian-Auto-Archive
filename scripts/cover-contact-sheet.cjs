const fs=require('fs'), sharp=require('sharp'), root='.qa/official-covers';
const files=fs.readdirSync(root).filter(f=>f.endsWith('-cover1.png')).sort();
(async()=>{for(let start=0;start<files.length;start+=20){
const batch=files.slice(start,start+20), layers=[];
for(const [i,file] of batch.entries()){
const x=i%4*320,y=Math.floor(i/4)*215;
layers.push({input:await sharp(root+'/'+file).resize(310,180,{fit:'contain',background:'#252932'}).png().toBuffer(),left:x+5,top:y+2});
layers.push({input:Buffer.from('<svg width="318" height="30"><text x="3" y="19" font-size="13" fill="white">'+file.replace('-cover1.png','')+'</text></svg>'),left:x+1,top:y+184});
}
await sharp({create:{width:1280,height:Math.ceil(batch.length/4)*215,channels:3,background:'#101216'}}).composite(layers).png().toFile(root+'/sheet-'+start+'.png');
} console.log(files.length);})();
