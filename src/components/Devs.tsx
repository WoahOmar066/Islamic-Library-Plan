import React, { useState, useEffect } from 'react';
import { ICONS, API_ENDPOINTS } from '../utils/utilsLoader';

interface DevsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// typ dfs for da json data
interface LinkItem {
  name: string;
  url: string;
  icon: string;
}

interface CreditsData {
  mainCompanyGroup: LinkItem[];
  tools: LinkItem[];
}

const Devs: React.FC<DevsModalProps> = ({ isOpen, onClose }) => {
  const [emailAddress, setEmailAddress] = useState<string>('m.omar.a.siddiqui@gmail.com'); // fallbk eml
  const [creditsData, setCreditsData] = useState<CreditsData | null>(null);
  
  // fetch eml from url
  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.email);
        if (response.ok) {
          const email = await response.text();
          setEmailAddress(email.trim()); // rm whtspce
        }
      } catch (error) {
        console.log('eml fetch fail, use fallbk'); // keep fallbk eml
      }
    };

    fetchEmail();
  }, []);

  // fetch credts data
  useEffect(() => {
    const fetchCreditsData = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.creditModalLinks);
        if (response.ok) {
          const data: CreditsData = await response.json();
          setCreditsData(data);
        } else {
          throw new Error('credts fetch fail');
        }
      } catch (error) {
        console.log('credts data fetch fail, no fallbk');
        setCreditsData(null);
      }
    };

    fetchCreditsData();
  }, []);

  if (!isOpen) return null;

  // dev team data - stil hardcodd 4 now
  const developers = [
    {
      name: 'M. Omar',
      role: 'Chief Executive Officer',
      contact: emailAddress,
      url: 'https://ceo.marifyt.com/'
    }
  ];

  return (
    <div className="devs-modal-backdrop" onClick={onClose}>
      <div className="devs-modal" onClick={(e) => e.stopPropagation()}>
        <div className="devs-header">
          <h1>Credits</h1>
          <button 
            className="devs-close-btn" 
            onClick={onClose}
            aria-label="Close modal"
          >
            <img 
              src={ICONS.close} 
              alt="Close" 
            />
          </button>
        </div>
        
        <div className="devs-content">
          <div className="devs-quick-links">
            {/* main cmpny grp */}
            {creditsData?.mainCompanyGroup && (
              <div className="main-company-group">
                {creditsData.mainCompanyGroup.map((link, index) => (
                  <a 
                    key={index}
                    href={link.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="quick-link"
                  >
                    <img src={link.icon} alt={link.name} />
                    <span>{link.name}</span>
                  </a>
                ))}
              </div>
            )}
            
            {/* tools lnks */}
            {creditsData?.tools?.map((tool, index) => (
              <a 
                key={index}
                href={tool.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="quick-link"
              >
                <img src={tool.icon} alt={tool.name} />
                <span>{tool.name}</span>
              </a>
            ))}
          </div>

          <div className="devs-grid">
            {developers.map((dev, index) => (
              <div key={index} className="dev-card">
                <div className="dev-info">
                  <h3 className="dev-name">{dev.name}</h3>
                  <p className="dev-role">{dev.role}</p>
                  <div className="dev-contact">
                    <span className="contact-label">Contact:</span>
                    <a 
                      href={`mailto:${dev.contact}`}
                      className="contact-email"
                    >
                      {dev.contact}
                    </a>
                  </div>
                  <a 
                    href={dev.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dev-url"
                  >
                    View Portfolio →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Devs;