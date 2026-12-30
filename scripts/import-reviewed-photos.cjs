const fs=require('fs'),path=require('path'),crypto=require('crypto');
const items=[
  ['4th International Auto Show, Bangalore (2025) 81.jpg','skoda-kylaq.jpg','Gpkp','Škoda Kylaq at the 2025 Bangalore auto show'],
  ['Tata Nexon 2023 Rear View 2.jpg','tata-nexon-facelift-rear.jpg','Harshvyas1001','Tata Nexon facelift rear three-quarter']
];
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const write=(f,v)=>fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const attrs=read('public/images/ATTRIBUTION.json'), reviews=read('src/data/image-reviews.json');
for(const [original,local,author,caption] of items){
 const name=original.replace(/ /g,'_'),h=crypto.createHash('md5').update(name).digest('hex');
 const src='https://upload.wikimedia.org/wikipedia/commons/'+h[0]+'/'+h.slice(0,2)+'/'+encodeURIComponent(name);
 const commons='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name);
 fs.copyFileSync(path.join('.qa/candidates',original),path.join('public/images',local));
 attrs[local]={title:'File:'+original,author,license:'CC BY-SA 4.0',commonsUrl:commons,originalUrl:src,bytes:fs.statSync(path.join('public/images',local)).size};
 reviews[local]={status:'Exact Match',generation:local.startsWith('skoda')?'First generation India, 2024 launch':'First generation 2023 facelift',identifiers:local.startsWith('skoda')?'Vertical slat grille, slim upper running lights, lower main lamps, compact SUV body.':'Connected rear light strip, angular corner lamps, sculpted tailgate and split bumper.',evidence:local.startsWith('skoda')?'Visually inspected local auto-show photograph against the India Kylaq exterior and official design description.':'Visually inspected local rear photograph showing the 2023 connected light strip and facelift tailgate.',reference:local.startsWith('skoda')?'https://www.skoda-auto.co.in/models/kylaq/kylaq/':'https://cars.tatamotors.com/suv/nexon'};
}
write('public/images/ATTRIBUTION.json',attrs);write('src/data/image-reviews.json',reviews);
