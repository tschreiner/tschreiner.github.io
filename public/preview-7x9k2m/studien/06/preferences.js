// Synchronous by design. Choose the palette before loading the stylesheet.
const preferences = (() => {
  const page = document.documentElement;
  const prefix = 'teddschreiner:' + location.pathname.replace(/[^/]*$/, '');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const current = new URL(location.href);
  const query = current.searchParams;
  let failed = false;

  function storage(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(prefix + key);
      if (value === null) localStorage.removeItem(prefix + key);
      else localStorage.setItem(prefix + key, value);
    } catch {
      failed = true;
    }
  }

  let choice = storage('consent');
  if (choice !== 'yes' && choice !== 'no') choice = null;
  const stored = choice === 'yes' ? storage('preferences') : null;
  const [language, theme] = (stored || '').split('/');
  const lang = query.get('lang') || language;
  const mode = query.get('mode') || theme;
  if (query.has('lang') || query.has('mode')) {
    // A one-time view override should not supersede a later consent decision on reload.
    query.delete('lang');
    query.delete('mode');
    history.replaceState(history.state, '', current);
  }
  let explicit = ['light', 'dark'].includes(mode);
  page.lang = lang === 'en' ? 'en' : 'de';
  page.dataset.theme = explicit ? mode : system.matches ? 'dark' : 'light';

  function save() {
    if (choice === 'yes') storage('preferences', page.lang + '/' + (explicit ? page.dataset.theme : ''));
  }

  return {
    get choice() { return choice; },
    get failed() { return failed; },
    get explicit() { return explicit; },
    system,
    save,
    selectMode() { explicit = true; save(); },
    consent(allow) {
      choice = allow ? 'yes' : 'no';
      if (!allow) storage('preferences', null);
      storage('consent', choice);
      save();
    }
  };
})();
