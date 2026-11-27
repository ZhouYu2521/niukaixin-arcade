const masks=new Map();
export function loadMask(path){
 path=new URL(path,document.baseURI).href;
 if(!masks.has(path)){
   const image=new Image();image.src=path;
   masks.set(path,image.decode().then(()=>{
     const canvas=document.createElement('canvas');
     canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
     const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
     const {data}=ctx.getImageData(0,0,canvas.width,canvas.height);
     const alpha=new Uint8Array(canvas.width*canvas.height);
     for(let i=0;i<alpha.length;i++)alpha[i]=data[i*4+3];
     return {alpha,width:canvas.width,height:canvas.height,boxes:new Map()};
   }).catch(error=>{masks.delete(path);throw error}));
 }
 return masks.get(path);
}

