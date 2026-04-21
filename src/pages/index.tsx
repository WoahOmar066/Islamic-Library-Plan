import React, { useState, useEffect, useRef } from 'react';
import Head from '../components/Head';
import Header from '../components/Header';
import Footer from '../components/Footer';

const authorsIcon = 'https://utils.marifyt.com/api/assets?image=%2Ficons%2Fusers.png&color=fff';
const booksIcon = 'https://utils.marifyt.com/api/assets?image=%2Ficons%2Fbooks.png&color=fff';
const searchIcon = 'https://utils.marifyt.com/api/assets?image=%2Ficons%2Fsearch2.png&color=232323';

interface Work {
  title: string;
  size: number;
}

interface AuthorRaw {
  'full-name': string;
  'arabic-short-name': string;
  'arabic-full-name': string;
  'arabic-long-name': string;
  died: string;
  works: Work[];
}

interface AuthorsData {
  [key: string]: AuthorRaw;
}

interface Author {
  code: string;
  name: string;
  fullName: string;
  arabicShortName: string;
  arabicLongName: string;
  died: string;
  works: Work[];
}

interface VolumeWork {
  title: string;
  size: number;
}

const LIBRARY_NAME = 'PLACEHOLDER-NAME LIBRARY';
const EDITOR_NAME = 'PLACEHOLDER-NAME';

function cleanTitle(t: string): string {
  return t.replace(/\[.*?\]|\(.*?\)/g, '').trim();
}

const ARTICLE_PREFIXES = ['al', 'an', 'at'];

function formatCodeLabel(code: string): string {
  const parts = code.split('-');
  const result: string[] = [];
  let i = 0;
  while (i < parts.length) {
    if (ARTICLE_PREFIXES.includes(parts[i].toLowerCase()) && i + 1 < parts.length) {
      const prefix = parts[i].toLowerCase();
      result.push(prefix + '-' + parts[i + 1].charAt(0).toUpperCase() + parts[i + 1].slice(1));
      i += 2;
    } else {
      result.push(parts[i].charAt(0).toUpperCase() + parts[i].slice(1));
      i++;
    }
  }
  return result.join(' ').toUpperCase();
}

function volumeWorks(works: Work[]): VolumeWork[][] {
  const vols: VolumeWork[][] = [];
  let cur: VolumeWork[] = [];
  let size = 0;
  const target = 8;
  const partCounters: Map<string, number> = new Map();

  for (const work of works) {
    let remaining = work.size || 0;
    while (remaining > 0) {
      const space = target - size;
      if (remaining <= space) {
        const key = work.title;
        const partNum = partCounters.get(key);
        const label = partNum != null
          ? cleanTitle(work.title) + ' Part ' + partNum
          : cleanTitle(work.title);
        cur.push({ title: label, size: remaining });
        size += remaining;
        remaining = 0;
      } else {
        const key = work.title;
        const partNum = partCounters.get(key) ?? 1;
        cur.push({ title: cleanTitle(work.title) + ' Part ' + partNum, size: space });
        partCounters.set(key, partNum + 1);
        remaining -= space;
        vols.push(cur);
        cur = [];
        size = 0;
      }
      if (size >= target) { vols.push(cur); cur = []; size = 0; }
    }
  }
  if (cur.length) vols.push(cur);
  return vols;
}

function ArabicCardName({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.fontSize = '55px';
    let fs = 55;
    while (el.scrollWidth > el.clientWidth && fs > 18) {
      fs -= 1;
      el.style.fontSize = fs + 'px';
    }
  }, [name]);

  return (
    <div
      ref={ref}
      className="lib-author-arabic"
      style={{ whiteSpace: 'nowrap', overflow: 'hidden' }}
    >
      {name}
    </div>
  );
}

function CoverCard({ authorCode, arabicLongName, volIndex, totalVols, works }: {
  authorCode: string;
  arabicLongName: string;
  volIndex: number;
  totalVols: number;
  works: VolumeWork[];
}) {
  const codeLabel = formatCodeLabel(authorCode);
  return (
    <div className="cover-card">
      <div className="cover">
        <div className="cover-inner">
          <div className="cover-top">{LIBRARY_NAME}</div>
          {arabicLongName && (
            <div className="cover-arabic-long">{arabicLongName}</div>
          )}
          <div className="cover-author">{codeLabel}</div>
          {totalVols > 1 && <div className="cover-vol">{volIndex}</div>}
          <div className="cover-works">
            {works.slice(0, 4).map((w, i) => (
              <div key={i}>{w.title.toUpperCase()}</div>
            ))}
          </div>
          <div className="cover-bottom">
            <div className="small">Edited and Translated by</div>
            <div className="name">{EDITOR_NAME}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const Home: React.FC = () => {
  const [viewMode, setViewMode] = useState<'authors' | 'books'>('authors');
  const [data, setData] = useState<Author[]>([]);
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [inlineSearchQuery, setInlineSearchQuery] = useState('');
  const [isInlineSearchOpen, setIsInlineSearchOpen] = useState(false);
  const [error, setError] = useState(false);
  const inlineSearchRef = useRef<HTMLDivElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('lib-viewMode');
    if (saved === 'authors' || saved === 'books') setViewMode(saved as 'authors' | 'books');
  }, []);

  useEffect(() => {
    fetch('/authors.json')
      .then(r => r.json())
      .then((d: AuthorsData) => {
        const authors: Author[] = Object.entries(d).map(([key, val]) => ({
          code: key,
          name: key.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          fullName: val['full-name'] || key,
          arabicShortName: val['arabic-short-name'] || '',
          arabicLongName: val['arabic-long-name'] || val['arabic-full-name'] || '',
          died: val['died'] || '',
          works: val['works'] || [],
        }));
        setData(authors);
      })
      .catch(err => { console.error(err); setError(true); });
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inlineSearchRef.current && !inlineSearchRef.current.contains(e.target as Node)) {
        setIsInlineSearchOpen(false);
      }
    };
    if (isInlineSearchOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isInlineSearchOpen]);

  const handleSearchOpen = () => {
    setIsInlineSearchOpen(false);
    setInlineSearchQuery('');
  };

  const activeQuery = (inlineSearchQuery || searchQuery).toLowerCase();

  const filteredAuthors = data.filter(a =>
    !activeQuery ||
    a.name.toLowerCase().includes(activeQuery) ||
    a.fullName.toLowerCase().includes(activeQuery) ||
    a.arabicShortName.includes(activeQuery)
  );

  const allVolumes: { author: Author; volIndex: number; totalVols: number; works: VolumeWork[] }[] = [];
  data.forEach(author => {
    const vols = volumeWorks(author.works);
    vols.forEach((works, idx) => {
      allVolumes.push({ author, volIndex: idx + 1, totalVols: vols.length, works });
    });
  });

  const filteredVolumes = activeQuery
    ? allVolumes.filter(v =>
        v.author.name.toLowerCase().includes(activeQuery) ||
        v.works.some(w => w.title.toLowerCase().includes(activeQuery))
      )
    : allVolumes;

  const handleViewChange = (view: 'authors' | 'books') => {
    setViewMode(view);
    setSelectedAuthor(null);
    setInlineSearchQuery('');
    setIsInlineSearchOpen(false);
    localStorage.setItem('lib-viewMode', view);
  };

  const toggleInlineSearch = () => {
    const next = !isInlineSearchOpen;
    setIsInlineSearchOpen(next);
    if (!next) setInlineSearchQuery('');
    else setTimeout(() => inlineInputRef.current?.focus(), 100);
  };

  if (error) {
    return (
      <>
        <Head />
        <div className="page-wrapper">
          <Header onSearchOpen={handleSearchOpen} />
          <main className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="lib-error-card">
              <h2>Failed to Load authors.json</h2>
              <p>Please run this through a local server, not by opening the HTML directly.</p>
              <p><strong>Command:</strong> python -m http.server 8000</p>
              <p>Then open: http://localhost:8000</p>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  if (selectedAuthor) {
    const vols = volumeWorks(selectedAuthor.works);
    return (
      <>
        <Head />
        <div className="page-wrapper">
          <Header onSearchOpen={handleSearchOpen} />
          <main className="main-content">
            <div className="lib-container">
              <button className="lib-back-btn btn" onClick={() => setSelectedAuthor(null)}>
                ← Back to authors
              </button>
              <div className="lib-author-hero">
                <div className="lib-arabic-name-large">{selectedAuthor.arabicShortName}</div>
                <div className="lib-author-hero-info">
                  <h1 className="lib-author-hero-name">{selectedAuthor.name}</h1>
                  <p className="lib-author-hero-full">{selectedAuthor.fullName}</p>
                  {selectedAuthor.died && <p className="lib-author-hero-died">d. {selectedAuthor.died}</p>}
                </div>
              </div>
              <div className="cover-grid">
                {vols.map((works, idx) => (
                  <CoverCard
                    key={idx}
                    authorCode={selectedAuthor.code}
                    arabicLongName={selectedAuthor.arabicLongName}
                    volIndex={idx + 1}
                    totalVols={vols.length}
                    works={works}
                  />
                ))}
              </div>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  return (
    <>
      <Head />
      <div className="page-wrapper">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchOpen={handleSearchOpen}
        />
        <main className="main-content">
          <div className="lib-container">
            <div className="view-toggle-wrapper">
              <div className="view-toggle">
                <button
                  className={`toggle-btn ${viewMode === 'authors' ? 'active' : ''}`}
                  onClick={() => handleViewChange('authors')}
                >
                  <img src={authorsIcon} alt="Authors" className="toggle-icon" />
                  Authors
                </button>
                <button
                  className={`toggle-btn ${viewMode === 'books' ? 'active' : ''}`}
                  onClick={() => handleViewChange('books')}
                >
                  <img src={booksIcon} alt="Books" className="toggle-icon" />
                  Books
                </button>
              </div>

              <div className="inline-search-container" ref={inlineSearchRef}>
                <button
                  className={`inline-search-btn ${isInlineSearchOpen ? 'active' : ''}`}
                  onClick={toggleInlineSearch}
                >
                  <img src={searchIcon} alt="Search" />
                </button>
                <div className={`inline-search-input-wrapper ${isInlineSearchOpen ? 'open' : ''}`}>
                  <input
                    ref={inlineInputRef}
                    type="text"
                    className="inline-search-input"
                    placeholder={`Search ${viewMode}...`}
                    value={inlineSearchQuery}
                    onChange={e => setInlineSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {viewMode === 'authors' ? (
              <div className="lib-authors-grid">
                {filteredAuthors.map(author => (
                  <div
                    key={author.code}
                    className="lib-author-card btn"
                    onClick={() => setSelectedAuthor(author)}
                  >
                    <div className="lib-author-arabic">{author.arabicShortName}</div>
                    <div className="lib-author-card-divider" />
                    <div className="lib-author-card-info">
                      <div className="lib-author-name-line">
                        <h3 className="lib-author-card-name">{author.name}</h3>
                      </div>
                      <div className="lib-author-meta">
                        {author.died && <span className="lib-author-died">{author.died}</span>}
                        <span className="lib-author-works-count">{author.works.length} works</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="cover-grid">
                {filteredVolumes.map(({ author, volIndex, totalVols, works }, idx) => (
                  <CoverCard
                    key={idx}
                    authorCode={author.code}
                    arabicLongName={author.arabicLongName}
                    volIndex={volIndex}
                    totalVols={totalVols}
                    works={works}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Home;