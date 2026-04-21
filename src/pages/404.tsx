import React, { useEffect, useState } from 'react';
import Head from '../components/Head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useRouter } from 'next/router';

const Custom404: React.FC = () => {
  const router = useRouter();
  const [glitchText, setGlitchText] = useState('404');
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  
  // glitch efct for 404
  useEffect(() => {
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const originalText = '404';
    let intervalId: NodeJS.Timeout;
    
    const glitch = () => {
      // rndm glitch or not
      if (Math.random() > 0.9) {
        let glitched = '';
        for (let i = 0; i < originalText.length; i++) {
          if (Math.random() > 0.5) {
            glitched += glitchChars[Math.floor(Math.random() * glitchChars.length)];
          } else {
            glitched += originalText[i];
          }
        }
        setGlitchText(glitched);
        
        // reset aftr short time
        setTimeout(() => setGlitchText(originalText), 100);
      }
    };
    
    intervalId = setInterval(glitch, 2000);
    
    return () => clearInterval(intervalId);
  }, []);
  
  // track mouse for parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 60;
      const y = (e.clientY / window.innerHeight - 0.5) * 60;
      setMousePosition({ x, y });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  
  const handleGoHome = () => {
    router.push('/');
  };
  
  return (
    <>
      <Head />
      <div className="page-wrapper">
        <Header />
        <main className="error-container">
          <div className="error-content">
            {/* bg grid pattern */}
            <div className="grid-pattern" />
            
            {/* main 404 display */}
            <div className="error-main">
              <div 
                className="error-404"
                style={{
                  transform: `translate(${mousePosition.x}px, ${mousePosition.y}px)`,
                }}
              >
                <span className="glitch-text" data-text={glitchText}>
                  {glitchText}
                </span>
              </div>
              
              <div className="error-info">
                <h1 className="error-title">Page Not Found</h1>
                <p className="error-description">
                  The page you&apos;re looking for has drifted into the void, Akhi. <br className='breakline'/>
                  It might have been moved, deleted, or perhaps it never existed.
                </p>
                
                <div className="error-actions">
                  <button 
                    className="primary-btn"
                    onClick={handleGoHome}
                  >
                    Return Home
                  </button>
                  
                  <button 
                    className="secondary-btn"
                    onClick={() => router.back()}
                  >
                    Go Back
                  </button>
                </div>
                
                {/* fun stats */}
                <div className="error-stats">
                  <div className="stat-item">
                    <span className="stat-value">404</span>
                    <span className="stat-label">Error Code</span>
                  </div>
                  <div className="stat-divider" />
                  <div className="stat-item">
                    <span className="stat-value">{new Date().getFullYear()}</span>
                    <span className="stat-label">Current Year</span>
                  </div>
                  <div className="stat-divider" />
                  <div className="stat-item">
                    <span className="stat-value">∞</span>
                    <span className="stat-label">Possibilities</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* floating elements */}
            <div className="floating-elements">
              <div className="float-element float-1" />
              <div className="float-element float-2" />
              <div className="float-element float-3" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
      
      <style jsx>{`
        .error-container {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(90vh);
          position: relative;
          overflow: hidden;
        }
        
        .error-content {
          position: relative;
          width: 100%;
          max-width: 800px;
          padding: 40px 20px;
          text-align: center;
        }
        
        .error-main {
          position: relative;
          z-index: 1;
        }
        
        .error-404 {
          font-size: clamp(120px, 20vw, 200px);
          font-weight: 800;
          line-height: 1;
          margin-bottom: 40px;
          transition: transform 0.3s ease;
          will-change: transform;
        }
        
        .glitch-text {
          position: relative;
          color: white;
          display: inline-block;
        }
        
        .glitch-text::before,
        .glitch-text::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
        }
        
        .glitch-text::before {
          color: #ff0080;
          animation: glitch-1 0.5s infinite;
          clip-path: polygon(0 0, 100% 0, 100% 45%, 0 45%);
          transform: translate(-2px, -2px);
        }
        
        .glitch-text::after {
          color: #00ff88;
          animation: glitch-2 0.5s infinite;
          clip-path: polygon(0 55%, 100% 55%, 100% 100%, 0 100%);
          transform: translate(2px, 2px);
        }
        
        @keyframes glitch-1 {
          0%, 80% { opacity: 0; }
          81%, 82% { opacity: 0.8; }
          83%, 100% { opacity: 0; }
        }
        
        @keyframes glitch-2 {
          0%, 80% { opacity: 0; }
          81%, 82% { opacity: 0.8; }
          83%, 100% { opacity: 0; }
        }
        
        .error-info {
          max-width: 500px;
          margin: 0 auto;
        }
        
        .error-title {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 16px;
          color: white;
        }
        
        .error-description {
          font-size: 16px;
          color: #97979f;
          line-height: 1.6;
          margin-bottom: 32px;
        }
        
        .error-actions {
          display: flex;
          gap: 16px;
          justify-content: center;
          margin-bottom: 48px;
          flex-wrap: wrap;
        }
        
        .primary-btn {
          padding: 12px 24px;
          background-color: white;
          color: black;
          border: none;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: 0.3s ease;
        }
        
        .primary-btn:hover {
          background-color: #e0e0e0;
          transform: translateY(-2px);
        }
        
        .secondary-btn {
          padding: 12px 24px;
          background-color: transparent;
          color: white;
          border: 1px solid #27272a;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: 0.3s ease;
        }
        
        .secondary-btn:hover {
          background-color: rgba(255, 255, 255, 0.05);
          border-color: #3e3e42;
        }
        
        .error-stats {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          padding: 24px;
          background-color: rgba(17, 17, 17, 0.5);
          border: 1px solid #27272a;
          border-radius: 16px;
          backdrop-filter: blur(10px);
        }
        
        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
        
        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: white;
        }
        
        .stat-label {
          font-size: 12px;
          color: #97979f;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .stat-divider {
          width: 1px;
          height: 40px;
          background-color: #27272a;
        }
        
        .floating-elements {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          pointer-events: none;
          overflow: hidden;
        }
        
        .float-element {
          position: absolute;
          border: 1px solid #27272a;
          border-radius: 50%;
          opacity: 0.1;
        }
        
        .float-1 {
          width: 200px;
          height: 200px;
          top: 10%;
          left: 10%;
          animation: float-1 20s infinite ease-in-out;
        }
        
        .float-2 {
          width: 150px;
          height: 150px;
          top: 60%;
          right: 10%;
          animation: float-2 25s infinite ease-in-out;
        }
        
        .float-3 {
          width: 100px;
          height: 100px;
          bottom: 10%;
          left: 50%;
          animation: float-3 15s infinite ease-in-out;
        }
        
        @keyframes float-1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(50px, -50px) rotate(120deg); }
          66% { transform: translate(-50px, 50px) rotate(240deg); }
        }
        
        @keyframes float-2 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-100px, 100px) rotate(180deg); }
        }
        
        @keyframes float-3 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          25% { transform: translate(50px, -50px) rotate(90deg); }
          50% { transform: translate(0, -100px) rotate(180deg); }
          75% { transform: translate(-50px, -50px) rotate(270deg); }
        }
        
        @media (max-width: 768px) {
          .error-404 {
            font-size: 100px;
          }
          
          .error-title {
            font-size: 24px;
          }
          
          .error-stats {
            gap: 26px;
            padding: 15px;
          }
          
          .stat-divider {
            width: 1px;
            height: 60px;
          }
        
          .breakline {
            display: none;}
        }
      `}</style>
    </>
  );
};

export default Custom404;