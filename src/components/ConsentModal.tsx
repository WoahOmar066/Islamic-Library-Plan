import React, { useState, useEffect, useRef } from 'react';
import { getProductPrivacyUrl, getProductTermsUrl } from '../lib/product';

interface ConsentModalProps {
  isOpen: boolean;
  onAccept: () => void;
}

const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onAccept }) => {
  // stat 4 dynamik urls
  const [privacyUrl, setPrivacyUrl] = useState('https://products.marifyt.com/marifyt/privacy');
  const [termsUrl, setTermsUrl] = useState('https://products.marifyt.com/marifyt/terms');
  
  // ref 4 modal
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // load prdct urls
    const loadUrls = async () => {
      try {
        const [privacy, terms] = await Promise.all([
          getProductPrivacyUrl(),
          getProductTermsUrl()
        ]);
        
        setPrivacyUrl(privacy);
        setTermsUrl(terms);
      } catch (error) {
        console.error('Faild 2 load urls:', error);
        // keap dflts if err
      }
    };

    loadUrls();
  }, []);

  // prevnt scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // no render if closed
  if (!isOpen) return null;

  return (
    <div className="consent-modal-backdrop">
      <div className="consent-modal" ref={modalRef}>
        <div className="consent-modal-content">
          <div className="consent-header">
            <h2 className="consent-title">Terms & Privacy</h2>
          </div>
          
          <div className="consent-body">
            <p className="consent-text">
              By using this site, you agree to our{' '}
              <a 
                href={termsUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="consent-link"
              >
                Terms of Service
              </a>{' '}
              and{' '}
              <a 
                href={privacyUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="consent-link"
              >
                Privacy Policy
              </a>
              . We use cookies to save things like themes.
            </p>
          </div>
          
          <div className="consent-footer">
            <button 
              className="consent-accept-btn"
              onClick={onAccept}
            >
              Accept & Continue
            </button>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .consent-modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(2px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 10000;
        }
        
        .consent-modal {
          background-color: black;
          border: 1px solid #27272a;
          border-radius: 16px;
          width: 420px;
          max-width: 90vw;
          animation: slideIn 0.3s ease-out;
        }
        
        .consent-modal-content {
          padding: 24px;
        }
        
        .consent-header {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .consent-title {
          margin: 0;
          font-size: 20px;
          font-weight: 600;
          color: white;
        }
        
        .consent-body {
          margin-bottom: 24px;
        }
        
        .consent-text {
          font-size: 14px;
          line-height: 1.5;
          color: #97979f;
          margin: 0;
          text-align: center;
        }
        
        .consent-link {
          color: #6b8afd;
          text-decoration: none;
          font-weight: 500;
          transition: 0.3s ease;
        }
        
        .consent-link:hover {
          color: #8ba4ff;
          text-decoration: underline;
        }
        
        .consent-footer {
          text-align: center;
        }
        
        .consent-accept-btn {
          background-color: white;
          color: black;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: 0.3s ease;
        }
        
        .consent-accept-btn:hover {
          background-color: #e0e0e0;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .consent-modal {
            width: 90vw;
            margin: 20px;
          }
          
          .consent-modal-content {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default ConsentModal;