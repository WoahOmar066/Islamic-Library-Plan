import React, { useState, useEffect } from 'react';
import NextHead from 'next/head';
import { useRouter } from 'next/router';
import { seoConfig, getTitle, getDescription, getFavicon } from '../lib/seo';

const Head: React.FC = () => {
  const router = useRouter();
  const currentPath = router.pathname;
  
  // stat 4 async data
  const [title, setTitle] = useState(seoConfig.defaultTitle);
  const [description, setDescription] = useState(seoConfig.defaultDescription);
  const [favicon, setFavicon] = useState(seoConfig.favicon);

  useEffect(() => {
    const loadProductData = async () => {
      try {
        const [prodTitle, prodDesc, prodFavicon] = await Promise.all([
          getTitle(currentPath),
          getDescription(currentPath),
          getFavicon()
        ]);
        
        setTitle(prodTitle);
        setDescription(prodDesc);
        setFavicon(prodFavicon);
      } catch (error) {
        console.error('Faild 2 load prdct data:', error);
        // keap dflts if err
      }
    };

    loadProductData();
  }, [currentPath]);

  return (
    <NextHead>
      {/* basik meta tags */}
      <title>Placeholder Name Library</title>
      
      {/* fonts */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    </NextHead>
  );
};

export default Head;