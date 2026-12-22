export type Theme = 'light' | 'dark';

export const THEME_KEY = 'ael-kit.theme';

/** Inline this in `<head>` so the first paint already has its theme. */
export const themeScript = `(()=>{let t=null;try{t=localStorage.getItem('${THEME_KEY}')}catch{}document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`;
