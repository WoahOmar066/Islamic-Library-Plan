import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Theme } from '../lib/types';
import { getCurrentTheme, applyTheme, initTheme } from '../lib/theme';
import { ICONS } from '../utils/utilsLoader';
import CustomSkeleton from './Skeleton';

const LIBRARY_NAME = 'PLACEHOLDER-NAME LIBRARY';

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onSearchOpen?: () => void;
}

const Header: React.FC<HeaderProps> = ({ searchQuery = '', onSearchChange, onSearchOpen }) => {
  const router = useRouter();
  const [selectedTheme, setSelectedTheme] = useState<Theme>(getCurrentTheme());
  const themeOptions: Theme[] = ['dark', 'mid', 'light'];
  const [indicatorStyle, setIndicatorStyle] = useState({});
  const themeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showBorder, setShowBorder] = useState(false);
  const [iconsLoading, setIconsLoading] = useState(true);
  const [themeIconsLoading, setThemeIconsLoading] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const ticking = useRef(false);
  const [mounted, setMounted] = useState(false);

  const isHomePage = router.pathname === '/';

  const updateHeader = () => {
    const currentScrollY = window.scrollY;
    setShowBorder(currentScrollY > 10);
    if (Math.abs(currentScrollY - lastScrollY.current) < 20) { ticking.current = false; return; }
    if (currentScrollY > lastScrollY.current && currentScrollY > 80) setIsHeaderVisible(false);
    else setIsHeaderVisible(true);
    lastScrollY.current = currentScrollY;
    ticking.current = false;
  };

  const onScroll = () => {
    if (!ticking.current) { requestAnimationFrame(updateHeader); ticking.current = true; }
  };

  useEffect(() => {
    initTheme();
    setMounted(true);
    setTimeout(() => { setIconsLoading(false); setThemeIconsLoading(false); }, 800);
    window.addEventListener('scroll', onScroll, { passive: true });
    lastScrollY.current = window.scrollY;
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const selectedIndex = themeOptions.indexOf(selectedTheme);
    if (selectedIndex !== -1 && themeRefs.current[selectedIndex]) {
      const button = themeRefs.current[selectedIndex]!;
      setIndicatorStyle({
        width: `${button.offsetWidth}px`,
        height: `${button.offsetHeight}px`,
        transform: `translateX(${button.offsetLeft - themeRefs.current[0]!.offsetLeft}px)`,
      });
    }
  }, [selectedTheme]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  }, [searchOpen]);

  const handleSearchClick = () => {
    if (!isHomePage) {
      router.push('/?openSearch=1');
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setSearchOpen(true);
      onSearchOpen?.();
    }, isHomePage && window.scrollY > 10 ? 350 : 0);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onSearchChange) onSearchChange(e.target.value);
  };

  const handleSearchClose = () => {
    setSearchOpen(false);
    if (onSearchChange) onSearchChange('');
  };

  useEffect(() => {
    if (router.query.openSearch === '1' && isHomePage) {
      router.replace('/', undefined, { shallow: true });
      setTimeout(() => {
        setSearchOpen(true);
        onSearchOpen?.();
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }, 100);
    }
  }, [router.query.openSearch, isHomePage]);

  return (
    <>
      <header
        className={`header ${isHeaderVisible ? '' : 'header-hidden'} ${showBorder ? 'header-with-border' : ''}`}
        style={{ transform: isHeaderVisible ? 'translateY(0)' : 'translateY(-100%)', transition: 'transform 0.3s ease' }}
      >
        <div className="header-container">
          <a href="/" className="lib-header-title">
            {LIBRARY_NAME}
          </a>

          <div className="header-right">
            <button
              className={`icon-btn ${searchOpen ? 'active' : ''} tooltip-bottom`}
              onClick={handleSearchClick}
              data-tooltip-text="Search"
            >
              {iconsLoading ? (
                <CustomSkeleton height={24} width={24} borderRadius={4} />
              ) : (
                <img src={ICONS.search} alt="Search" />
              )}
            </button>

            <div className="theme-selector">
              <div className="moving-indicator" style={indicatorStyle} />
              {themeOptions.map((theme, index) => (
                <button
                  key={theme}
                  ref={el => { themeRefs.current[index] = el; }}
                  className="theme-option tooltip-bottom"
                  data-tooltip-text={theme.charAt(0).toUpperCase() + theme.slice(1)}
                  onClick={() => { setSelectedTheme(theme); applyTheme(theme); }}
                  style={{ width: '26px', height: '26px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {themeIconsLoading ? (
                    <CustomSkeleton height={20} width={20} borderRadius={4} />
                  ) : (
                    <img src={ICONS[theme as keyof typeof ICONS]} alt={`${theme} Theme`} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className={`search-container ${searchOpen ? 'open' : ''}`}>
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search authors or works..."
            value={searchQuery}
            onChange={handleSearchChange}
            ref={searchInputRef}
          />
          <button className="search-close-btn" onClick={handleSearchClose}>
            {iconsLoading ? (
              <CustomSkeleton height={25} width={25} borderRadius={4} />
            ) : (
              <img className="close-search-icon" src={ICONS.close} alt="Close" />
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default Header;