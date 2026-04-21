import utilsImports from './UtilsImports.json';

interface UtilsImports {
  preloadScripts: string[];
  stylesheets: string[];
  icons: Record<string, string>;
  logos: Record<string, string>;
  apiEndpoints: Record<string, string>;
}

// typ assertion
const imports = utilsImports as UtilsImports;

// cache 4 loaded resources
const loadedResources = new Set<string>();

// load all stylshts
export const loadStylesheets = (): void => {
  if (typeof document === 'undefined') return;
  
  imports.stylesheets.forEach((href) => {
    if (loadedResources.has(href)) return;
    
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
    loadedResources.add(href);
  });
};

// load all scripts
export const loadScripts = (): Promise<void[]> => {
  if (typeof document === 'undefined') return Promise.resolve([]);
  
  const scriptPromises = imports.preloadScripts.map((src) => {
    if (loadedResources.has(src)) return Promise.resolve();
    
    return new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = () => {
        loadedResources.add(src);
        resolve();
      };
      script.onerror = () => reject(new Error(`Faild 2 load script: ${src}`));
      document.head.appendChild(script);
    });
  });
  
  return Promise.all(scriptPromises);
};

// preload all imgs
export const preloadImages = (): void => {
  if (typeof window === 'undefined') return;
  
  const allImages = [
    ...Object.values(imports.icons),
    ...Object.values(imports.logos)
  ];
  
  allImages.forEach((src) => {
    if (loadedResources.has(src)) return;
    
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    document.head.appendChild(link);
    loadedResources.add(src);
  });
};

// init all resources
export const initUtils = async (): Promise<void> => {
  loadStylesheets();
  preloadImages();
  await loadScripts();
};

// export getrs 4 ez access
export const getIcon = (name: keyof typeof imports.icons): string => {
  return imports.icons[name] || '';
};

export const getLogo = (name: keyof typeof imports.logos): string => {
  return imports.logos[name] || '';
};

export const getApiEndpoint = (name: keyof typeof imports.apiEndpoints): string => {
  return imports.apiEndpoints[name] || '';
};

// export all icons n logos as constnt objcts
export const ICONS = imports.icons;
export const LOGOS = imports.logos;
export const API_ENDPOINTS = imports.apiEndpoints;