import { useState, useEffect } from 'react';
import { X, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setIsVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookie-consent', 'declined');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="cookie-banner-overlay">
      <div className="cookie-banner glass-card animate-reveal-up">
        <div className="cookie-content">
          <div className="cookie-icon">
            <ShieldCheck size={24} />
          </div>
          <div className="cookie-text">
            <h3>We value your privacy</h3>
            <p>
              We use cookies to enhance your browsing experience, serve personalized ads or content, and analyze our traffic. 
              By clicking "Accept All", you consent to our use of cookies.
              Read our <Link to="/privacy-policy">Privacy Policy</Link> for more details.
            </p>
          </div>
        </div>
        
        <div className="cookie-actions">
          <button className="btn-text" onClick={handleDecline}>Reject All</button>
          <button className="btn-primary" onClick={handleAccept}>Accept All</button>
          <button className="close-btn" onClick={() => setIsVisible(false)}>
            <X size={18} />
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .cookie-banner-overlay {
          position: fixed;
          bottom: 24px;
          left: 50%;
          transform: translateX(-50%);
          width: calc(100% - 48px);
          max-width: 900px;
          z-index: 9999;
          display: flex;
          justify-content: center;
        }

        .cookie-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          gap: 24px;
          background: rgba(var(--bg-card-rgb), 0.95);
          backdrop-filter: blur(12px);
          border: 1px solid var(--stroke);
          box-shadow: 0 20px 40px rgba(0,0,0,0.15);
          border-radius: 20px;
        }

        .cookie-content {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          flex: 1;
        }

        .cookie-icon {
          background: var(--accent-primary);
          color: white;
          padding: 10px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .cookie-text h3 {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 4px 0;
        }

        .cookie-text p {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin: 0;
        }

        .cookie-text a {
          color: var(--accent-primary);
          text-decoration: underline;
        }

        .cookie-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .cookie-actions .btn-text {
          background: none;
          border: none;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          padding: 8px 16px;
          border-radius: 8px;
          transition: all 0.2s;
        }

        .cookie-actions .btn-text:hover {
          background: rgba(0,0,0,0.05);
          color: var(--text-primary);
        }

        .cookie-actions .btn-primary {
          padding: 10px 20px;
          font-size: 0.9rem;
          border-radius: 10px;
          white-space: nowrap;
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: rgba(0,0,0,0.05);
          color: var(--error);
        }

        @media (max-width: 768px) {
          .cookie-banner {
            flex-direction: column;
            gap: 20px;
            padding: 24px;
            text-align: center;
          }
          .cookie-content {
            flex-direction: column;
            align-items: center;
          }
          .cookie-actions {
            width: 100%;
            justify-content: center;
            flex-wrap: wrap;
          }
          .cookie-actions .btn-primary {
            width: 100%;
            order: -1;
          }
        }
      `}} />
    </div>
  );
};

export default CookieConsent;
