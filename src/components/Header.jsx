import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Layers, ChevronDown, Image as ImageIcon, FileText, ImageMinus, Frame, Columns, ArrowRightLeft, QrCode, Barcode, Key, Menu, X, Award, Minimize2, Droplets, ScanLine, Smartphone, Merge, Scissors, Printer, Crop, LogIn, LogOut, User, Eraser, Link2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { auth, signOut } from '../firebase';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const { currentUser, openAuthModal } = useAuth();

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    if (isMobileMenuOpen) setActiveDropdown(null);
  };

  const handleDropdownClick = (dropdownName) => {
    if (window.innerWidth <= 768) {
      setActiveDropdown(activeDropdown === dropdownName ? null : dropdownName);
    }
  };

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  };

  return (
    <header className="global-header">
      <div className="container header-container">
        <Link to="/" className="brand-logo" style={{ textDecoration: 'none' }} onClick={closeMenu}>
          <Layers className="brand-icon" size={28} />
          <span className="brand-text">BulkWizards</span>
        </Link>

        <button className="mobile-menu-btn" onClick={toggleMobileMenu} aria-label="Toggle Menu">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        
        <div className="header-actions">
          <nav>
            <ul className={`nav-menu ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
              
              {/* Category 1: Image Tools */}
              <li className={`nav-item has-megamenu ${activeDropdown === 'image' ? 'mobile-dropdown-open' : ''}`}>
                <button className="nav-button" onClick={() => handleDropdownClick('image')}>
                  <span className="nav-label">Image Converters</span>
                  <ChevronDown className="chevron-icon" style={{transform: activeDropdown === 'image' ? 'rotate(180deg)' : ''}} />
                </button>
                <div className="megamenu-dropdown mg-image">
                  <div className="megamenu-column">
                    <h3>Image Processing</h3>
                    <div className="megamenu-links-grid">
                      <Link to="/convert-jpg-to-png-free-online" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><ImageIcon size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">JPG to PNG</span>
                          <span className="megamenu-desc">Change JPG images to PNG</span>
                        </div>
                      </Link>
                      <Link to="/convert-png-to-jpg-free-online" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><ArrowRightLeft size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">PNG to JPG</span>
                          <span className="megamenu-desc">Change PNG images to JPG</span>
                        </div>
                      </Link>
                      <Link to="/compress-image-size-bulk-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Minimize2 size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Compress</span>
                          <span className="megamenu-desc">Make image file size smaller</span>
                        </div>
                      </Link>
                      <Link to="/resize-image-bulk-online-free-tool" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Frame size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Resize</span>
                          <span className="megamenu-desc">Change image width and height</span>
                        </div>
                      </Link>
                      <Link to="/convert-webp-to-png-lossless-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><ImageIcon size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">WebP to PNG</span>
                          <span className="megamenu-desc">Change WebP images to PNG</span>
                        </div>
                      </Link>
                      <Link to="/convert-heic-to-jpg-iphone-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Smartphone size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">HEIC to JPG</span>
                          <span className="megamenu-desc">Change iPhone photos to JPG</span>
                        </div>
                      </Link>
                      <Link to="/free-ocr-document-scanner-online-ai" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><ScanLine size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Scanner (OCR)</span>
                          <span className="megamenu-desc">Get text from images and photos</span>
                        </div>
                      </Link>
                      <Link to="/precision-image-cropper-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Crop size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Image Cropper</span>
                          <span className="megamenu-desc">Crop and rotate images easily</span>
                        </div>
                      </Link>
                      <Link to="/face-blur-privacy-tool-online" onClick={closeMenu} className="megamenu-link nav-badge-faceblur">
                        <div className="megamenu-icon-wrapper"><ShieldCheck size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Face Blur Tool</span>
                          <span className="megamenu-desc">AI-powered privacy blur</span>
                        </div>
                      </Link>
                      <Link to="/bulk-background-remover-ai-free" onClick={closeMenu} className="megamenu-link nav-badge-bgremoval">
                        <div className="megamenu-icon-wrapper"><Eraser size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Background Removal</span>
                          <span className="megamenu-desc">Remove backgrounds in bulk</span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </li>

              {/* Category 2: Generators */}
              <li className={`nav-item has-megamenu ${activeDropdown === 'generators' ? 'mobile-dropdown-open' : ''}`}>
                <button className="nav-button" onClick={() => handleDropdownClick('generators')}>
                  <span className="nav-label">Bulk Generators</span>
                  <ChevronDown className="chevron-icon" style={{transform: activeDropdown === 'generators' ? 'rotate(180deg)' : ''}} />
                </button>
                <div className="megamenu-dropdown mg-generators">
                  <div className="megamenu-column">
                    <h3>Tool Generators</h3>
                    <div className="megamenu-links-grid">
                      <Link to="/bulk-certificate-generator-free-online" onClick={closeMenu} className="megamenu-link nav-badge-certificate">
                        <div className="megamenu-icon-wrapper"><Award size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Bulk Certificates</span>
                          <span className="megamenu-desc">Create many certificates at once</span>
                        </div>
                      </Link>
                      <Link to="/custom-qr-code-generator-free-online" onClick={closeMenu} className="megamenu-link nav-badge-qr">
                        <div className="megamenu-icon-wrapper"><QrCode size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Bulk QR Codes</span>
                          <span className="megamenu-desc">Create many QR codes instantly</span>
                        </div>
                      </Link>
                      <Link to="/bulk-barcode-generator-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Barcode size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Bulk Barcodes</span>
                          <span className="megamenu-desc">Create many barcodes for products</span>
                        </div>
                      </Link>
                      <Link to="/strong-password-generator-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Key size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Bulk Passwords</span>
                          <span className="megamenu-desc">Create many strong passwords</span>
                        </div>
                      </Link>
                      <Link to="/bulk-image-print-sheet-generator-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Printer size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Bulk Print Sheets</span>
                          <span className="megamenu-desc">Put many images on one page</span>
                        </div>
                      </Link>
                      <Link to="/advanced-free-url-shortener-with-bulk-api" onClick={closeMenu} className="megamenu-link nav-badge-url-new">
                        <div className="megamenu-icon-wrapper"><Link2 size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">URL Shortener</span>
                          <span className="megamenu-desc">Enterprise link management</span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </li>

              {/* Category 3: PDF Tools */}
              <li className={`nav-item has-megamenu ${activeDropdown === 'pdf' ? 'mobile-dropdown-open' : ''}`}>
                <button className="nav-button" onClick={() => handleDropdownClick('pdf')}>
                  <span className="nav-label">PDF Tools</span>
                  <ChevronDown className="chevron-icon" style={{transform: activeDropdown === 'pdf' ? 'rotate(180deg)' : ''}} />
                </button>
                <div className="megamenu-dropdown mg-pdf">
                  <div className="megamenu-column">
                    <h3>PDF Utilities</h3>
                    <div className="megamenu-links-grid">
                      <Link to="/convert-pdf-to-jpg-images-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Columns size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">PDF to JPG</span>
                          <span className="megamenu-desc">Change PDF pages into JPG images</span>
                        </div>
                      </Link>
                      <Link to="/compress-pdf-file-size-free-online" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><ImageMinus size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Compress PDF</span>
                          <span className="megamenu-desc">Make PDF file size smaller</span>
                        </div>
                      </Link>
                      <Link to="/convert-images-to-pdf-bulk-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Layers size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Image to PDF</span>
                          <span className="megamenu-desc">Turn images into a PDF file</span>
                        </div>
                      </Link>
                      <Link to="/merge-multiple-pdf-files-online-free" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Merge size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Merge PDF</span>
                          <span className="megamenu-desc">Join many PDF files into one</span>
                        </div>
                      </Link>
                      <Link to="/split-pdf-pages-online-free-tool" onClick={closeMenu} className="megamenu-link">
                        <div className="megamenu-icon-wrapper"><Scissors size={20}/></div>
                        <div className="megamenu-text">
                          <span className="megamenu-title">Split PDF</span>
                          <span className="megamenu-desc">Break one PDF into many files</span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </li>

            </ul>
          </nav>

          <div className="auth-buttons" style={{ display: 'flex', alignItems: 'center', marginLeft: '1rem', gap: '0.5rem' }}>
            {currentUser ? (
              <>
                <Link 
                  to="/dashboard"
                  onClick={closeMenu}
                  className="btn-primary" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', textDecoration: 'none' }}
                >
                  <User size={16} /> <span className="hide-on-mobile">Dashboard</span>
                </Link>
                <button 
                  onClick={() => {
                    signOut(auth);
                    closeMenu();
                  }} 
                  className="btn-secondary" 
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}
                >
                  <LogOut size={16} /> <span className="hide-on-mobile">Log out</span>
                </button>
              </>
            ) : (
              <button onClick={() => { openAuthModal(); closeMenu(); }} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem' }}>
                <LogIn size={16} /> <span className="hide-on-mobile">Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
