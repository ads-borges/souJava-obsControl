// Isolate only the emblem already supplied in the reference; never rasterize live text.
const sharp = require('sharp');
(async()=>{
 const {data,info}=await sharp('docs/referencias-visuais/qrCode.png').extract({left:552,top:442,width:148,height:150}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])<14&&Math.min(data[i],data[i+1],data[i+2])>200)data[i+3]=0;
 await sharp(data,{raw:info}).png().toFile('public/art/soujava-emblem.png');
})();
