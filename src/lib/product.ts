import { API_ENDPOINTS } from '../utils/utilsLoader';

// CHANGE THIS NAME TO SWITCH PRODUCTS
export const PRODUCT_NAME = 'Foster'; // Use actual product name like 'Labs', 'Join', 'Fx.js', etc.

export interface Product {
  name: string;
  subtitle: string;
  description: string;
  url: string;
  logo: string;
  icon: string;
  category: string;
}

// cache 4 prfmnc
let cachedProducts: Product[] | null = null;
let cachedCurrentProduct: Product | null = null;

// fetch all prdcts from api
export const fetchProducts = async (): Promise<Product[]> => {
  if (cachedProducts) return cachedProducts;
  
  try {
    const response = await fetch(API_ENDPOINTS.products);
    const data = await response.json();
    
    // flatn all prdcts into singl array
    const products: Product[] = [];
    Object.entries(data.categories).forEach(([categoryName, categoryData]: [string, any]) => {
      categoryData.products.forEach((product: any) => {
        products.push({
          ...product,
          category: categoryName
        });
      });
    });
    
    cachedProducts = products;
    return products;
  } catch (error) {
    console.error('Faild 2 fetch prdcts:', error);
    // fallbk data if api fails
    return [{
      name: 'Template',
      subtitle: 'Template Platform',
      description: 'Template description',
      url: 'https://template.marifyt.com',
      logo: 'https://utils.marifyt.com/icons/temporary.png',
      icon: 'https://utils.marifyt.com/icons/temporary.png',
      category: 'Template'
    }];
  }
};

// get curr prdct by name
export const getCurrentProduct = async (): Promise<Product> => {
  if (cachedCurrentProduct) return cachedCurrentProduct;
  
  const products = await fetchProducts();
  const product = products.find(p => p.name === PRODUCT_NAME) || products[0]; // fallbk 2 first
  
  cachedCurrentProduct = product;
  return product;
};

// helprs 4 ez access
export const getProductName = async (): Promise<string> => {
  const product = await getCurrentProduct();
  return product.name;
};

export const getProductLogo = async (): Promise<string> => {
  const product = await getCurrentProduct();
  return product.logo;
};

export const getProductIcon = async (): Promise<string> => {
  const product = await getCurrentProduct();
  return product.icon;
};

export const getProductUrl = async (): Promise<string> => {
  const product = await getCurrentProduct();
  return product.url;
};

export const getProductDescription = async (): Promise<string> => {
  const product = await getCurrentProduct();
  return product.description;
};

// get prdct-specifik privacy url
export const getProductPrivacyUrl = async (): Promise<string> => {
  const product = await getCurrentProduct();
  // convrrt nam 2 url-frndly format
  const productSlug = product.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `https://products.marifyt.com/${productSlug}/privacy`;
};

// get prdct-specifik terms url
export const getProductTermsUrl = async (): Promise<string> => {
  const product = await getCurrentProduct();
  // convrrt nam 2 url-frndly format  
  const productSlug = product.name.toLowerCase().replace(/[^a-z0-9]/g, '');
  return `https://products.marifyt.com/${productSlug}/terms`;
};

// clr cache if needed
export const clearProductCache = (): void => {
  cachedProducts = null;
  cachedCurrentProduct = null;
};