import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { Theme } from '../lib/types';
import { getCurrentTheme, applyTheme } from '../lib/theme';
import { getProductDescription, getProductPrivacyUrl, getProductTermsUrl, PRODUCT_NAME } from '../lib/product';
import { ICONS, API_ENDPOINTS } from '../utils/utilsLoader';
import Head from '../components/Head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Devs from '../components/Devs';

// typ def for da tabs
type SettingsTab = 'info' | 'personalization' | 'privacy' | 'terms' | 'credits' | 'company' | 'contact';

interface SettingsTabConfig {
  id: SettingsTab;
  label: string;
  icon: string;
}

const SettingsPage: React.FC = () => {
  const router = useRouter();
  
  // tabs list
  const tabs: SettingsTabConfig[] = [
    { id: 'info', label: 'Info', icon: ICONS.info },
    { id: 'personalization', label: 'Personalization', icon: ICONS.edit },
    { id: 'privacy', label: 'Privacy', icon: ICONS.hatGlasses },
    { id: 'terms', label: 'Terms', icon: ICONS.key },
    { id: 'credits', label: 'Credits', icon: ICONS.badge },
    { id: 'company', label: 'Company', icon: ICONS.suitcase },
    { id: 'contact', label: 'Contact', icon: ICONS.email },
  ];
  
  // state for curr tab
  const [activeTab, setActiveTab] = useState<SettingsTab>('info');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // state for settings data
  const [selectedTheme, setSelectedTheme] = useState<Theme>(getCurrentTheme());
  const [selectedTimezone, setSelectedTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [privacyUrl, setPrivacyUrl] = useState('https://products.marifyt.com/utils/privacy');
  const [termsUrl, setTermsUrl] = useState('https://products.marifyt.com/utils/terms');
  const [companyEmail, setCompanyEmail] = useState('contact@marifyt.com');
  const [isDevsModalOpen, setIsDevsModalOpen] = useState(false);
  
  // ref for dropdown
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const themeOptions: Theme[] = ['dark', 'mid', 'light'];
  
  // common timezones list
  const timezones = [
    'UTC',
    'America/New_York',
    'America/Los_Angeles', 
    'America/Chicago',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Australia/Sydney',
    'Pacific/Auckland'
  ];

  // handle URL query changes
  useEffect(() => {
    if (router.isReady) {
      const category = router.query.category as string;
      if (category && tabs.some(tab => tab.id === category)) {
        setActiveTab(category as SettingsTab);
      } else {
        setActiveTab('info');
      }
    }
  }, [router.isReady, router.query.category]);

  // load external data
  useEffect(() => {
    const loadData = async () => {
      try {
        // load privacy and terms urls
        const [privacy, terms] = await Promise.all([
          getProductPrivacyUrl(),
          getProductTermsUrl()
        ]);
        
        setPrivacyUrl(privacy);
        setTermsUrl(terms);
        
        // load company email
        const emailResponse = await fetch(API_ENDPOINTS.companyEmail);
        if (emailResponse.ok) {
          const email = await emailResponse.text();
          setCompanyEmail(email.trim());
        }
      } catch (error) {
        console.error('Failed to load settings data:', error);
      }
    };

    loadData();
  }, []);
  
  // check mobile width
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // close dropdown on outside click
  useEffect(() => {
    const handleDropdownClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleDropdownClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleDropdownClickOutside);
    };
  }, [dropdownOpen]);

  // handle theme change
  const handleThemeChange = (theme: Theme) => {
    setSelectedTheme(theme);
    applyTheme(theme);
  };

  // handle timezone change
  const handleTimezoneChange = (timezone: string) => {
    setSelectedTimezone(timezone);
    // Could save to localStorage if needed
    localStorage.setItem('user-timezone', timezone);
  };

  // handle tab change
  const handleTabChange = (tabId: SettingsTab) => {
    setActiveTab(tabId);
    router.push(`/settings?category=${tabId}`, undefined, { shallow: true });
    setDropdownOpen(false);
  };

  // handle credits click
  const handleCreditsClick = () => {
    setIsDevsModalOpen(true);
  };

  // handle devs modal close
  const handleDevsClose = () => {
    setIsDevsModalOpen(false);
  };

  // helper for content
  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return (
          <div className="settings-content-section">
            <h2>Info</h2>
            <div className="settings-message">
              <p>This is a very nice platform, it is very nice. We built this because we wanted something that is very nice.</p>
              <p>It&lsquo;s got some cool tools and utilities that hopefully make your life a bit easier. We tried to keep things simple instead of overcomplicated like most other platforms that are not very nice.</p>
              <p>Thanks for checking it out! Hope you find it useful and don&lsquo;t run into too many bugs.</p>
            </div>
          </div>
        );

      case 'personalization':
        return (
          <div className="settings-content-section">
            <h2>Personalization</h2>
            <p>Make things look and feel the way you want them to.</p>
            
            <div className="settings-group">
              <h3>Theme</h3>
              <div className="theme-options">
                {themeOptions.map((theme) => (
                  <div
                    key={theme}
                    className={`theme-option ${selectedTheme === theme ? 'active' : ''}`}
                    onClick={() => handleThemeChange(theme)}
                  >
                    <div className={`theme-preview ${theme}-theme`}></div>
                    <span className='theme-text' style={{ fontSize: '14px', fontWeight: '500', textTransform: 'capitalize' }}>
                      {theme}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="settings-group">
              <h3>Time Zone</h3>
              <select 
                className="settings-select"
                value={selectedTimezone}
                onChange={(e) => handleTimezoneChange(e.target.value)}
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="settings-content-section">
            <h2>Privacy Policy</h2>
            <p>The boring but important stuff about your data.</p>
            <div className="settings-message">
              <p>Look, we&lsquo;re not creepy about your data. We just collect what we need to make things work and that&lsquo;s about it.</p>
              <p>We&lsquo;re not selling your info to random companies or anything weird like that. Your stuff stays your stuff. But we are allowed, and will find loopholes in our policies!</p>
              <p>If you want all the legal details (it&lsquo;s pretty dry), check out {PRODUCT_NAME}&lsquo;s <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="settings-link">Privacy Policy</a>.</p>
            </div>
          </div>
        );

      case 'terms':
        return (
          <div className="settings-content-section">
            <h2>Terms of Service</h2>
            <p>The legal stuff you probably won&lsquo;t read.</p>
            <div className="settings-message">
              <p>These are basically the rules for using our platform. Don&lsquo;t do anything illegal or try to break our stuff.</p>
              <p>We might update these occasionally when lawyers tell us to. If we make big changes, we might let you know somehow.</p>
              <p>For the full legal document see {PRODUCT_NAME}&lsquo;s <a href={termsUrl} target="_blank" rel="noopener noreferrer" className="settings-link">Terms of Service</a>.</p>
            </div>
          </div>
        );

      case 'credits':
        return (
          <div className="settings-content-section">
            <h2>Credits</h2>
            <p>View credits and acknowledgments for this platform.</p>
            <div className="settings-message">
              <p>This platform was built by talented developers and designers who deserve recognition for their hard work.</p>
              <p>We also use various open-source tools and libraries that make our platform possible. We&lsquo;re grateful to the entire developer community.</p>
              <p style={{ marginTop: '24px' }}>
                <button 
                  onClick={handleCreditsClick}
                  style={{
                    backgroundColor: '#111111',
                    color: 'white',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    padding: '10px 16px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    transition: '0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#111111';
                  }}
                >
                  View Full Credits
                </button>
              </p>
            </div>
          </div>
        );

        case 'company':
        return (
          <div className="settings-content-section">
            <h2>Company</h2>
            <p>Learn more about our company and what we do.</p>
            <div className="settings-message">
              <p>Marifyt is a technology platforms company, and we are desperately looking for developers in frontend and backend development, as well as AI, cloud, software development, and management roles.</p>
              <p>You can learn more about our company Marifyt, at our website <a href="https://marifyt.com" className="settings-link">marifyt.com</a></p>
              <p>You can view our assets (e.g., images, scripts, etc) at <a href={"https://utils.marifyt.com"} className="settings-link">Utils</a>, where you can download and use them for free.</p>
              <p>You can see our full platforms catalog, policies, and terms at <a href="https://products.marifyt.com" className='settings-link'>Products</a></p>
              <p>To see our companies privacy policy: <a href="https://products.marifyt.com/marifyt/privacy" className="settings-link">Privacy Policy</a><br/>
              To see our companies terms of service: <a href="https://products.marifyt.com/marifyt/terms" className="settings-link">Terms of Service</a>
              </p>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="settings-content-section">
            <h2>Contact</h2>
            <p>Get in touch with us for support, questions, or feedback.</p>
            <div className="settings-message">
              <p>We&lsquo;d love to hear from you! Whether you have questions, feedback, or need support, our team is here to help.</p>
              <p>For the fastest response, please email us directly. We typically respond within 24-48 hours during business days.</p>
              <p><strong>Email:</strong> <a href={`mailto:${companyEmail}`} className="settings-link">{companyEmail}</a></p>
              <p>You can also reach out to us through our main company website for more information about our other products and services.</p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };
  
  return (
    <>
      <Head />
      <div className="page-wrapper">
        <Header />
        <main className="main-content">
          <div className="settings-page-container">
            {isMobile ? (
              // Mobile layout with header and dropdown
              <div className="settings-page-mobile">
                <div className="settings-mobile-header">
                  <h1 className="font-bricolage-grotesque">Settings</h1>
                  <div className="settings-mobile-dropdown" ref={dropdownRef}>
                    <button 
                      className="settings-dropdown-trigger"
                      onClick={() => setDropdownOpen(!dropdownOpen)}
                    >
                      <div className="dropdown-trigger-content">
                        <img 
                          src={tabs.find(tab => tab.id === activeTab)?.icon}
                          alt=""
                          className="dropdown-trigger-icon"
                        />
                        <span>{tabs.find(tab => tab.id === activeTab)?.label}</span>
                      </div>
                      <img 
                        src={ICONS.caret}
                        alt="Dropdown"
                        className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`}
                      />
                    </button>
                    
                    {dropdownOpen && (
                      <div className="dropdown-menu">
                        {tabs.map(tab => (
                          <button
                            key={tab.id}
                            className={`dropdown-item ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => handleTabChange(tab.id)}
                          >
                            <div className="dropdown-item-content">
                              <img 
                                src={tab.icon}
                                alt=""
                                className="settings-nav-icon"
                              />
                              <span>{tab.label}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="settings-mobile-content">
                  {renderContent()}
                </div>
              </div>
            ) : (
              // Desktop layout with sidebar
              <div className="settings-page-desktop">
                <div className="settings-sidebar">
                  <div className="settings-sidebar-header">
                    <h1 className='font-bricolage-grotesque'>Settings</h1>
                  </div>
                  <div className='divider-sidebar-nav'></div>
                  <nav className="settings-nav">
                    {tabs.map(tab => (
                      <button
                        key={tab.id}
                        className={`settings-nav-item ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => handleTabChange(tab.id)}
                      >
                        <img 
                          src={tab.icon}
                          alt=""
                          className="settings-nav-icon"
                        />
                        <span className="settings-nav-label">{tab.label}</span>
                      </button>
                    ))}
                  </nav>
                </div>
                
                <div className="settings-content">
                  {renderContent()}
                </div>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
      
      <Devs 
        isOpen={isDevsModalOpen} 
        onClose={handleDevsClose} 
      />
    </>
  );
};

export default SettingsPage;