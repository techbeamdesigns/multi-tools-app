import { Outlet, NavLink } from 'react-router-dom';
import { ImageIcon, FileText, Minimize2, Frame, ArrowRightLeft, QrCode, Barcode, Key, Layers, Award, Sun, Moon } from 'lucide-react';
import Header from './Header';
import { useTheme } from './ThemeContext';
import RelatedTools from './RelatedTools';
import CookieConsent from './CookieConsent';

const Layout = () => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="layout-container">
      <Header />
      <CookieConsent />
      
      <div className="main-layout container">
        
        <main className="main-content">
           <Outlet />
           <RelatedTools />
        </main>
        
      </div>

      {/* Full-width Mega Footer */}
      <footer className="mega-footer">
        <div className="footer-top">
          
          <div className="footer-brand">
            <div className="brand-logo">
              <Layers className="brand-icon" size={28} />
              <span className="brand-text">BulkWizards</span>
            </div>
            <p>Premium utilities that run 100% locally in your browser. Fast, secure, and beautiful tools to empower your workflow.</p>
          </div>

          <div className="footer-column">
            <h4>Image Tools</h4>
            <ul className="footer-link-list">
              <li><NavLink to="/convert-jpg-to-png-free-online">JPG to PNG Converter</NavLink></li>
              <li><NavLink to="/convert-png-to-jpg-free-online">PNG to JPG Converter</NavLink></li>
              <li><NavLink to="/convert-webp-to-png-lossless-free">WebP to PNG Converter</NavLink></li>
              <li><NavLink to="/convert-heic-to-jpg-iphone-free">HEIC to JPG Converter</NavLink></li>
              <li><NavLink to="/free-ocr-document-scanner-online-ai">OCR Document Scanner</NavLink></li>
              <li><NavLink to="/compress-image-size-bulk-online-free">Bulk Image Compressor</NavLink></li>
              <li><NavLink to="/resize-image-bulk-online-free-tool">Bulk Image Resizer</NavLink></li>
              <li><NavLink to="/precision-image-cropper-online-free">Advanced Image Cropper</NavLink></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>App Generators</h4>
            <ul className="footer-link-list">
              <li><NavLink to="/bulk-certificate-generator-free-online">Bulk Certificate Maker</NavLink></li>
              <li><NavLink to="/custom-qr-code-generator-free-online">Bulk QR Code Generator</NavLink></li>
              <li><NavLink to="/strong-password-generator-online-free">Secure Password Maker</NavLink></li>
              <li><NavLink to="/bulk-barcode-generator-online-free">Bulk Barcode Generator</NavLink></li>
              <li><NavLink to="/bulk-image-print-sheet-generator-free">Image Print Sheet Maker</NavLink></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>PDF Utilities</h4>
            <ul className="footer-link-list">
              <li><NavLink to="/convert-pdf-to-jpg-images-online-free">PDF to JPG Converter</NavLink></li>
              <li><NavLink to="/convert-images-to-pdf-bulk-online-free">Image to PDF Compiler</NavLink></li>
              <li><NavLink to="/compress-pdf-file-size-free-online">Offline PDF Compressor</NavLink></li>
              <li><NavLink to="/merge-multiple-pdf-files-online-free">PDF Merge & Joiner</NavLink></li>
              <li><NavLink to="/split-pdf-pages-online-free-tool">PDF Page Splitter</NavLink></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <ul className="footer-link-list">
              <li><NavLink to="/help">📖 Help Center</NavLink></li>
              <li><NavLink to="/about-us">About Us</NavLink></li>
              <li><NavLink to="/contact">Contact Support</NavLink></li>
              <li><NavLink to="/privacy-policy">Privacy & Data Security</NavLink></li>
              <li><NavLink to="/terms-conditions">Terms of Service</NavLink></li>
            </ul>
          </div>

          <div className="footer-column">
            <h4>Contact Us</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
              For any queries contact<br/>
              <strong>techbeamdesigns@gmail.com</strong>
            </p>
          </div>

        </div>

        <div className="footer-bottom">
          <div className="copyright">
            &copy; 2026 BulkWizards. Developed By techbeamdesigns All rights reserved.
          </div>
          
          <button 
            onClick={toggleTheme} 
            className="theme-toggle-btn"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <div className="credits">
            Made with ❤️ from Kerala 🌴
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Layout;
