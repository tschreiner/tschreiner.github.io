const get = id => document.getElementById(id);
const water = get('water'), land = get('land'), viewport = get('map'), world = get('world');
const dialog = document.querySelector('dialog'), title = get('kicker');
const story = dialog.querySelector('.content');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-aspect-ratio:1/1), (max-width:760px)');
const draw = islandLife(get('life'));
const walker = {x:299,y:191,idle:true,step:0,look:false};
const routes = [
  [],
  [[275,177],[275,151],[311,132],[312,118]],
  [[268,174],[224,152],[184,154],[166,149]],
  [[345,166],[375,151],[389,161],[409,168]],
  [[363,221],[381,231]],
  [[264,207],[222,227],[194,241],[180,238]]
];
const labels = ['Über mich','Datenbasis','Netzwerklabor','Automatisierung','Werdegang','Ehrenamt'];
let night=false, running=!motion.matches, frame, last=0, elapsed=0, journey;
let zoomIndex=0, tx=0, ty=0, drag;
const levels=[1,1.3,1.65,2.1];

islandLettering(get('wordmark'));
person(pixelPen(get('face')),10,28);
document.querySelector('.mobile-index').append(get('liste').content.cloneNode(true));

function drawSeaLayer(){
  const density = Math.max(1.45,world.offsetWidth/600);
  water.width = Math.ceil(innerWidth/density);
  water.height = Math.ceil(innerHeight/density);
  drawSea(water,night);
}
function refreshIsland(){
  document.body.classList.toggle('night',night);
  drawSeaLayer();
  paintIsland(land,night);
  draw(elapsed,night,walker);
  updateSwitch(get('light'),night ? 'sun' : 'moon',night ? 'Zum Tag wechseln' : 'Zur Nacht wechseln');
  document.querySelector('meta[name="theme-color"]').content=night?'#174861':'#80dce1';
}
function updateSwitch(button,id,text){
  button.title=text;
  button.setAttribute('aria-label',text);
  button.querySelector('use').setAttribute('href','#'+id);
}

// Each route starts on the square, then follows the bridges and lanes on the map.
function walk(destination) {
  let route=routes[Number(destination)] || [];
  const home=[299,191];
  const target=route.length ? route[route.length-1] : home;
  walker.idle=!route.length;
  walker.look=target[0]<home[0];
  walker.step=0;
  journey=null;
  if (!running || !route.length) {
    [walker.x,walker.y]=target;
  } else {
    [walker.x,walker.y]=home;
    const points=[home,...route], lengths=[0];
    points.slice(1).forEach(([x,y],i)=>{
      const [u,v]=points[i];
      lengths.push(lengths[i]+Math.hypot(u-x,v-y));
    });
    journey={points,lengths,start:elapsed};
  }
  draw(elapsed,night,walker);
}
function moveAlongPath() {
  const {points,lengths,start}=journey;
  const distance=(elapsed-start)*.135;
  const end=lengths.findIndex(l=>l>distance);
  if (end<1) {
    [walker.x,walker.y]=points[points.length-1];
    walker.step=0;
    journey=null;
    return;
  }
  const t=(distance-lengths[end-1])/(lengths[end]-lengths[end-1]);
  const [x,y]=points[end-1], [u,v]=points[end];
  walker.x=Math.round(x+(u-x)*t);
  walker.y=Math.round(y+(v-y)*t);
  walker.step=Math.floor(elapsed/145)%2;
}
function tick(time) {
  if (!running || document.hidden) return;
  if (!last) last=time;
  const interval=time-last;
  if(interval>=(journey?40:90)) {
    elapsed+=Math.min(120,interval);
    last=time;
    if(journey)moveAlongPath();
    draw(elapsed,night,walker);
  }
  frame=requestAnimationFrame(tick);
}
function setPlaying(value){
  running=value;
  cancelAnimationFrame(frame);
  last=0;
  if(running && !document.hidden) frame=requestAnimationFrame(tick);
  if(!running && journey) {
    [walker.x,walker.y]=journey.points[journey.points.length-1];
    walker.step=0;journey=null;
    draw(elapsed,night,walker);
  }
  updateSwitch(get('motion'),running?'pause':'play',running?'Bewegung pausieren':'Bewegung abspielen');
}
document.addEventListener('visibilitychange',()=>setPlaying(running));
motion.addEventListener('change',()=>setPlaying(!motion.matches));
get('motion').addEventListener('click',()=>setPlaying(!running));
get('light').addEventListener('click',()=>{night=!night;refreshIsland()});

function show(place) {
  const directory=place==='liste', contact=place==='kontakt', current=Number(place);
  dialog.classList.toggle('on-left',current===3 || current===4);
  title.textContent=directory?'Ortsverzeichnis':contact||current===0?'Tedd Schreiner':current+' / 5 · '+labels[current];
  for(const entry of document.querySelectorAll('.spot')) entry.classList.toggle('active',place===entry.dataset.place);
  story.replaceChildren();
  if(directory){
    const heading=document.createElement('h2');
    heading.id='heading';heading.textContent='Wohin geht’s?';
    story.append(heading);
  }
  story.append(get(directory?'liste':'story-'+place).content.cloneNode(true));
  const controls=document.createElement('div');
  controls.className='endpaper';
  const back=document.createElement('button');
  back.type='button';back.className='key';
  back.textContent='Zur Karte';
  back.addEventListener('click',()=>dialog.close());
  controls.append(back);
  if(!contact) {
    const next=document.createElement('button');
    next.type='button';next.className='key walk';
    next.dataset.place=directory?'0':current===5?'kontakt':String(current+1);
    next.textContent=directory?'Über Tedd':current===0?'Rundgang':current===5?'Kontakt':'Weiter';
    next.insertAdjacentHTML('beforeend','<svg viewBox="0 0 16 16" aria-hidden="true"><use href="#east"/></svg>');
    controls.append(next);
  }
  story.append(controls);
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('.dismiss').focus({preventScroll:true});
  walk(place);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-place]');
  if(button)show(button.dataset.place);
});
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
});
dialog.addEventListener('close',()=>{
  document.querySelectorAll('.spot.active').forEach(button=>button.classList.remove('active'));
  walk('0');
});

function placeMap(){
  const factor=levels[zoomIndex];
  const limitX=world.offsetWidth*(factor-1)/2;
  const limitY=world.offsetHeight*(factor-1)/2;
  tx=Math.min(limitX,Math.max(-limitX,tx));
  ty=Math.min(limitY,Math.max(-limitY,ty));
  world.style.setProperty('--tx',tx+'px');
  world.style.setProperty('--ty',ty+'px');
  world.style.setProperty('--zoom',factor);
  viewport.classList.toggle('enlarged',zoomIndex>0);
  get('smaller').disabled=zoomIndex===0;
  get('bigger').disabled=zoomIndex===levels.length-1;
}
function zoom(index){
  zoomIndex=Math.max(0,Math.min(index,levels.length-1));
  placeMap();
  get('zoomLevel').textContent='Zoom '+Math.round(levels[zoomIndex]*100)+' Prozent';
}
get('bigger').addEventListener('click',()=>zoom(zoomIndex+1));
get('smaller').addEventListener('click',()=>zoom(zoomIndex-1));
get('home').addEventListener('click',()=>zoom(0));
let ignoreClick=false;
viewport.addEventListener('pointerdown',event=>{
  if(!zoomIndex || !event.isPrimary || event.button!==0) return;
  drag={x:event.clientX-tx,y:event.clientY-ty,id:event.pointerId};
  ignoreClick=false;
});
viewport.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const x=event.clientX-drag.x, y=event.clientY-drag.y;
  if(!ignoreClick && Math.hypot(x-tx,y-ty)<4)return;
  if(!ignoreClick) {
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add('dragging');
    ignoreClick=true;
  }
  tx=x;ty=y;placeMap();
});
function endDrag(){drag=null;viewport.classList.remove('dragging')}
window.addEventListener('pointerup',endDrag);
window.addEventListener('pointercancel',endDrag);
viewport.addEventListener('click',event=>{
  if(ignoreClick && event.detail>0) {event.stopPropagation();ignoreClick=false;}
},true);
viewport.addEventListener('focusin',event=>{
  if (!zoomIndex || !event.target.matches('button:focus-visible'))return;
  const r=event.target.getBoundingClientRect();
  tx+=innerWidth/2-r.left-r.width/2;ty+=innerHeight/2-r.top-r.height/2;
  placeMap();
});
document.addEventListener('keydown',event=>{
  if(dialog.open||event.ctrlKey||event.metaKey||event.altKey)return;
  if(/^[0-5]$/.test(event.key)){show(event.key);return;}
  if(compact.matches)return;
  if(event.key==='+' ||event.key==='=')zoom(zoomIndex+1);
  if(event.key==='-')zoom(zoomIndex-1);
  if(event.key==='Escape')zoom(0);
  if(zoomIndex && ['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key)){
    tx+=event.key==='ArrowRight'?-60:event.key==='ArrowLeft'?60:0;
    ty+=event.key==='ArrowDown'?-60:event.key==='ArrowUp'?60:0;
    event.preventDefault();placeMap();
  }
});
let resize;
window.addEventListener('resize',()=>{
  cancelAnimationFrame(resize);
  resize=requestAnimationFrame(()=>{
    if(compact.matches)zoomIndex=0;
    placeMap();drawSeaLayer();
  });
});
refreshIsland();
setPlaying(running);
