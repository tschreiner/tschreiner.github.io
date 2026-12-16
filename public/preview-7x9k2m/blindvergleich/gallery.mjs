import { restore, shuffle } from './ballot.mjs';

const $ = selector => document.querySelector(selector);
const orderKey = 'ts_hub_blind_order';
const favoritesKey = 'ts_hub_favs';
const gallery = $('#gallery');
const status = $('#status');
const pair = $('#pair');
const confirm = $('#confirm');
const selected = new Set();
const entries = new Map();
let round;
let favoritesOnly = false;
let models = null;
let mode = 'fit';

function savedFavorites() {
  const saved = JSON.parse(localStorage.getItem(favoritesKey) || '[]');
  return Array.isArray(saved) ? saved : [];
}

function save() {
  try {
    const others = savedFavorites().filter(id => !entries.has(id));
    localStorage.setItem(orderKey, round.order.join(','));
    localStorage.setItem(favoritesKey, JSON.stringify([...others, ...round.favorites]));
  } catch {
    status.textContent = 'Dieser Browser speichert Ihre Auswahl nur bis zum Neuladen.';
  }
}

// The site disallows framing its URLs. Use the same trusted static pages as
// inline documents here, keeping the site-wide frame policy unchanged.
async function loadDesign(frame, id) {
  if (frame.dataset.id === id) return;
  const url = new URL('../neu/' + id + '/', location.href);
  frame.dataset.id = id;
  frame.srcdoc = '<p>Entwurf wird geladen …</p>';
  try {
    const response = await fetch(url, { mode: 'same-origin', redirect: 'error' });
    if (!response.ok) throw new Error('Design unavailable');
    const html = await response.text();
    if (frame.dataset.id !== id || !frame.isConnected) return;
    frame.onload = () => {
      // Local hash links should scroll this pane, not navigate to the base URL.
      frame.contentDocument?.addEventListener('click', event => {
        const anchor = event.target.closest('a[href^="#"]');
        if (!anchor || event.defaultPrevented) return;
        event.preventDefault();
        frame.contentDocument.getElementById(anchor.hash.slice(1))?.scrollIntoView();
      });
    };
    frame.srcdoc = html.replace(/<head>/i, '<head><base href="' + url.href + '">');
  } catch {
    if (frame.dataset.id !== id) return;
    delete frame.dataset.id;
    frame.srcdoc = '<p>Dieser Entwurf konnte nicht geladen werden. Bitte versuchen Sie es erneut.</p>';
  }
}

function label(id) {
  return String.fromCharCode(65 + round.order.indexOf(id));
}

function syncControls() {
  $('#favorites span').textContent = round.favorites.length;
  $('#selection').hidden = !selected.size || pair.open;
  $('#selected').textContent = selected.size === 1
    ? label([...selected][0]) + ' gewählt · Zweiten Entwurf wählen'
    : [...selected].map(label).join(' + ');
  $('#compare').disabled = selected.size !== 2;
  for (const article of gallery.querySelectorAll('article')) {
    const id = article.dataset.id;
    article.querySelector('.star').setAttribute('aria-pressed', round.favorites.includes(id));
    article.querySelector('.pick').setAttribute('aria-pressed', selected.has(id));
  }
}

function tile(id) {
  const item = entries.get(id);
  const el = $('#tile').content.firstElementChild.cloneNode(true);
  el.dataset.id = id;
  const link = el.querySelector('a');
  link.href = '../neu/' + id + '/';
  link.setAttribute('aria-label', label(id) + ' · ' + item.title + ' in voller Größe öffnen (neuer Tab)');
  el.querySelector('img').src = '../thumbs/' + id + '-desktop.webp';
  el.querySelector('b').textContent = label(id);
  el.querySelector('h3').textContent = item.title;
  el.querySelector('p').textContent = item.pitch;
  const fullscreen = el.querySelector('.fullscreen');
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.setAttribute('aria-label', 'Vollbild ' + label(id));
  fullscreen.onclick = async () => {
    const frame = document.createElement('iframe');
    frame.className = 'immersive';
    frame.title = item.title;
    frame.onfullscreenchange = () => {
      if (!document.fullscreenElement) {
        frame.remove();
        fullscreen.focus({ preventScroll: true });
      }
    };
    document.body.append(frame);
    loadDesign(frame, id);
    try {
      await frame.requestFullscreen();
      frame.focus();
    } catch {
      frame.remove();
      location.assign(link.href);
    }
  };
  const star = el.querySelector('.star');
  star.setAttribute('aria-label', 'Favorit ' + label(id));
  star.onclick = () => {
    const index = round.favorites.indexOf(id);
    if (index < 0) round.favorites.push(id);
    else round.favorites.splice(index, 1);
    if (favoritesOnly) {
      render();
      $('#favorites').focus();
    } else syncControls();
    save();
  };
  const pick = el.querySelector('.pick');
  pick.setAttribute('aria-label', 'Vergleichen ' + label(id));
  pick.onclick = () => {
    if (selected.has(id)) selected.delete(id);
    else {
      if (selected.size === 2) selected.delete(selected.values().next().value);
      selected.add(id);
    }
    syncControls();
  };
  return el;
}

function render() {
  gallery.replaceChildren();
  $('#all').setAttribute('aria-pressed', !favoritesOnly);
  $('#favorites').setAttribute('aria-pressed', favoritesOnly);
  $('#reveal').textContent = models ? 'Zum Blindvergleich' : 'Modelle aufdecken';
  $('#shuffle').hidden = Boolean(models);
  const ids = round.order.filter(id => !favoritesOnly || round.favorites.includes(id));
  status.textContent = ids.length ? '' : 'Noch keine Favoriten. Unter „Alle“ können Sie Entwürfe mit dem Stern markieren.';
  const groups = models ? Object.groupBy(ids, id => models[id]) : { '': ids };
  for (const [name, group] of Object.entries(groups)) {
    if (name) {
      const title = document.createElement('h2');
      title.textContent = name;
      gallery.append(title);
    }
    const grid = document.createElement('div');
    grid.className = 'grid';
    grid.append(...group.map(tile));
    gallery.append(grid);
  }
  syncControls();
}

function sizeFrames() {
  for (const box of pair.querySelectorAll('.viewport')) {
    const frame = box.querySelector('iframe');
    const width = mode === 'desktop' ? 1440 : mode === 'mobile' ? 390 : box.clientWidth;
    if (!box.clientWidth) continue;
    const height = mode === 'desktop' ? 900 : mode === 'mobile' ? 844 : box.clientHeight;
    if (!height || !box.clientHeight) continue;
    const scale = Math.min(1, box.clientWidth / width, box.clientHeight / height);
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    frame.style.transform = 'scale(' + scale + ') translate(-50%, -50%)';
  }
}

function showPair() {
  const ids = [...selected];
  const panels = ids.map((id, index) => {
    const pane = $('#pane').content.firstElementChild.cloneNode(true);
    const select = pane.querySelector('select');
    select.setAttribute('aria-label', 'Entwurf ' + (index + 1));
    for (const option of round.order) {
      const name = label(option) + ' · ' + entries.get(option).title;
      select.add(new Option(name, option, false, option === id));
    }
    select.onchange = () => {
      ids[index] = select.value;
      selected.clear();
      ids.forEach(id => selected.add(id));
      refresh();
    };
    return pane;
  });
  function refresh() {
    panels.forEach((pane, index) => {
      const id = ids[index];
      const frame = pane.querySelector('iframe');
      for (const option of pane.querySelector('select').options) option.disabled = option.value === ids[1-index];
      const link = pane.querySelector('a');
      link.href = '../neu/' + id + '/';
      frame.title = label(id) + ' · ' + entries.get(id).title;
      loadDesign(frame, id);
    });
  }
  $('#panes').replaceChildren(...panels);
  pair.showModal();
  syncControls();
  sizeFrames();
  refresh();
}

function init(items) {
  if (items.length !== 9 || !items.every(item => /^[a-f0-9]{12}$/.test(item.id))) throw new Error('Invalid catalog');
  for (const item of items) entries.set(item.id, item);
  if (entries.size !== items.length) throw new Error('Duplicate design');
  let saved;
  try {
    saved = { order: localStorage.getItem(orderKey)?.split(','), favorites: savedFavorites() };
  } catch {
    saved = null;
  }
  round = restore([...entries.keys()], saved);
  render();
  try {
    localStorage.setItem(orderKey, round.order.join(','));
  } catch {
    status.textContent = 'Dieser Browser speichert Ihre Auswahl nur bis zum Neuladen.';
  }
  $('#all').onclick = () => { favoritesOnly = false; render(); };
  $('#favorites').onclick = () => { favoritesOnly = true; render(); };
  $('#shuffle').onclick = () => {
    round.order = shuffle(round.order);
    render();
    save();
  };
  $('#clear').onclick = () => { selected.clear(); syncControls(); };
  $('#compare').onclick = showPair;
  $('#close').onclick = () => pair.close();
  pair.onclose = () => {
    $('#panes').replaceChildren();
    syncControls();
    $('#compare').focus({ preventScroll: true });
  };
  new ResizeObserver(sizeFrames).observe($('#panes'));
  for (const button of pair.querySelectorAll('[data-mode]')) {
    button.onclick = () => {
      mode = button.dataset.mode;
      for (const option of pair.querySelectorAll('[data-mode]')) {
        option.setAttribute('aria-pressed', option === button);
      }
      sizeFrames();
    };
  }
  $('#reveal').onclick = () => {
    if (!models) return confirm.showModal();
    models = null;
    render();
  };
  $('#cancel').onclick = () => confirm.close();
  const input = $('#key');
  input.onchange = () => {
    $('#accept').disabled = !input.files.length;
    $('#key-error').textContent = '';
  };
  confirm.onclose = () => {
    input.value = '';
    input.onchange();
  };
  $('#accept').onclick = async () => {
    $('#accept').disabled = true;
    try {
      const file = input.files[0];
      if (!file || file.size > 4096) throw new Error('Invalid file');
      const key = JSON.parse(await file.text());
      if (!round.order.every(id => typeof key[id] === 'string' && key[id].trim())) throw new Error('Invalid attribution');
      if (confirm.open) {
        models = key;
        favoritesOnly = false;
        render();
        confirm.close();
      }
    } catch {
      $('#key-error').textContent = 'Die Datei passt nicht zu diesen neun Entwürfen. Bitte wählen Sie die zugehörige key.json aus.';
    } finally {
      $('#accept').disabled = !input.files.length;
    }
  };
}

try {
  const response = await fetch('./entries.json');
  if (!response.ok) throw new Error('Catalog unavailable');
  init(await response.json());
} catch {
  status.textContent = 'Die Galerie konnte nicht geladen werden. Bitte laden Sie die Seite erneut.';
  for (const button of document.querySelectorAll('header button')) button.disabled = true;
}
