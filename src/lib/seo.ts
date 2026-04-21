import { getCurrentProduct, getProductName, getProductDescription, getProductIcon } from './product';

// basik seo config
export const seoConfig = {
  // site basics
  siteName: 'Technology Platform Template',
  siteUrl: 'https://template.marifyt.com',
  author: 'Marifyt',
  
  // dflt meta
  defaultTitle: 'Technology Platform | Advanced Web Solutions',
  defaultDescription: 'Advanced technology platform with modern UI and cutting-edge web development solutions.',
  defaultKeywords: 'technology, platform, web development, next.js, react, modern ui',
  
  // imags n icons
  favicon: '/favicon.ico',

  // theme
  themeColor: '#000000'
};

// pg specifik seo (ez 2 add mor)
export const pageSEO = {
  '/': {
    title: 'Home | Technology Platform',
    description: 'Welcome to our advanced technology platform template.',
  },
};

// helprs wit prdct data
export const getPageSEO = (path: string) => {
  return pageSEO[path as keyof typeof pageSEO] || {};
};

export const getTitle = async (path: string): Promise<string> => {
  try {
    const productName = await getProductName();
    const page = getPageSEO(path);
    
    if (path === '/') {
      return `${productName}`;
    }
    
    return page.title || `${productName}`;
  } catch {
    return seoConfig.defaultTitle;
  }
};

export const getDescription = async (path: string): Promise<string> => {
  try {
    if (path === '/') {
      const productDesc = await getProductDescription();
      return productDesc;
    }
    
    const page = getPageSEO(path);
    return page.description || seoConfig.defaultDescription;
  } catch {
    return seoConfig.defaultDescription;
  }
};

export const getFavicon = async (): Promise<string> => {
  try {
    const productIcon = await getProductIcon();
    return productIcon;
  } catch {
    return seoConfig.favicon;
  }
};