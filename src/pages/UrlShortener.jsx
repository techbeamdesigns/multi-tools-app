import React, { useState, useEffect } from 'react';
import ToolSEO from '../components/ToolSEO';
import { 
  Link, 
  ExternalLink, 
  Copy, 
  Check, 
  Trash2, 
  BarChart2, 
  Calendar, 
  Lock, 
  Plus, 
  FileUp, 
  QrCode, 
  Download, 
  ArrowRight,
  Zap,
  Shield,
  Info,
  Layers,
  Sparkles,
  Cpu,
  Settings,
  Share2,
  Link2
} from 'lucide-react';
import { db, auth } from '../firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  serverTimestamp, 
  doc, 
  deleteDoc,
  orderBy,
  limit
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Papa from 'papaparse';
import QRCode from 'qrcode';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import './UrlShortener.css';

const UrlShortener = () => {
  const { currentUser, openAuthModal } = useAuth();
  const [longUrl, setLongUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [password, setPassword] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shortenedLinks, setShortenedLinks] = useState([]);
  const [copySuccess, setCopySuccess] = useState(null);
  const [error, setError] = useState('');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [bulkInput, setBulkInput] = useState('');

  // Generate a random 6-character code
  const generateCode = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateUrl(longUrl)) {
      setError('Please enter a valid URL (including http/https)');
      return;
    }

    setIsLoading(true);
    try {
      const code = customAlias.trim() || generateCode();
      
      // Check if alias exists
      const q = query(collection(db, 'links'), where('shortCode', '==', code));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        setError('This custom alias is already taken.');
        setIsLoading(false);
        return;
      }

      const newLink = {
        originalUrl: longUrl,
        shortCode: code,
        clickCount: 0,
        createdAt: serverTimestamp(),
        createdBy: currentUser ? currentUser.uid : 'anonymous',
        password: password || null,
        expiresAt: expiryDate ? new Date(expiryDate) : null,
      };

      const docRef = await addDoc(collection(db, 'links'), newLink);
      
      const createdLink = {
        id: docRef.id,
        ...newLink,
        createdAt: new Date()
      };

      setShortenedLinks([createdLink, ...shortenedLinks]);
      setLongUrl('');
      setCustomAlias('');
      setPassword('');
      setExpiryDate('');
    } catch (err) {
      console.error(err);
      setError('Failed to create short link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkShorten = async () => {
    const urls = bulkInput.split('\n').map(u => u.trim()).filter(u => u);
    if (urls.length === 0) return;
    
    setIsLoading(true);
    let successCount = 0;
    const newLinks = [];

    for (const url of urls) {
      if (validateUrl(url)) {
        try {
          const code = generateCode();
          const linkData = {
            originalUrl: url,
            shortCode: code,
            clickCount: 0,
            createdAt: serverTimestamp(),
            createdBy: currentUser ? currentUser.uid : 'anonymous',
          };
          const docRef = await addDoc(collection(db, 'links'), linkData);
          newLinks.push({ id: docRef.id, ...linkData, createdAt: new Date() });
          successCount++;
        } catch (e) {
          console.error(e);
        }
      }
    }

    setShortenedLinks([...newLinks, ...shortenedLinks]);
    setBulkInput('');
    setIsLoading(false);
    alert(`Successfully shortened ${successCount} URLs.`);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const urls = results.data.map(row => row.original_url || row.url).filter(u => u);
        setBulkInput(urls.join('\n'));
      }
    });
  };

  const copyToClipboard = (text, id) => {
    const shortUrl = `${window.location.origin}/${text}`;
    navigator.clipboard.writeText(shortUrl);
    setCopySuccess(id);
    setTimeout(() => setCopySuccess(null), 2000);
  };

  const downloadQR = async (code) => {
    const shortUrl = `${window.location.origin}/${code}`;
    const qrDataUrl = await QRCode.toDataURL(shortUrl, { width: 500 });
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qr-${code}.png`;
    link.click();
  };

  const deleteLink = async (id) => {
    if (!window.confirm('Delete this link?')) return;
    try {
      await deleteDoc(doc(db, 'links', id));
      setShortenedLinks(shortenedLinks.filter(l => l.id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="url-shortener-premium">
      <ToolSEO
        toolName="URL Shortener"
        slug="advanced-free-url-shortener-with-bulk-api"
        title="Free Premium URL Shortener — Bulk Branded Links & QR Codes"
        description="Create clean, trackable short links and QR codes instantly. Bulk mode support for up to 500 links. No sign-up required, 100% free with custom aliases."
        keywords="url shortener free, branded short links, bulk link shortener, free qr code generator links"
        category="Marketing Tools"
        faqs={[
          { q: 'Is there a limit on how many links I can shorten?', a: 'No. You can shorten individual links or use our Power Bulk Mode to process up to 500 URLs at once for free.' },
          { q: 'Do the short links expire?', a: 'By default, they stay active. However, you can set a custom auto-expiry date when creating any link.' },
        ]}
      />

      <div className="tool-container">
        <ToolHeader 
          title="Ultimate URL Shortener"
          description="Instantly shorten long URLs into clean, shareable branded links for free. Perfect for social media, marketing campaigns, and bulk link management with zero cost."
          icon={<div className="zap-badge"><Zap size={28} fill="white" /></div>}
        />

        <div className="shortener-workspace">
          {/* Main Controls Card */}
          <div className="control-card animate-reveal">
            <div className="mode-tabs">
              <button 
                className={`mode-tab ${!isBulkMode ? 'active' : ''}`}
                onClick={() => setIsBulkMode(false)}
              >
                <Plus size={20} /> New Individual Link
              </button>
              <button 
                className={`mode-tab ${isBulkMode ? 'active' : ''}`}
                onClick={() => setIsBulkMode(true)}
              >
                <Layers size={20} /> Power Bulk Mode
              </button>
            </div>

            {!isBulkMode ? (
              <form onSubmit={handleShorten} className="shorten-form">
                <div className="input-group-premium">
                  <label>Paste Long Destination</label>
                  <input 
                    type="url" 
                    placeholder="https://your-website.com/your/very/long/destination/url"
                    value={longUrl}
                    onChange={(e) => setLongUrl(e.target.value)}
                    required
                  />
                  {error && <p className="error-text"><Info size={14} /> {error}</p>}
                </div>

                <div className="advanced-options-grid">
                  <div className="input-group-premium">
                    <label>Branded Alias</label>
                    <div className="alias-input">
                      <span>{window.location.hostname}/</span>
                      <input 
                        type="text" 
                        placeholder="brand-name"
                        value={customAlias}
                        onChange={(e) => setCustomAlias(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="input-group-premium">
                    <label>Security Lock</label>
                    <div className="icon-input">
                      <Lock size={18} />
                      <input 
                        type="password" 
                        placeholder="Link key"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="input-group-premium">
                    <label>Auto-Expiry</label>
                    <div className="icon-input">
                      <Calendar size={18} />
                      <input 
                        type="date" 
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-footer">
                  <div className="link-preview-box">
                    <span className="preview-label">Live Preview</span>
                    <span className="preview-content">
                      {window.location.hostname}/{customAlias || (isLoading ? '......' : generateCode())}
                    </span>
                  </div>
                  <button 
                    type="submit" 
                    className="btn-shorten-primary" 
                    disabled={isLoading}
                  >
                    {isLoading ? 'Crafting Link...' : (
                      <>
                        <Zap size={22} fill="currentColor" />
                        Create Short Link
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="bulk-shorten-workspace">
                <div className="bulk-header">
                  <div className="bulk-info">
                    <h3>High-Volume Processing</h3>
                    <p>Enter up to 500 URLs for instant batch creation.</p>
                  </div>
                  <label className="upload-btn-outline">
                    <FileUp size={20} /> Import CSV Dataset
                    <input type="file" accept=".csv" onChange={handleFileUpload} hidden />
                  </label>
                </div>
                
                <textarea 
                  className="bulk-textarea"
                  placeholder="https://item1.com&#10;https://item2.com&#10;https://item3.com"
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                />

                <button 
                  className="btn-shorten-primary" 
                  onClick={handleBulkShorten}
                  disabled={isLoading || !bulkInput.trim()}
                  style={{ width: '100%' }}
                >
                  {isLoading ? 'Processing Data Pipeline...' : 'Shorten Entire Batch Now'}
                </button>
              </div>
            )}
          </div>

          {/* Results Analytics Grid */}
          {shortenedLinks.length > 0 && (
            <div className="results-grid animate-fade-in">
              <div className="results-header">
                <div className="results-header-box">
                  <div className="results-title-group">
                    <h2>Link Performance Dashboard</h2>
                    <p>Real-time monitoring and management of your shortened URLs.</p>
                  </div>
                  <div className="dashboard-metrics-summary">
                    <div className="metric-item">
                      <span className="metric-value">{shortenedLinks.length}</span>
                      <span className="metric-label">Active Links</span>
                    </div>
                    <div className="metric-item">
                      <span className="metric-value">
                        {shortenedLinks.reduce((acc, curr) => acc + (curr.clickCount || 0), 0)}
                      </span>
                      <span className="metric-label">Total Clicks</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="links-cards-container">
                {shortenedLinks.map((link) => (
                  <div key={link.id} className="premium-link-card">
                    <div className="card-top-header">
                      <div className="status-indicator">
                        <div className="pulse-dot"></div>
                        <span>Live Now</span>
                      </div>
                      <div className="creation-date">
                        {new Date(link.createdAt).toDateString()}
                      </div>
                    </div>

                    <div className="card-main-content">
                      <div className="url-visual-box">
                        <div className="short-url-row">
                          <span className="destination-label">SHORT LINK</span>
                          <div className="url-text-group">
                            <span className="branded-host">bulkwizards.com/</span>
                            <span className="branded-alias">{link.shortCode}</span>
                          </div>
                        </div>
                        <div className="original-url-row">
                          <span className="destination-label">DESTINATION</span>
                          <span className="long-url-text" title={link.originalUrl}>
                            {link.originalUrl}
                          </span>
                        </div>
                      </div>

                      <div className="card-analytics-vitals">
                        <div className="vital-stat">
                          <div className="vital-icon"><BarChart2 size={18} /></div>
                          <div className="vital-data">
                            <span className="vital-value">{link.clickCount || 0}</span>
                            <span className="vital-label">Total Clicks</span>
                          </div>
                        </div>
                        <div className="vital-stat">
                          <div className="vital-icon"><Calendar size={18} /></div>
                          <div className="vital-data">
                            <span className="vital-value">
                              {link.expiresAt ? new Date(link.expiresAt).toLocaleDateString() : 'Never'}
                            </span>
                            <span className="vital-label">Expiry Date</span>
                          </div>
                        </div>
                      </div>

                      <div className="card-actions-toolbar">
                        <div className="primary-actions">
                          <button 
                            onClick={() => copyToClipboard(link.shortCode, link.id)}
                            className={`tool-btn copy ${copySuccess === link.id ? 'active' : ''}`}
                            title="Copy to Clipboard"
                          >
                            {copySuccess === link.id ? <Check size={20} /> : <Copy size={20} />}
                            <span>{copySuccess === link.id ? 'Copied' : 'Copy'}</span>
                          </button>
                          
                          <a 
                            href={`https://bulkwizards.com/${link.shortCode}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="tool-btn visit"
                          >
                            <ExternalLink size={20} />
                            <span>Test</span>
                          </a>
                        </div>

                        <div className="secondary-actions">
                          <button 
                            onClick={() => downloadQR(link.shortCode)}
                            className="icon-action-btn"
                            title="Download QR Code"
                          >
                            <QrCode size={18} />
                          </button>
                          <button 
                            onClick={() => deleteLink(link.id)}
                            className="icon-action-btn delete"
                            title="Remove Link"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Educational Content */}
          <div className="info-grid-premium">
            <div className="info-card-p">
              <div className="icon-p"><Shield size={28} /></div>
              <h3>Secure Routing</h3>
              <p>Advanced destination validation prevents phishing and malicious redirects automatically.</p>
            </div>
            <div className="info-card-p">
              <div className="icon-p"><Cpu size={28} /></div>
              <h3>Cloud Sync</h3>
              <p>Your links are distributed across global edge locations for sub-100ms redirection speed.</p>
            </div>
            <div className="info-card-p">
              <div className="icon-p"><BarChart2 size={28} /></div>
              <h3>Deep Tracking</h3>
              <p>Analyze click patterns and visitor intent with real-time firestore data updates.</p>
            </div>
          </div>
        </div>

        <div className="htu-container">
          <HowToUse 
            steps={[
              {
                title: "Enter Destination",
                desc: "Paste your long URL into the input field. Use a custom alias if you want a branded link.",
                icon: <Plus size={24} />
              },
              {
                title: "Customize & Generate",
                desc: "Optionally add a password or expiry date, then click Generate to create the short code.",
                icon: <Settings size={24} />
              },
              {
                title: "Share & Track",
                desc: "Copy your new link or download its QR code. Monitor clicks in real-time from your list.",
                icon: <Share2 size={24} />
              }
            ]}
          />
        </div>

        <SeoContent 
          title="Ultimate URL Shortener: The Most Powerful Way to Manage Your Links"
          content="Transform long, messy URLs into clean, professional links. In today's digital landscape, a concise and branded link is essential for building trust and improving click-through rates across social media, email campaigns, and SMS marketing."
          sections={[
            {
              title: "Why Use Our Performance-First Shortener?",
              icon: <Zap size={20} />,
              content: "BulkWizards provides a professional-grade URL shortening utility designed for speed, security, and massive reach. Whether you are running a high-ticket marketing campaign or just sharing a friendlier link on social media, our tool offers the full suite of enterprise features for free."
            },
            {
              title: "Custom Branded Aliases",
              icon: <Link2 size={20} />,
              content: "Go beyond random character strings. Use our custom alias feature to create links that tell your audience exactly where they are going. Branded links like 'bulkwizards.com/sale' are proven to increase trust and seen up to 34% more engagement than generic links."
            },
            {
              title: "Enterprise-Grade Security & Controls",
              icon: <Lock size={20} />,
              content: "Protect your sensitive destinations with built-in password security. You can also set auto-expiry dates for time-sensitive promotions, ensuring your links automatically deactivate when your offer ends, protecting your brand's integrity."
            },
            {
              title: "Massive Bulk Shortening Power",
              icon: <Layers size={20} />,
              content: "Stop shortening links one by one. Our industrial-strength bulk mode allows you to transform thousands of URLs in seconds. Simply upload a CSV file or paste your list to generate trackable links at scale—perfect for developers and marketing teams."
            },
            {
              title: "Integrated QR Code Generation",
              icon: <QrCode size={20} />,
              content: "Every shortened link automatically comes with a high-resolution QR code. Download your QR codes instantly for use in print media, flyers, and digital presentations, bridging the gap between physical and digital marketing."
            },
            {
              title: "100% Free & Privacy Focused",
              icon: <Shield size={20} />,
              content: "We believe professional tools should be accessible. BulkWizards offers this premium experience with no subscriptions, no registration walls, and no hidden limits. Plus, with our enterprise-grade privacy, your link data is secure and protected."
            }
          ]}
        />
      </div>
    </div>
  );
};

export default UrlShortener;
