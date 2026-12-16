// The static island is kept in its own layer. Only small moving details are redrawn.
function islandLife(canvas) {
  const p = pixelPen(canvas);
  const {ctx,box,dot,stroke,line,polygon,oval,sprite,stamp} = p;
  const {cos,sin,PI,floor,round} = Math;
  const ink='#1c3744',warm='#ffca55';
  function turbine(x,y,angle,light) {
    for(let i=0;i<3;i++){
      const a=angle+i*PI*2/3,c=cos(a),s=sin(a);
      const points=[x,y,x+16*c,y+16*s,x+5*c-2.7*s,y+5*s+2.7*c,x+2*c-s,y+2*s+c];
      polygon(points,light,ink);
      stroke(x+5*c-s,y+5*s+c,x+13*c,y+13*s,light);
      stroke(x+14*c,y+14*s,x+16*c,y+16*s,'#ed4e38');
    }
    oval(x,y,2,2,ink);oval(x,y,1,1,light);
  }
  function dinghy(x,y,night) {
    stamp(x,y,()=>{
      const ivory=night?'#889bb2':'#fff7d5';
      const hue=night?'#874b54':'#ff8451';
      oval(1,1,25,4,night?'#142d52':'#33b4c6');
      box(-27,1,8,1,ivory);box(15,4,9,1,ivory);
      polygon([-21,-6,20,-6,14,1,-12,1],hue,ink);
      box(-19,-5,37,2,ivory);box(-16,-2,32,1,ink);
      box(-2,-38,2,33,ink);
      polygon([-4,-32,-5,-9,-18,-9],ivory,ink);
      polygon([1,-35,16,-11,1,-9],ivory,ink);
      stroke(6,-23,10,-16,hue,2);
      polygon([-1,-41,10,-39,-1,-36],hue,ink);
      box(-9,-7,7,2,'#996238');
      for(const x of [-11,8]){box(x,-4,3,3,ink);dot(x+1,-3,ivory);}
      if(night)box(-2,-41,2,2,warm);
    });
  }
  function bird(x,y,t,night) {
    const d=round(2.4*sin(t));
    const shade=night?'#a7bfd1':'#fffadc';
    line([x-6,y-2+d,x-3,y-3+d,x,y,x+3,y-3+d,x+6,y-2+d],ink,2);
    line([x-6,y-2+d,x-3,y-3+d,x,y,x+3,y-3+d,x+6,y-2+d],shade);
  }
  return (time,night,walker)=>{
    const t=time/1000;
    const light=night?'#8facc7':'#fff7d5';
    ctx.clearRect(0,0,600,360);
    turbine(218,51,t*.73,light);turbine(354,46,t*.84+.5,light);
    for(const [x,y,delay] of [[462,57,0],[448,62,.45]]) {
      for(let i=0;i<5;i++){
        const f=(t*.19+i/5+delay)%1;
        const u=x+round(f*f*22),v=round(y-f*31);
        ctx.globalAlpha=(1-f)*.94;
        oval(u,v,round(3+4*f),round(2+4*f),night?'#8497ab':'#f1faf0');
        oval(u+3,v+1,round(2+3*f),round(1+3*f),night?'#7391a9':'#d7f0e2');
      }
    }
    ctx.globalAlpha=1;
    // The light sweeps only across the sea, away from the village.
    if(night) {
      const y=146+sin(t*.8)*44;
      polygon([520,149,600,y-10,600,y+10,520,151],'#fffab327');
      box(519,148,4,4,'#fffbd9');
      box(394,51,3,2,sin(t*2)>0?'#ff5257':'#a84060');
      for(let i=0;i<14;i++){
        const x=round(239+142*cos(i*4.5)+sin(t*.7+i)*7),y=round(209+67*sin(i*3)+cos(t+i)*4);
        if(sin(i*t*.12+i)>.1)box(x,y,1,2,'#effc87');
      }
    } else {
      const x=round(54+23*sin(t*.23)),y=round(78+6*cos(t*.37));
      bird(x,y,t*3,false);bird(x+15,y-8,t*3+2,false);bird(x+24,y+3,t*2,false);
      bird(529+round(21*cos(t*.16)),259+round(7*sin(t*.4)),t*3.1,false);
    }
    const foam=night?'#7594bc':'#f6fff5';
    for(let i=0;i<12;i++){
      const x=226+(i*7)%15, y=round(295+(i*5+t*12)%16);
      box(x,y,1,2,foam);
    }
    for(let i=0;i<7;i++){
      const pos=(t*.45+i*.31)%1,x=round(233+(i%2?1:-1)*pos*17),y=round(308+pos*6);
      box(x,y,2,1,foam);
    }
    for(const [x,y] of [[244,149],[233,183],[237,211],[246,250],[235,279]]){
      box(x+sin(t*1.6+y)*2,y+sin(t*1.1+x)*2,4,1,foam);
    }
    dinghy(388+round(2*sin(t*.7)),336+round(1.1*cos(t*1.7)),night);
    for(const [x,y] of [[32,236],[485,307],[529,128],[93,284],[266,333],[70,153],[552,230],[187,300]]){
      const f=sin(t*1.35+x);
      if(f>0) box(x-1,y,3,1,foam);
      if(f>.4)box(x,y-1,1,3,foam);
      if(f>.75) {dot(x-2,y,foam);dot(x+2,y,foam);dot(x,y-2,foam);dot(x,y+2,foam);}
    }
    oval(walker.x,walker.y,10,3,'#13243155');
    person(p,walker.x,walker.y,walker.step,walker.look);
    if(walker.idle){
      const x=walker.x,y=walker.y-35+round(1.3*sin(t*2.7));
      polygon([x-5,y-7,x+5,y-7,x+7,y-5,x+7,y+3,x+4,y+5,x+2,y+5,x,y+8,x-2,y+5,x-6,y+5,x-7,y+3,x-7,y-5],warm,ink);
      box(x-1,y-5,3,5,ink);box(x-1,y+1,3,2,ink);
      box(x-4,y-6,5,1,'#fffaab');
    }
  };
}

// A compact display alphabet for the island's masthead.
function islandLettering(canvas) {
  const {box,ctx}=pixelPen(canvas);
  const glyphs={
    T:['111111','111111','001100','001100','001100','001100','001100'],
    E:['11111','11111','11000','11110','11000','11111','11111'],
    D:['11110','11111','11011','11011','11011','11111','11110'],
    S:['01111','11111','11000','01110','00011','11111','11110'],
    C:['01111','11111','11000','11000','11000','11111','01111'],
    H:['11011','11011','11011','11111','11011','11011','11011'],
    R:['11110','11111','11011','11110','11110','11011','11011'],
    I:['11','11','11','11','11','11','11'],
    N:['110011','111011','111011','111111','110111','110111','110011']
  };
  ctx.clearRect(0,0,canvas.width,canvas.height);
  function paint(str,x,y,top) {
    const cells=[];
    for(const letter of str) {
      const glyph=glyphs[letter];
      glyph.forEach((row,i)=>Array.from(row).forEach((value,j)=>{
        if(value==='1') cells.push([x+j,y+i,i]);
      }));
      x+=glyph[0].length+1;
    }
    cells.forEach(([a,b])=>box(a-1,b-1,3,4,'#1b3140'));
    cells.forEach(([a,b,i])=>box(a,b,1,1,i<5?top:top==='#fffaca'?'#ffdb84':'#f7983f'));
  }
  paint('TEDD',1,1,'#ffca50');
  paint('SCHREINER',1,11,'#fffaca');
  for(const [x,y,s] of [[28,5,2],[32,2,1]]){
    box(x-s,y,1+2*s,1,'#fffbd7');box(x,y-s,1,1+2*s,'#fffbd7');
  }
}
