const fs=require('fs'),sharp=require('sharp');
require('./load-catalog.cjs');
const {VEHICLES}=require('../src/data/vehicles.ts');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n');
const meta=read('.qa/official-covers/metadata.json');
const attrs=read('public/images/ATTRIBUTION.json'), reviews=read('src/data/image-reviews.json'), manifest=read('src/data/official-images.json');
const selections={
 'veh-maruti-suzuki-wagon-r':{left:130,top:140,width:800,height:515},
 'veh-mg-motor-windsor-ev':{left:0,top:360,width:1100,height:875},
 'veh-vw-virtus':{left:55,top:475,width:990,height:640}
};
(async()=>{for(const [id,region] of Object.entries(selections)){
const m=meta.find(x=>x.id===id), v=VEHICLES.find(x=>x.id===id);
if(!m||!v) throw Error(id);
const file=id.slice(4)+'-manufacturer.webp', url=m.url+'#page=1';
await sharp('.qa/official-covers/'+id+'-cover1.png').extract(region).webp({quality:90}).toFile('public/images/'+file);
attrs[file]={title:v.name+' manufacturer brochure image',author:v.manufacturerName,license:'Manufacturer copyright; reuse permission not established',commonsUrl:url,originalUrl:m.url,sourceType:'manufacturer'};
reviews[file]={status:'Exact Match',generation:'Manufacturer India brochure',identifiers:'Full exterior on brochure cover',evidence:'Visually reviewed crop of manufacturer brochure cover.',reference:url};
manifest[id]={file,sourcePage:url};
}
write('public/images/ATTRIBUTION.json',attrs);write('src/data/image-reviews.json',reviews);write('src/data/official-images.json',manifest);
})();
