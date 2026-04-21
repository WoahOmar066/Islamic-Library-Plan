import { Theme } from './types';

// key for lcl strge
const THEME_STORAGE_KEY = 'tech-platform-theme';

// get the curr theme
export const getCurrentTheme = (): Theme => {
  if (typeof window === 'undefined') return 'mid';
  
  try {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    return storedTheme ? JSON.parse(storedTheme).theme : 'mid';
  } catch (e) {
    return 'mid';
  }
};

// save theme to lcl strge
export const saveTheme = (theme: Theme): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify({ theme }));
  } catch (e) {
    console.error('Cud not save theme', e);
  }
};

// apply CSS filtr / invrsn
export const applyTheme = (theme: Theme): void => {
  if (typeof document === 'undefined') return;
  
  // 1. rmve prev stylsht if exists
  const existingStyle = document.getElementById('theme-style');
  if (existingStyle) {
    existingStyle.remove();
  }
  
  // 2. crt new stylsht
  const style = document.createElement('style');
  style.id = 'theme-style';
  
  // 3. gen CSS based on theme
  let css = '';
  
  if (theme === 'dark') {
    // no invrsn - dflt
    css = `
      html, body {
        filter: none !important;
      }
    `;
  } else if (theme === 'mid') {
    // tiny invrsn (0.08)
    css = `
      html {
        filter: invert(0.08) !important;
      }

      img, video, canvas {
        filter: invert(0) !important;
      }
    `;
  } else if (theme === 'light') {
    // full invrsn + reinvert imgs
    css = `
      html {
        filter: invert(1) hue-rotate(180deg) !important;
      }
        
      img, video, canvas, .theme-option, .theme-text {
        filter: invert(1) hue-rotate(180deg) !important;
      }
      
      .header-right .icon-btn img, .theme-option img, #close-search-icon, .close-search-icon, .settings-close-btn-img {
        filter: invert(0.11) !important;
      }

      .loading-icon {
        filter: invert(0.3) !important;}
    `;
  }
  
  // 4. add CSS to stylsht
  style.textContent = css;
  
  // 5. apply to doc
  document.head.appendChild(style);
  
  // 6. save to lcl strge
  saveTheme(theme);
};

// init theme
export const initTheme = (): void => {
  if (typeof window === 'undefined') return;
  
  // get & apply saved theme
  const theme = getCurrentTheme();
  applyTheme(theme);
};