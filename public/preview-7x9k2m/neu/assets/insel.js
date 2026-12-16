// The island is a fictional navigation map. Its landmarks refer to themes,
// never to the layout or configuration of any real network.
function paintIsland(canvas,night) {
  const pen=pixelPen(canvas,1207,true);
  const {ctx,random,box,dot,stroke,line,polygon,oval,sprite,shift,stamp}=pen;
  const {floor,round,abs,max,min}=Math;
  const ink='#213c49', rock='#527080', shadow='#369969', darkLeaf='#19634d';
  const cream='#fff7d2',oat='#ead39b',plum='#855153',red='#e7503c',gray='#9eb5b6';
  const sea='#31b7c1',deep='#1793ad',blue='#6ddbeb',copper='#c1763e';
  const coast=[35,185,69,168,69,157,91,146,91,130,124,114,142,114,160,105,154,102,154,89,196,68,227,68,246,59,246,53,278,37,313,37,346,54,346,65,363,73,390,73,405,66,443,85,443,98,469,111,486,111,516,126,516,139,550,156,550,171,567,180,567,195,545,206,545,220,493,246,475,246,456,255,456,267,416,287,389,287,364,300,337,300,315,311,288,311,268,301,245,301,230,293,211,293,181,278,161,278,137,266,137,255,95,234,79,234,44,216,44,205,35,201];
  const heightMap=new Int16Array(600);
  const backMap=new Int16Array(600).fill(360);
  for(let i=0;i<coast.length;i+=2){
    const x=coast[i],y=coast[i+1],tx=coast[(i+2)%coast.length],ty=coast[(i+3)%coast.length];
    const d=max(1,abs(x-tx));
    for(let n=0;n<=d;n++){
      const u=round(x+(tx-x)*n/d), v=round(y+(ty-y)*n/d);
      heightMap[u]=max(heightMap[u],v);backMap[u]=min(backMap[u],v);
    }
  }
  ctx.clearRect(0,0,600,360);
  function trail(points,rx,ry,color) {
    for(let i=2;i<points.length;i+=2) {
      const [x,y,a,b]=points.slice(i-2,i+2),n=max(abs(x-a),abs(y-b));
      for(let j=0;j<=n;j++) oval(round(x+(a-x)*j/n),round(y+(b-y)*j/n),rx,ry,color);
    }
  }
  function block(x,y,l,r,h,top,west,east,edge=ink) {
    // x,y is the lowest corner of an isometric solid. Each face has its own light.
    polygon([x-l,y-l/2,x,y,x,y-h,x-l,y-h-l/2],west,edge);
    polygon([x,y,x+r,y-r/2,x+r,y-r/2-h,x,y-h],east,edge);
    polygon([x-l,y-h-l/2,x-l+r,y-h-(l+r)/2,x+r,y-h-r/2,x,y-h],top,edge);
  }
  function pip(x,y,l,r,top,edge=ink) {
    polygon([x-l,y-l/2,x-l+r,y-(l+r)/2,x+r,y-r/2,x,y],top,edge);
  }
  function pole(x,y,height=18) {
    box(x-1,y-height,3,height+1,ink);box(x,y-height,1,height,cream);
    box(x-2,y-height-2,5,4,ink);box(x-1,y-height-1,3,2,'#ffb73f');
  }
  function boulder(x,y,k=1) {
    stamp(x,y,()=>{
      ctx.scale(k,k);
      polygon([-6,0,-5,-4,-1,-6,3,-5,6,-1,5,1,1,2,-3,2],rock,ink);
      polygon([-5,-2,-4,-4,-1,-5,3,-4,1,-1,-2,0],'#bcc2b2');
      box(-3,-4,4,1,'#e1d9b8');
      line([1,1,3,-2,4,0],'#365669');
    });
  }
  function islet(x,y,size) {
    oval(x,y+3,size+8,5,sea);oval(x,y+2,size+4,4,'#a8f3da');
    oval(x,y+2,size+2,3,deep);
    boulder(x,y,1.35);boulder(x-7,y+2,.76);boulder(x+8,y+1,.63);
    box(x-13,y+4,8,1,cream);box(x+9,y+3,4,1,cream);
  }
  function blades(x,y) {
    const hue=random();
    const c=hue>.5?'#5dab55':'#a9df76';
    box(x-1,y,4,1,c);dot(x-2,y-1,c);box(x,y-2,1,2,c);dot(x+2,y-1,c);
  }
  function flower(x,y,k) {
    const fill=[cream,'#ffd64b','#ff7750','#fffdd6'][k%4];
    box(x,y,1,3,'#438a4e');box(x-1,y,3,1,fill);dot(x,y-1,fill);dot(x,y,k%2 ? '#f79637':'#ffce45');
  }
  function pine(x,y,k=1) {
    stamp(x,y,()=>{
      ctx.scale(k,k);
      oval(5,0,12,4,shadow);
      box(-2,-13,5,14,ink);box(-1,-10,2,10,'#b07540');
      for(let i=0;i<3;i++){
        const w=10-i*2,t=-5-i*7;
        polygon([-w,t-2,-w+2,t-6,-w+3,t-6,0,t-16,w-3,t-6,w,t-2,w,t-1,2,t+2,-3,t+2,-w,t],darkLeaf,'#184e44');
        polygon([-w+1,t-2,-w+4,t-6,0,t-14,2,t-7,-3,t,-6,t-1],i===2?'#7cc557':'#39a358');
        line([-w+2,t-3,-w+4,t-3,-w+6,t-6],'#80ca55');
        box(0,t-4,2,3,'#2b8a52');
      }
    });
  }
  function tree(x,y,k=1,tone=0) {
    const greens=[['#286c47','#4ca84c','#88ca43','#bfeb65'],['#226b51','#319558','#62ba53','#9ed85b'],['#507136','#91ac39','#e1b641','#fbe474']][tone];
    stamp(x,y,()=>{
      ctx.scale(k,k);oval(4,0,13,4,shadow);
      box(-2,-13,5,15,ink);box(-1,-12,2,13,'#9b5b39');stroke(0,-5,6,-11,ink,2);
      for(const [a,b,r] of [[-5,-14,7],[5,-15,8],[0,-21,8]]){
        oval(a,b,r+1,r+1,'#255744');oval(a,b,r,r,greens[0]);oval(a-1,b-2,r-1,r-2,greens[1]);
        oval(a-2,b-3,r-3,r-4,greens[2]);box(a-4,b-6,3,2,greens[3]);box(a+1,b-4,2,1,greens[3]);
        box(a-3,b+1,3,1,greens[2]);box(a+3,b-1,2,2,greens[0]);
      }
    });
  }
  function shrub(x,y) {
    oval(x+2,y,7,2,shadow);oval(x,y-2,5,3,darkLeaf);oval(x-1,y-4,4,3,'#56ac45');
    box(x-3,y-6,4,1,'#b7df57');box(x+2,y-3,3,1,'#95d74b');dot(x-2,y-2,'#fadb4e');
  }
  function fence(x,y,n,dir=1) {
    for(let i=0;i<n;i++) {
      const px=x+dir*7*i,py=y+3.5*i;
      if(i+1<n){
        stroke(px,py-4,px+dir*7,py-.5,plum,2);
        stroke(px,py-5,px+dir*7,py-1.5,cream);
      }
      box(px-1,py-7,3,8,plum);box(px,py-7,2,7,'#e7c37a');box(px-1,py-7,3,1,cream);
    }
  }
  function lamp(x,y) {
    oval(x+1,y,4,1,shadow);box(x-1,y-13,2,14,ink);dot(x-1,y-6,gray);
    box(x-3,y-17,6,6,ink);box(x-2,y-16,4,4,cream);box(x-2,y-16,1,4,'#ffbc47');box(x-2,y-18,4,1,ink);
    box(x-3,y,6,1,ink);
  }

  // Breakers, tide line and stratified rock faces.
  islet(36,111,12);islet(508,291,15);islet(550,109,8);islet(82,264,11);
  for(const [spread,color] of [[22,'#54cecb'],[15,'#61e1d1'],[10,'#b0f4dc'],[7,'#fbffda'],[5,sea],[2,deep]]) {
    trail(shift([...coast,coast[0],coast[1]],0,13),spread,round(spread/2),color);
  }
  polygon(shift(coast,0,15),'#345a6a',ink);
  for(let x=35;x<=567;x++){
    const y=heightMap[x],lit=heightMap[x-2]<heightMap[x+2];
    const detail=(x*13+floor(x/7)*11)%23;
    box(x,y,1,15,lit?'#957355':'#5f5960');
    box(x,y+3,1,8+(detail%4),lit?'#db995b':'#986258');
    box(x,y+3,1,6+(detail%3),lit?'#efbb70':'#b87e56');
    if(x%6<2)box(x,y+6,1,4,lit?'#bd8246':'#805758');
    if(x%13===0)box(x,y+8,1,6,'#665159');
    if(x%4===0)box(x,y+14,2,1,'#486376');
    box(x,y,1,5,darkLeaf);
    box(x,y,1,3,lit?'#6fb340':'#3b9354');
    if(x%12<5)box(x,y+1,1,3+x%5,lit?'#8ebf3e':'#559548');
    if(random()<.15)box(x,y+19+floor(random()*5),2+floor(random()*8),1,'#b0f5e1');
  }
  polygon(coast,'#90d15c','#40784b');
  for(let i=0;i<2800;i++) {
    const x=38+floor(random()*524),y=backMap[x]+3+floor(random()*(heightMap[x]-backMap[x]-6));
    if(i%7===0)blades(x,y);
    else box(x,y,1+floor(random()*5),1,random()>.5?'#a5dd64':'#80c857');
    if(i%24===0)flower(x,y,i%5);
  }
  const watercourse=[288,104,268,114,268,132,247,143,247,156,227,166,227,181,245,190,245,206,227,215,227,237,248,248,248,263,233,271,233,294];
  for(const [width,hue] of [[13,'#6fb956'],[11,'#468954'],[10,'#9b7353'],[9,'#43a79e'],[8,'#75e0df'],[6,'#47bfd6']]) {
    trail(watercourse,width,round(width*.54),hue);
  }
  for(let i=0;i<watercourse.length;i+=2) {
    box(watercourse[i]-3,watercourse[i+1],6,1,'#b6f3dd');
    box(watercourse[i],watercourse[i+1]+2,5,1,'#77e4df');
  }
  oval(233,311,18,6,'#8de6da');oval(233,310,14,5,cream);
  for(let i=0;i<17;i++) {
    const x=225+i,y=heightMap[x]-2;
    box(x,y,1,311-y,['#6ed8ec','#96f1f0','#c8fcf0','#43badb'][i%4]);
    box(x,y-1,1,2,'#dbfff4');
    box(x,y+3+floor(random()*6),1,5,'#f2fff1');
    oval(x,309+floor(random()*3),2,2,'#e9fff0');
  }
  const lanes=[
    [299,190,275,178,275,151,312,132,312,106],
    [299,189,268,174,223,151,187,154,169,145],
    [299,189,345,166,398,139,438,158,488,183],
    [299,188,270,203,218,229,182,247,150,231,123,217],
    [299,188,370,224,410,244,446,226,488,205],
    [299,188,299,210,280,220,280,241,313,258,313,281,300,288,300,307],
    [370,224,359,237,335,249,313,260]
  ];
  for (const [w,h,color] of [[12,6,'#72b85d'],[10,5,'#cf9d5a'],[9,4,'#ffdda0'],[7,3,'#f3c67d']]) {
    lanes.forEach(points=>trail(points,w,h,color));
  }
  for(const lane of lanes) {
    for(let i=0;i<lane.length-2;i+=2) {
      for(let j=0;j<20;j++) {
        const f=random(), x=lane[i]*(1-f)+lane[i+2]*f+random()*11-5, y=lane[i+1]*(1-f)+lane[i+3]*f+random()*5-2;
        box(x,y,1+floor(random()*3),1,random()>.5?'#ffdda0':'#dfa96e');
      }
    }
  }
  function bridge(x,y,dir) {
    stamp(x,y,()=>{
      ctx.scale(dir,1);
      const pts=[-20,-6,-10,-11,20,5,10,10];
      polygon(shift(pts,0,3),'#77423b',ink);
      polygon(pts,'#e2a35c',ink);
      for(let i=0;i<30;i+=3) {
        stroke(-19+i,-6+i/2,-10+i,-10+i/2,'#a76542');
        stroke(-18+i,-5+i/2,-10+i,-9+i/2,'#ffe095');
      }
      for(const [u,v] of [[-20,-6],[-10,-11]]){
        stroke(u,v-5,u+30,v+10,ink,2);stroke(u,v-5,u+30,v+10,'#ffcd76');
        for(let i=0;i<=30;i+=10){
          box(u+i-1,v+i/2-7,3,9,'#643e37');box(u+i-1,v+i/2-7,2,8,'#ae683e');
          box(u+i-1,v+i/2-7,3,1,'#ffe3a2');
        }
      }
    });
  }
  bridge(242,161,1);bridge(231,222,-1);
  oval(299,189,30,15,'#c78c5b');oval(299,188,29,14,'#ffdd9e');
  oval(299,188,24,12,'#ddb073');oval(299,188,22,11,'#edc28a');
  for(let n=0;n<12;n++){
    const angle=n*Math.PI/6;
    stroke(299+Math.cos(angle)*24,188+Math.sin(angle)*12,299+Math.cos(angle)*28,188+Math.sin(angle)*14,'#cc9868');
  }
  const light=night?'#fff67e':'#8feaf0';
  function windowStrip(x,y,n,dir=1,h=9) {
    for(let i=0;i<n;i++) {
      const px=x+dir*9*i,py=y-i*4.5;
      polygon([px,py,px+dir*6,py-3,px+dir*6,py-h-3,px,py-h],ink,ink);
      for(let j=1;j<6;j++){
        box(px+dir*j,py-h+1-j/2,1,h-2,j<3?'#3e86ab':'#49748a');
        box(px+dir*j,py-h+1-j/2,1,2,light);
      }
      stroke(px,py-h/2,px+dir*6,py-h/2-3,ink);
      stroke(px-dir,py+1,px+dir*7,py-3,cream);
      box(px+dir*3,py-h-1,1,h,ink);
    }
  }
  function tube(x,y,rx,ry,h,colors) {
    oval(x,y,rx,ry,ink);box(x-rx,y-h,2*rx+1,h,ink);
    for(let i=-rx+1;i<=rx-1;i++){
      const n=(i+rx)/(2*rx);
      const bottom=round(ry*Math.sqrt(1-(i/rx)**2));
      const hue=colors[n<.14?1:n<.38?0:n<.65?1:n<.88?2:3];
      box(x+i,y-h,1,h+bottom,hue);
    }
    oval(x,y-h,rx,ry,ink);oval(x,y-h,rx-1,ry-1,colors[0]);
  }
  function panel(x,y) {
    block(x,y,19,10,3,'#587896','#ab9a7c','#6a8490');
    polygon([x-21,y-17,x-11,y-22,x+1,y-2,x-9,y+3],'#214466',ink);
    for(let i=0;i<4;i++){
      const a=x-20+i*3,b=y-16+i*5;
      polygon([a,b,a+8,b-4,a+10,b-1,a+2,b+3],i%2?'#3374a2':'#438ab3');
      stroke(a,b,a+8,b-4,'#a8e4f2');
    }
    stroke(x-16,y-18,x-5,y,gray);
  }
  function mill(x,y,h) {
    oval(x+3,y,7,3,shadow);
    polygon([x-2,y,x-1,y-h,x+1,y-h,x+3,y],cream,ink);
    box(x+1,y-h+4,1,h-4,gray);box(x-1,y-h+3,1,6,red);
    oval(x,y-h,3,2,ink);
  }
  function lattice(x,y) {
    stroke(x-8,y,x+8,y,ink);
    for(let i=-1;i<=1;i+=2){
      stroke(x+i*7,y,x,y-46,ink,2);stroke(x+i*7,y,x,y-46,cream);
    }
    for(let i=0;i<5;i++){
      stroke(x-6+i,y-7*i,x+5-i,y-7*i-7,'#705763');
      stroke(x+6-i,y-7*i,x-5+i,y-7*i-7,'#705763');
      box(x-6+i,y-7*i-4,13-i*2,1,i%2?red:ink);
    }
    box(x,y-57,1,20,ink);box(x-1,y-58,3,3,red);
    box(x-3,y-47,7,3,cream);
    box(x+3,y-47,3,9,ink);box(x+4,y-46,1,7,cream);
    box(x-5,y-42,2,9,ink);
  }

  // Trees behind the northern terrace and the elevated storage cistern.
  for(const [x,y,k] of [[238,76,.7],[251,72,.96],[262,66,.86],[273,59,.92],[282,59,.8],[308,57,.8],[325,65,1.08],[336,70,.85],[347,80,1.17],[361,87,.82],[375,89,.85],[225,93,.83],[195,89,.8]]) pine(x,y,k);
  tree(204,93,.95);tree(231,90,.92);tree(370,94,.88);
  mill(218,83,32);mill(354,84,38);
  fence(238,90,4,1);
  function source() {
    pip(304,116,53,52,'#57a95d','#5eaf56');
    block(302,112,48,50,5,'#c7c7af','#f8d59b','#92735b');
    pip(302,106,44,46,'#e3dfc5','#aeb7ab');
    // Ribbed copper and enamel tank.
    const steel=['#a3ebda','#65c5bc','#3a929e','#2a637b'];
    const rim=['#fff2c0','#f4be57','#d78739','#ad5240'];
    tube(291,84,25,11,6,['#f5eed0','#cdceb2','#729093','#4c727c']);
    tube(291,80,23,10,37,steel);
    for(let x=-21;x<=21;x+=6) {
      const y=round(10*Math.sqrt(1-(x/23)**2));
      box(291+x,45+y,1,33,'#368296');
      box(292+x,45+y,1,33,x<7?'#d8fae3':'#78ceca');
    }
    for(let y of [51,70,78]) {
      for(let x=-23;x<=23;x++){
        const a=round(10*Math.sqrt(1-(x/23)**2));
        box(291+x,y+a,1,2,'#204b63');dot(291+x,y+a,'#f1ca71');
      }
    }
    tube(291,45,25,10,3,rim);
    oval(291,40,22,9,'#bb6343');oval(290,39,21,8,'#f29643');
    oval(287,37,15,5,'#ffc460');oval(285,36,9,2,'#ffe491');
    tube(291,33,7,3,3,steel);
    box(289,29,5,2,ink);
    // Stacked disks painted on the front.
    box(275,56,17,18,'#23687a');box(276,57,15,16,'#235667');
    for(let y=69;y>=61;y-=4){
      oval(283,y,5,2,cream);box(278,y-2,11,2,cream);oval(283,y-2,5,1,'#73bcbd');
    }
    oval(283,59,5,1,cream);
    for(let x of [300,305])box(x,45,2,46,ink);
    for(let i=0;i<11;i++)box(300,45+4*i,6,1,cream);
    block(328,97,16,19,19,'#d7e8d2',cream,gray);
    block(328,78,17,20,3,'#71969c',cream,'#78928f');
    block(330,71,7,9,4,'#e2efe2','#9db2b6','#427484');
    windowStrip(330,93,2,1,10);
    box(317,80,7,12,ink);box(318,82,5,8,light);dot(322,88,cream);
    line([271,78,264,83,264,93,281,102,281,108],ink,7);
    line([272,78,265,83,265,93,282,102,282,108],'#3e9bad',5);
    line([271,79,265,84,265,93,282,102,282,106],'#a0f4e3',2);
    oval(284,110,4,3,ink);oval(284,110,3,2,blue);
    line([282,110,282,115,277,117],'#a1f2eb',3);
    oval(282,116,6,2,'#cdfff3');
    for(let i=0;i<4;i++)stroke(301-i*2,108+i*2,318-i*2,100+i*2,i%2?ink:cream);
    lamp(326,107);
    shrub(333,104);shrub(351,95);
  }
  source();
  tree(257,102,.83,1);shrub(247,108);shrub(255,111);
  tree(362,107,.8,1);tree(379,111,.95);tree(346,116,.69);shrub(337,119);
  fence(352,120,4,-1);
  for(const [x,y,k] of [[106,146,.92],[120,137,1.2],[132,127,1],[144,122,1.16],[154,113,.83],[181,100,1],[189,106,1.17],[199,117,.75],[212,116,.95]]) pine(x,y,k);
  tree(124,146,.76,1);tree(210,123,.77);
  // A small observatory on the laboratory terrace.
  function laboratory(){
    const dome=['#fbffec','#b7dfdd','#80aec2','#587694'];
    block(166,158,48,54,6,'#cadfba','#ede4b8','#87876c');
    pip(166,151,46,52,'#e0e4c9',gray);
    tube(163,126,31,14,5,['#cdded5','#c1ccbd','#8b9b9f','#52687a']);
    tube(163,120,29,13,19,dome);
    for(let i=-25;i<=26;i++) {
      const b=round(13*Math.sqrt(1-(i/29)**2));
      box(163+i,105+b,1,8,ink);
      if((i+26)%6>0)box(163+i,106+b,1,5,i<0?light:'#4f91b2');
    }
    tube(163,101,32,14,4,['#427ba1','#375b78','#21455a','#233951']);
    for(let y=-30;y<=1;y++){
      const rx=round(Math.sqrt(31*31-y*y));
      const ry=round(.405*rx);
      if(y%2===0 || y===1){
        oval(163,97+y,rx,ry,y===-30?ink:'#66859f');
        oval(163,97+y,rx-1,ry,'#7fa6bc');
        oval(160,96+y,rx-4,max(1,ry),'#c4e1df');
        oval(157,96+y,max(1,rx-7),max(1,ry-3),'#fffce2');
      }
    }
    line([163,66,170,70,182,85,185,104],'#7d9bac');
    line([167,66,178,73,186,84,189,101],'#5b839e');
    line([158,66,152,69,145,78,141,94,141,106],ink,2);
    line([161,66,158,70,155,83,154,109],'#264c63',3);
    polygon([159,67,153,70,146,78,143,89,143,105,154,109,154,92,156,73],ink);
    box(145,97,7,6,'#315a74');
    oval(148,89,7,5,'#80a2af');
    stroke(119,66,146,87,ink,10);
    stroke(119,67,147,88,'#598396',7);
    stroke(120,67,148,88,'#e1ecd7',3);
    stroke(126,70,122,77,ink,3);
    oval(121,70,6,7,ink);oval(120,70,5,6,'#649bb2');
    oval(119,70,4,5,'#1b475d');oval(118,69,2,3,'#45bada');box(117,67,2,2,cream);
    block(175,144,14,11,13,gray,cream,'#86aebe');
    block(175,131,15,12,3,'#478bb0',ink,rock);
    polygon([165,139,165,131,172,134,172,143],ink,ink);box(167,135,4,3,light);dot(170,140,cream);
    for(let i=0;i<5;i++)stroke(163-i*2,140+i*2,176-i*2,146+i*2,i%2?'#8b907e':cream);
    panel(211,139);panel(227,131);lamp(198,146);
  }
  laboratory();
  shrub(121,144);shrub(133,150);shrub(148,156);
  tree(222,144,.68,0);shrub(219,159);shrub(238,139);
  tree(76,179,1.02,1);tree(91,162,.95);pine(107,159,.8);pine(84,186,.81);
  fence(64,182,5,1);tree(54,199,.72);tree(72,206,.81);
  shrub(51,209);shrub(63,215);shrub(88,215);boulder(100,166);
  for(const [x,y,k] of [[398,89,.94],[410,90,.84],[426,93,1.14],[450,114,.97],[471,123,1.11],[487,123,.92],[499,133,.99],[509,146,.72]])pine(x,y,k);
  tree(477,137,.93);tree(499,149,.91,1);
  lattice(395,109);
  // Three north-facing sawtooth skylights and brick workshops.
  function millworks(){
    const stack=['#fff2c9','#f4d2a4','#b9ac9c','#867778'];
    const stripe=['#fd8650','#e96640','#bf4133','#883340'];
    block(421,162,55,64,5,'#bfc7a4','#d4c492','#737460');
    pip(421,156,52,61,'#d8c99a','#bcb58e');
    for (const [x,y,h] of [[448,103,36],[463,113,51]]){
      tube(x,y,7,3,h,stack);
      for(let d=0;d<3;d++)tube(x,y-h+9+d*11,7,3,5,stripe);
      tube(x,y-h,8,3,3,stripe);oval(x,y-h-3,6,2,ink);
    }
    block(418,148,37,51,28,'#b77452','#e9864e','#b6553d');
    for(let j=0;j<90;j++){
      const dir=j%2 ? -1:1;
      const u=2+floor(random()*(dir<0?31:46));
      const v=floor(random()*24);
      stroke(418+dir*u,145-v-u/2,418+dir*(u+3),143.5-v-u/2,j%3===0?'#87413a':'#feb260');
    }
    for(let i=2;i>=0;i--){
      const x=418+i*17,y=120-8.5*i;
      polygon([x,y,x+17,y-18,x+17,y-8],cream,ink);
      polygon([x+3,y-2,x+15,y-15,x+15,y-9],'#5da6c0',ink);
      polygon([x,y,x-38,y-19,x-21,y-37,x+17,y-18],'#3c7d80',ink);
      for(let j=2;j<37;j+=4){
        stroke(x-j,y-j/2-1,x-j+15,y-j/2-18,'#61a6a0');
      }
      stroke(x-21,y-37,x+17,y-18,ink,2);stroke(x-21,y-37,x+17,y-18,cream);
    }
    windowStrip(422,140,5,1,13);windowStrip(412,140,1,-1,14);
    polygon([384,131,384,112,402,121,402,140],ink,ink);
    for(let i=0;i<5;i++)stroke(385,114+i*2,401,122+i*2,'#9bafaa');
    stroke(383,111,404,121,cream,2);
    // Small conveyor, parcels and mechanical arm.
    block(399,162,18,24,7,'#55727a','#73858a','#455d68');
    for(let i=0;i<23;i+=4)stroke(398+i,154-i/2,383+i,146-i/2,'#bac9ba',2);
    for(let i=0;i<5;i++)oval(402+i*4,157-i*2,1,1,ink);
    block(402,150,6,6,6,'#ffd678','#e49d48','#9e5e36');
    block(383,151,7,7,6,'#ffc951','#ff9f3b','#b86c39');
    line([381,145,370,135,378,124,394,128],ink,5);
    line([382,145,371,135,379,125,394,129],'#ffb733',3);
    for(const [x,y] of [[384,147],[372,137],[380,126],[395,130]]){
      oval(x,y,3,3,ink);oval(x,y,2,2,'#ffb539');dot(x,y,ink);
    }
    line([395,132,395,137,392,139,392,142],ink,2);line([396,137,399,139,399,142],ink);
    for(const [x,y] of [[457,147],[468,141],[464,150]])block(x,y,8,8,8,'#ffdd8e','#dc8c46','#b86c3b');
  }
  millworks();
  shrub(461,158);shrub(470,155);lamp(430,159);
  tree(497,167,.72);pine(513,166,.81);shrub(513,175);
  pine(331,147,.95);tree(346,143,.83);shrub(333,151);shrub(357,150);
  function lighthouse() {
    oval(517,207,24,9,'#73bc55');
    pip(515,217,23,22,'#f9d998','#bc9c66');
    block(504,210,12,10,12,red,cream,gray);
    box(496,199,5,7,ink);
    tube(520,201,13,6,6,['#bfbaa8','#e5d7ab','#a89186','#907884']);
    const milk=['#fff8dd','#f2eeca','#9cb4bd','#658093'];
    const vermilion=['#fc7f44','#ef5040','#ae423e','#803743'];
    tube(520,197,10,5,13,milk);
    tube(520,184,9,4,9,vermilion);
    tube(520,175,8,4,10,milk);
    tube(520,165,7,3,7,vermilion);
    tube(520,158,10,4,3,['#718892','#3d5d69','#314159','#253647']);
    box(513,144,15,12,ink);box(515,146,11,9,night?'#fff67e':'#ffe284');
    box(516,145,3,10,cream);box(520,145,1,11,ink);
    polygon([510,145,518,138,522,138,530,145],red,ink);
    box(517,142,7,1,'#ffb449');box(519,132,2,7,ink);dot(520,131,red);
    box(516,168,3,5,ink);box(521,178,2,4,ink);box(515,192,5,9,ink);dot(518,196,cream);
    for(let i=0;i<5;i++)box(512+i*4,153+round(2*Math.sin(i*.77)),1,4,ink);
    line([511,153,518,155,523,155,529,152],ink);
    boulder(538,206,.87);boulder(546,192,1.12);boulder(554,197,.65);shrub(530,211);
  }
  lighthouse();
  function bench(x,y) {
    for(let i=0;i<4;i++)stroke(x,y-8+i*2,x+14,y-1+i*2,i%2?plum:'#e5924a',2);
    box(x+1,y-6,1,7,ink);box(x+12,y,1,7,ink);
    stroke(x-3,y,x+10,y+6,ink,2);stroke(x-3,y-1,x+10,y+5,'#ffb65c',2);
  }
  // Red garage bays and a separate, striped volunteer ambulance.
  function ambulance(x,y) {
    stamp(x,y,()=>{
      oval(5,-3,27,6,'#806653');
      block(0,0,29,15,15,cream,cream,'#b3cbd2');
      polygon([-29,-7,0,7,0,4,-29,-10],red);
      stroke(-28,-20,-2,-7,red,2);
      stroke(-28,-16,-2,-3,red,2);
      for(let u=-27;u<0;u+=10)stroke(u,.5*u-1,u,.5*u-14,'#897b76');
      block(12,6,12,15,10,cream,'#f8f2d5','#c6d3c7');
      polygon([0,-14,7,-11,11,-6,0,-10],'#83bccd',ink);
      polygon([7,-11,19,-17,25,-12,12,-5],'#395d76',ink);
      stroke(12,-10,19,-14,'#78cfe3',2);
      stroke(0,-6,11,-1,red,2);stroke(12,-1,26,-8,red,2);
      stroke(11,4,27,-4,ink,2);
      for(let i of [-23,-4,6]){
        const v=round(i*.5);
        oval(i,v,3,4,ink);oval(i,v,1,2,gray);
      }
      stroke(15,1,22,-3,ink);
      box(13,0,3,2,'#fff797');box(23,-5,3,2,'#fff797');
      box(-3,-18,5,3,ink);box(-2,-18,4,2,'#3899e9');box(8,-23,5,3,ink);box(8,-23,4,2,'#3899e9');
      box(-22,-23,5,4,'#4e8daf');box(-21,-22,3,2,light);
      box(-17,-18,4,4,red);box(-16,-17,2,2,cream);
    });
  }
  function aid() {
    block(153,232,61,57,4,'#c7c7b1','#d0b188','#8c8774');
    pip(153,227,59,55,'#dcd6b7','#acaf98');
    block(153,217,43,45,24,cream,'#fff2c7','#c7cabc');
    // Two roll-up doors, right façade.
    for(let i=0;i<2;i++) {
      const x=156+i*21,y=215-i*10.5;
      polygon([x,y,x+16,y-8,x+16,y-25,x,y-17],ink,ink);
      for(let j=0;j<12;j++){
        stroke(x+1,y-16+j,x+15,y-23+j,j%3===0?'#ab3436':'#ed4e38');
        if(j===4||j===5)stroke(x+2,y-16+j,x+14,y-22+j,'#71b9ce');
      }
    }
    windowStrip(147,204,3,-1,9);
    polygon([113,196,113,180,121,184,121,200],ink,ink);
    stroke(110,185,152,206,red,3);
    block(153,193,44,46,3,'#da4d3e','#fdeacd','#967867');
    polygon([108,167,134,148,177,170,153,191],'#f04c37',ink);
    polygon([134,148,156,147,200,169,177,170],'#9c3c39',ink);
    polygon([153,190,177,170,200,169,199,169,153,193],'#ba413a',ink);
    for(let i=2;i<44;i+=4)stroke(109+i,167+i/2,133+i,149+i/2,'#ff8850');
    stroke(133,148,177,170,'#ffb267',2);
    stroke(108,167,152,189,'#ffe19b',2);
    block(144,172,11,12,3,cream,'#bc7d61','#8f554c');
    line([138,165,143,161,151,165],'#538591',2);
    lamp(198,196);
    ambulance(151,236);
    for(let i=0;i<3;i++){
      const x=188+i*5,y=225-i*2.5;
      box(x-2,y,5,1,ink);box(x-1,y-2,3,2,'#ff7737');box(x,y-5,1,3,'#ff783a');box(x-1,y-3,3,1,cream);
    }
    shrub(111,210);shrub(103,206);
  }
  tree(93,200,.91);pine(107,195,.83);tree(174,172,.73,1);shrub(186,171);
  fence(197,167,4,1);pine(210,186,.81);tree(201,190,.68,2);
  aid();
  lamp(266,183);lamp(323,173);bench(250,198);bench(306,166);
  tree(329,200,.68,1);shrub(315,209);shrub(339,206);
  fence(320,210,4,1);
  // A carved wooden signpost at the crossroads.
  box(279,183,3,18,ink);box(280,185,1,16,'#e29453');
  polygon([272,185,285,185,289,188,285,190,272,190],'#ffcb64',ink);
  polygon([275,190,286,190,286,194,275,194,272,192],'#e89550',ink);
  box(274,186,10,1,cream);box(276,191,9,1,cream);
  box(121,230,3,4,ink);shrub(111,230);shrub(126,237);
  for(const [x,y,k] of [[141,260,.55],[156,269,.76],[177,274,.92],[189,279,.82],[207,277,1.04],[218,269,.82]])pine(x,y,k);
  tree(195,262,.96,2);tree(214,255,.92);tree(183,262,.75);
  shrub(201,281);shrub(222,282);
  fence(148,249,5,1);boulder(218,289,.68);
  tree(262,232,.88);tree(263,244,.66,1);shrub(256,249);
  tree(263,285,1.03);pine(276,292,1.01);shrub(285,303);boulder(254,298,.65);
  fence(269,262,4,1);
  tree(376,188,.92);pine(365,202,1.05);shrub(355,202);
  tree(452,192,1.07,1);tree(466,191,.82);
  // Home and garden; the gable faces the visitor.
  function house() {
    pip(410,244,51,50,'#67ac56','#59ae5b');
    block(408,236,44,39,4,'#f5e1b5','#ffe9b0','#936c56');
    block(408,232,42,37,24,'#e3bd89',cream,'#e2af76');
    polygon([366,187,387,173,408,208],cream,ink);
    windowStrip(413,227,3,1,12);
    windowStrip(401,224,1,-1,10);
    windowStrip(378,212,1,-1,10);
    for(let i=0;i<4;i++){
      stroke(408,207+i*4,445,188.5+i*4,'#995f45');
    }
    polygon([381,219,381,203,390,207,390,223],'#467578',ink);
    box(383,207,5,5,'#a2e3ca');dot(388,216,cream);
    oval(387,188,5,5,plum);oval(387,188,4,4,'#33526a');
    box(386,184,1,9,cream);box(383,188,8,1,cream);
    polygon([362,187,386,168,427,148,403,168],red,ink);
    polygon([386,168,427,148,450,188,409,209],'#da5336',ink);
    for(let j=1;j<=9;j++){
      const x=386+2.35*j,y=168+4*j;
      stroke(x,y,x+40,y-20,'#a54531',2);
      stroke(x,y-1,x+40,y-21,'#f8853b');
      for(let i=j%2*4;i<38;i+=8)stroke(x+i,y-i/2,x+i+1,y-i/2+2,'#a64131');
    }
    line([362,188,386,168,409,209,450,189],ink,3);
    line([363,188,386,170,408,208],'#ffe19a',2);stroke(386,168,427,148,'#ffad45',2);
    block(428,178,7,8,16,'#ffdea2','#b94d38','#833e3a');
    block(428,162,8,9,3,'#9b6860','#ffd8a9','#cea67c');
    pip(428,158,6,7,ink,ink);
    for(let i=0;i<3;i++){
      stroke(381-i*3,220+i*2,391-i*3,225+i*2,'#947458',2);
      stroke(381-i*3,220+i*2,391-i*3,225+i*2,cream);
    }
    shrub(368,217);shrub(402,233);shrub(414,235);shrub(435,224);shrub(446,219);
    box(456,221,2,10,plum);box(453,218,8,6,ink);box(454,219,6,4,red);box(455,220,4,1,cream);
    box(459,215,1,6,ink);box(459,215,4,2,red);
  }
  house();lamp(390,249);
  fence(449,190,6,1);fence(462,226,5,1);
  for(let i=0;i<5;i++){
    for(let j=0;j<4;j++)flower(453+i*5+j*3,200+i*2-j*2,(i+j)%3);
  }
  tree(482,225,.74);tree(497,223,.94,2);pine(513,229,1.05);
  shrub(499,234);shrub(483,240);boulder(524,216,.63);
  tree(446,258,.87);pine(438,269,.98);tree(416,279,.87,1);
  fence(381,282,7,-1);fence(417,266,6,-1);
  for(let j=0;j<4;j++){
    const x=354+j*8,y=255+j*4;
    stroke(x,y,x+18,y-9,'#955639',6);
    stroke(x+1,y,x+19,y-9,'#dc9d4b',3);
    for(let k=0;k<4;k++){
      const a=x+2+k*5,b=y+1-k*2.5;
      oval(a,b,3,2,darkLeaf);oval(a-1,b-1,2,1,'#83bd45');
      dot(a,b,j%2?'#ff643a':'#ffe74a');
    }
  }
  tree(348,282,.87);shrub(352,290);pine(333,288,1.05);tree(328,301,.72);
  for(let i=0;i<25;i++)flower(383+round(random()*18),269+round(random()*11),i%4);
  function pier() {
    const deck=[289,307,306,299,359,326,342,334];
    polygon(shift(deck,0,7),'#316479',deep);
    polygon(shift(deck,0,3),'#925739',ink);
    polygon(deck,'#e8a65b',ink);
    for(let i=0;i<51;i+=4){
      stroke(290+i,307+i/2,306+i,300+i/2,'#90563c');
      stroke(291+i,308+i/2,307+i,301+i/2,'#ffdb85');
    }
    for(let i=0;i<=52;i+=13) {
      for(let [x,y] of [[290,308],[307,300]]) {
        box(x+i-1,y+i*.5-5,4,12,ink);box(x+i,y+i*.5-4,2,10,'#945437');
        box(x+i-1,y+i*.5-6,4,3,ink);box(x+i,y+i*.5-6,3,2,'#ffdb88');
      }
    }
    pole(313,313,20);
    polygon([314,294,326,296,323,299,327,302,314,300],red,ink);
    box(315,295,4,1,'#ffb56d');
  }
  pier();
  if(night) {
    const image=ctx.getImageData(0,0,600,360), p=image.data;
    for(let i=0;i<p.length;i+=4) {
      if(!p[i+3])continue;
      const r=p[i],g=p[i+1],b=p[i+2];
      if(r===255 && g===246 && b===126) {p[i+1]=222;p[i+2]=92;continue;}
      p[i]=r*.33+7;
      p[i+1]=g*.39+6;
      p[i+2]=b*.48+g*.18+27;
    }
    ctx.putImageData(image,0,0);
    for(const [x,y] of [[198,180],[326,91],[430,142],[266,167],[323,157],[390,233],[198,130],[520,150],[386,209],[117,176]]) {
      const size=x===520?20:11;
      const glow=ctx.createRadialGradient(x,y,1,x,y,size);
      glow.addColorStop(0,'#ffcc6eb5');glow.addColorStop(1,'#ffad4700');
      box(x-size,y-size,size*2,size*2,glow);box(x-1,y-1,3,3,'#fcf49c');
    }
  }
}
