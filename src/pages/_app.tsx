import React, { useEffect, useState, useRef } from 'react';
import type { AppProps } from 'next/app';
import '../styles/globals.css';
import '../styles/styles.css';
import { initTheme } from '../lib/theme';
import { initUtils } from '../utils/utilsLoader';
import ConsentModal from '../components/ConsentModal';

// keys 4 storag
const ECO_DROPDOWN_STATE_KEY = 'eco-dropdown-state';
const CONSENT_KEY = 'user-consent';

const MyApp = ({ Component, pageProps }: AppProps) => {
  const [isLoaderLocked, setIsLoaderLocked] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lockRef = useRef(false);

  // handl lock state chng from lodr
  const handleLockChange = (isLocked: boolean) => {
    setIsLoaderLocked(isLocked);
    lockRef.current = isLocked;
  };

  // handl close from lodr
  const handleLoaderClose = () => {
    setIsLoaderLocked(false);
    lockRef.current = false;
    setShowLoader(false);
  };

  // handl consent accept
  const handleConsentAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'true');
    setShowConsentModal(false);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setMounted(true);
      
      // init utils n theme
      initUtils().then(() => {
        initTheme();
      }).catch((err) => {
        console.error('Utils init err:', err);
        initTheme(); // still init theme even if utils fail
      });
      
      // chck consent
      const hasConsent = localStorage.getItem(CONSENT_KEY);
      if (!hasConsent) {
        setShowConsentModal(true);
      }
      
      // ecosystm dropdown setup
      const setupEcosystemDropdown = () => {
        if (!window.EcosystemDropdown) return false;
        
        const originalToggle = window.EcosystemDropdown.toggleDropdown;
        const originalInit = window.EcosystemDropdown.init;
        const originalCreate = window.EcosystemDropdown.createDropdown;
        
        window.EcosystemDropdown.init = function() {
          try {
            originalInit.call(window.EcosystemDropdown);
            
            const savedState = sessionStorage.getItem(ECO_DROPDOWN_STATE_KEY);
            if (savedState === 'open') {
              setTimeout(() => {
                try {
                  window.EcosystemDropdown?.createDropdown();
                } catch (err) {
                  console.error('Eco drpdwn err:', err);
                }
              }, 500);
            }
            
            return true;
          } catch (err) {
            console.error('Eco init err:', err);
            return false;
          }
        };
        
        window.EcosystemDropdown.toggleDropdown = function(event) {
          try {
            const isOpen = !!document.querySelector('.ecosystem-dropdown');
            sessionStorage.setItem(ECO_DROPDOWN_STATE_KEY, isOpen ? 'closed' : 'open');
            originalToggle.call(window.EcosystemDropdown, event);
            return true;
          } catch (err) {
            console.error('Eco toggle err:', err);
            return false;
          }
        };
        
        return true;
      };
      
      if (window.EcosystemDropdown) {
        setupEcosystemDropdown();
        window.EcosystemDropdown.init();
      } else {
        const checkInterval = setInterval(() => {
          if (window.EcosystemDropdown) {
            if (setupEcosystemDropdown()) {
              window.EcosystemDropdown.init();
              clearInterval(checkInterval);
            }
          }
        }, 100);
        
        setTimeout(() => clearInterval(checkInterval), 5000);
      }
    }
  }, []);

  return (
    <>
      {mounted && (
        <ConsentModal 
          isOpen={showConsentModal}
          onAccept={handleConsentAccept}
        />
      )}
      
      {showLoader && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 9999,
            opacity: 1,
            transition: 'none',
            pointerEvents: 'auto'
          }}
        >
        </div>
      )}
      
      <Component {...pageProps} />
    </>
  );
};

declare global {
  interface Window {
    EcosystemDropdown?: {
      init: () => void;
      createDropdown: () => void;
      toggleDropdown: (event: MouseEvent) => void;
    };
  }
}

export default MyApp;