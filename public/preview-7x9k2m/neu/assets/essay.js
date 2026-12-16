const canvas = document.querySelector('#loom');
const loom = new Loom(canvas);
const pages = Array.from(document.querySelectorAll('.passage section'));
const chapters = Array.from(document.querySelectorAll('.chapters a'));
const [previous, next] = document.querySelectorAll('.turn a');
const reader = document.querySelector('.reader');
const dialog = document.querySelector('dialog');
const close = dialog.querySelector('.close');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let active = -1;
let pointer;

function syncRotation() {
  const angle = (Math.round(loom.angle * 180 / Math.PI) % 360 + 360) % 360;
  canvas.setAttribute('aria-valuenow', angle);
  canvas.setAttribute('aria-valuetext', angle + ' Grad');
}

function changeChapter() {
  if (dialog.open) dialog.close();
  const index = Math.max(0, pages.findIndex(page => page.id === location.hash.slice(1)));
  if (index === active) return;
  pages.forEach((section, i) => {
    section.hidden = i !== index;
    if (i === index) chapters[i].setAttribute('aria-current', 'page');
    else chapters[i].removeAttribute('aria-current');
  });
  previous.href = chapters[(index + pages.length-1) % pages.length].hash;
  next.href = chapters[(index+1) % pages.length].hash;
  if (active !== -1 && motion.matches) {
    canvas.animate([{opacity:.25,filter:'blur(8px)'},{opacity:1,filter:'blur(0px)'}],{duration:480,easing:'ease-out'});
  }
  active = index;
  loom.select(index);
  syncRotation();
  window.scrollTo(0,0);
}

function showText(name) {
  const content = document.getElementById('read-'+name).content.cloneNode(true);
  reader.replaceChildren(content);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  close.focus({preventScroll:true});
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-read]');
  if (button) showText(button.dataset.read);
  const target = event.target.closest('a[href^="#"]');
  if (target) {
    // Hashes are real permalinks. Avoid anchor scrolling the stage out of frame.
    event.preventDefault();
    if (location.hash !== target.hash) {
      // In the comparison pane the asset base differs from the document URL.
      const url = new URL(location.href);
      url.hash = target.hash;
      history.pushState(null, '', url);
    }
    const refocus = dialog.open || target.closest('.passage');
    changeChapter();
    if (refocus) chapters[active].focus({preventScroll:true});
  }
});
dialog.addEventListener('click', event => {
  if (event.target===dialog && event.clientX<dialog.getBoundingClientRect().left) dialog.close();
});
window.addEventListener('popstate',changeChapter);
window.addEventListener('hashchange',changeChapter);
document.addEventListener('keydown', event => {
  if (dialog.open || event.target===canvas || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key==='ArrowRight') next.click();
  if (event.key==='ArrowLeft') previous.click();
});

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary) return;
  pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  canvas.setPointerCapture(pointer.id);
});
canvas.addEventListener('pointermove', event => {
  if (!pointer || event.pointerId !== pointer.id) return;
  const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
  if (!pointer.moved && Math.abs(dx)+Math.abs(dy)<3) return;
  pointer.moved = true;
  const scale = 5/canvas.clientWidth;
  loom.rotate(dx*scale,-dy*scale,true);
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  syncRotation();
});
function endDrag(event) {
  if (!pointer || event.pointerId!==pointer.id) return;
  if (event.type==='pointerup' && !pointer.moved) loom.rotate(Math.PI/8);
  pointer = null;
  loom.schedule();
  syncRotation();
}
canvas.addEventListener('pointerup',endDrag);
canvas.addEventListener('pointercancel',endDrag);
canvas.addEventListener('lostpointercapture',endDrag);
canvas.addEventListener('keydown', event => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const step = event.shiftKey ? 30 : 10;
  const degree = Math.PI/180;
  switch(event.key) {
    case 'ArrowLeft': case 'ArrowDown': loom.rotate(-step*degree); break;
    case 'ArrowRight': case 'ArrowUp': loom.rotate(step*degree); break;
    case 'Home': loom.rotate(-loom.angle,-loom.tilt); break;
    case 'End': loom.rotate(359*degree-loom.angle,-loom.tilt); break;
    default: return;
  }
  event.preventDefault();
  syncRotation();
});
changeChapter();
