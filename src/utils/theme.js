const KEY = 'color-scheme';
const DARK_MQ = '(prefers-color-scheme: dark)';

export const systemScheme = () => {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia(DARK_MQ).matches ? 'dark' : 'light';
};

export const storedScheme = () => {
  if (typeof window === 'undefined') return null;
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
};

export const applySchemeMeta = (content) => {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta && meta.content !== content) meta.content = content;
};

export const isDarkScheme = () => {
  if (typeof document === 'undefined') return true;
  const content = document.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
  if (content === 'dark') return true;
  if (content === 'light') return false;
  return window.matchMedia(DARK_MQ).matches;
};

export const toggleScheme = () => {
  const target = isDarkScheme() ? 'light' : 'dark';
  if (target !== systemScheme()) {
    try { localStorage.setItem(KEY, target); } catch { /* still apply for this session */ }
    applySchemeMeta(target);
  } else {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    applySchemeMeta('light dark');
  }
  return target;
};

export const subscribeTheme = (onChange) => {
  const mq = window.matchMedia(DARK_MQ);
  const meta = document.querySelector('meta[name="color-scheme"]');
  const metaObserver = meta ? new MutationObserver(onChange) : null;
  metaObserver?.observe(meta, { attributes: true, attributeFilter: ['content'] });
  mq.addEventListener('change', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    metaObserver?.disconnect();
    mq.removeEventListener('change', onChange);
    window.removeEventListener('storage', onChange);
  };
};
