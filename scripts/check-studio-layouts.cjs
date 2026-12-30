require("./load-catalog.cjs");
const {EDITIONS}=require("../src/lib/studio-editions.ts");
const {composeEditorial}=require("../src/lib/studio-svg.ts");
const assets=require("../src/data/studio-assets.json");
let failures=0;
for(const edition of EDITIONS)for(const direction of ["Cinematic","Atelier","Technical"])
  for(const size of ["Portrait","Square","Story"])for(const [index,slide] of edition.slides.entries()){
    const images=slide.images.map(i=>{
      const a=Object.values(assets).find(a=>a.url===i.url);
      return {data:"",width:a?.width||0,height:a?.height||0};
    });
    const {warnings}=composeEditorial(slide,direction,size,images,index,edition.slides.length,"https://example.com");
    if(warnings.length){failures++;console.error(edition.id,direction,size,index+1,warnings.join(", "));}
  }
console.log(failures+" layout warnings");
if(failures)process.exitCode=1;
