// All map art is drawn at one logical pixel per cell, without sprite sheets.
function pixelPen(canvas, seed = 1207, readback = false) {
  const ctx = canvas.getContext('2d',{willReadFrequently:readback});
  ctx.imageSmoothingEnabled = false;
  const {round,abs,floor,ceil,max,min,sqrt} = Math;
  const random = () => (seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296;
  function box(x,y,w,h,ink) {
    ctx.fillStyle = ink;
    ctx.fillRect(round(x), round(y), round(w), round(h));
  }
  const dot = (x,y,ink) => box(x,y,1,1,ink);
  function stroke(x,y,tx,ty,ink,weight=1) {
    const n=max(1,abs(round(tx-x)),abs(round(ty-y)));
    for(let i=0;i<=n;i++) box(x+(tx-x)*i/n,y+(ty-y)*i/n,weight,weight,ink);
  }
  function line(points,ink,weight=1) {
    for(let i=2;i<points.length;i+=2) stroke(points[i-2],points[i-1],points[i],points[i+1],ink,weight);
  }
  function polygon(points,ink,edge) {
    let top=Infinity,bottom=-Infinity;
    for(let i=1;i<points.length;i+=2) {top=min(top,points[i]);bottom=max(bottom,points[i]);}
    for(let y=ceil(top);y<bottom;y++) {
      const row=[];
      for(let i=0,j=points.length-2;i<points.length;j=i,i+=2) {
        const ay=points[i+1],by=points[j+1];
        if ((ay<=y && by>y)||(by<=y && ay>y))
          row.push(points[i]+(points[j]-points[i])*(y-ay)/(by-ay));
      }
      row.sort((a,b)=>a-b);
      for(let i=0;i<row.length;i+=2) box(round(row[i]),y,max(1,round(row[i+1])-round(row[i])),1,ink);
    }
    if(edge) line([...points,points[0],points[1]],edge);
  }
  function oval(x,y,rx,ry,ink) {
    for(let i=-ry;i<=ry;i++) {
      const r=round(rx*sqrt(1-i*i/((ry+.28)**2)));
      box(x-r,y+i,r*2+1,1,ink);
    }
  }
  function sprite(x,y,rows,palette,flip=false,scale=1) {
    const w=rows[0].length;
    rows.forEach((row,i)=>{
      for(let j=0;j<row.length;j++){
        const color=palette[row[j]];
        if(color) box(x+(flip?w-j-1:j)*scale,y+i*scale,scale,scale,color);
      }
    });
  }
  function shift(points,x,y) {
    return points.map((n,i)=>n+(i%2 ? y : x));
  }
  function stamp(x,y,fn) {
    ctx.save();ctx.translate(round(x),round(y));fn();ctx.restore();
  }
  return {ctx,random,box,dot,stroke,line,polygon,oval,sprite,shift,stamp};
}

const walkerColors = {
  h:'#322630',b:'#624331',s:'#cd7851',f:'#f4a16d',l:'#ffcd8b',
  k:'#182b3c',g:'#30485c',e:'#53738a',w:'#fff4cf',j:'#ba3c33',r:'#f44d32'
};

function person(p,x,y,step=0,flip=false,large=1) {
  const rows = [
    '.....hhhhhhh.....',
    '...hhbbbbbbbhh...',
    '..hbbbhhhhhbbhh..',
    '..hbhhbbbbhhhhhh.',
    '..hhhfflllffshhh.',
    '..hbfflllllffhbh.',
    '..hsfhhhhffhhhsh.',
    '.hfsfllhflfhffh..',
    '.hssfllhflfhffh..',
    '..hssffffffsssh..',
    '...hsffhhhfssh...',
    '...khhsfffshhk...',
    '..kgwkhhhhhkwgk..',
    '..kgkkggggkkkgk..',
    '.kggkkkkkkkkkgkk.',
    '.kgkgekkkkkkkgkk.',
    '.kgkggkkkkkkkgkk.',
    '.kkkgggggggkgkkk.',
    '.hfskkkkkkkkkhsh.',
    '.hfhkggggggkkhh..',
    '..h.kgggkkggk....',
    '....kgggkkggk....',
    '....kggkkkkgk....',
    '....kkkk.kkkk....',
    '...kwwwk.kwwwk...',
    '...kkkkk.kkkkk...'
  ];
  if(step) rows.splice(21,5,'....kgkk.kgggk...','...kgggk..kggk...','..kkkkk...kkkk...','..kwwwk...kwwk...','..kkkkk....kkk...');
  p.sprite(x-8*large,y-25*large,rows,walkerColors,flip,large);
}

function drawSea(canvas, dark) {
  const {random,box,dot,oval,line} = pixelPen(canvas,47);
  const w=canvas.width, h=canvas.height;
  const base=dark ? ['#174861','#16445e','#16415c','#153e59','#143b56','#133753'] :
    ['#8ae0e3','#80dce1','#75d8df','#6bd4dc','#62cfd8','#5acbd7'];
  // Dither the bands so the horizon stays as crisp as the shoreline.
  for(let y=0;y<h;y++) {
    const section=y*(base.length-1)/h, a=Math.floor(section);
    box(0,y,w,1,base[a]);
    for(let x=0;x<w;) {
      const d=Math.floor(random()*22)+8;
      if(random()<section-a) box(x,y,d,1,base[a+1]);
      x+=d;
    }
  }
  const colors=dark?['#225471','#29627e','#337994','#123653']:['#a1ebea','#9be6e7','#bcf4e7','#4bc4d1'];
  for(let i=0;i<w*h/320;i++){
    const x=Math.floor(random()*w),y=Math.floor(random()*h);
    const color=colors[Math.floor(random()*colors.length)];
    const size=2+Math.floor(random()*7);
    box(x,y,size,1,color);
    if(i%3===0) box(x+size+2,y-1,2+Math.floor(random()*5),1,color);
    if(i%9===0) box(x+1,y+2,3,1,colors[3]);
  }
  const foam=dark?'#6da7b7':'#d7fbee';
  for(let i=0;i<w*h/4050;i++) {
    const x=Math.floor(random()*w),y=Math.floor(random()*h);
    box(x-1,y,3,1,foam);
    box(x,y-1,1,3,foam);
  }
  for(let i=0;i<Math.max(3,w*h/18000);i++){
    const x=Math.floor(random()*w),y=Math.floor(random()*h);
    const color=dark?'#11334b':'#51bdca';
    oval(x,y,3,1,color);dot(x+4,y,color);line([x+3,y,x+6,y-2,x+6,y+2,x+3,y],color);
  }
}
