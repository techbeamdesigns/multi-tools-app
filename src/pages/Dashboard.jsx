import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ImageIcon, FileText, Minimize2, Frame, Columns, ArrowRightLeft, QrCode, Barcode, Key, Layers, Award, ImageMinus, Download, Smartphone, Droplets, ScanLine, ArrowRight, Printer, Merge, Scissors, ShieldCheck, Zap, Sparkles, Cpu, ChevronDown, Crop, Eraser, Link2 } from 'lucide-react';
import SpotlightCard from '../components/SpotlightCard';

const Dashboard = () => {
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqData = [
    {
      question: "Is BulkWizards really 100% free with no limits?",
      answer: "Yes, absolutely. We don't have subscriptions, premium tiers, or file-count limits. All 20+ tools are fully unlocked for everyone, forever."
    },
    {
      question: "How can you process files so much faster than other sites?",
      answer: "Most sites force you to upload to their servers. We use your device's own power (RAM/CPU) to process files instantly in your browser, skipping the upload/download queues entirely."
    },
    {
      question: "Why don't I need to create an account?",
      answer: "We believe professional tools should be accessible instantly. By processing everything locally, we don't need your data, your email, or a login to get the job done."
    },
    {
      question: "Do you add watermarks to my files?",
      answer: "Never. Whether you're converting 1 image or 1,000, your results are clean, high-quality, and watermark-free."
    }
  ];

  return (
    <div className="dashboard-premium">
      <Helmet>
        <title>Unlimited Free Bulk Tools for Images, PDF & Assets — BulkWizards</title>
        <meta name="description" content="Access the ultimate suite of unlimited free bulk tools. Convert hundreds of images, edit PDFs, and generate professional assets with zero monthly fees. Fast, no limits, and no signups." />
        <meta name="keywords" content="unlimited free bulk tools, batch image converter, professional pdf tools online, free certificate maker, no monthly fee online tools, bulk asset generator" />
        <link rel="canonical" href="https://bulkwizards.com/" />
      </Helmet>

      <header className="hero-premium">
        {/* Decorative elements */}
        <div className="hero-bg-dots" aria-hidden="true" />
        <div className="hero-mesh-bg" aria-hidden="true" />
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-badge-premium animate-reveal-down">
            <Zap size={14} />
            <span>NO SUBSCRIPTIONS • NO USAGE LIMITS • UNLIMITED BATCH PROCESSING</span>
          </div>

          <h1 className="hero-title-main">
            Ultimate Suite of <span className="hero-gradient-text">Unlimited Bulk Tools.</span> Totally Free.
          </h1>

          <p className="hero-subtitle-pro">
            Stop wasting hours on slow, limited sites with monthly fees. Access professional-grade 
            <strong> Batch Image Converters, PDF Utilities, and Asset Generators </strong> 
            with no limits, no signups, and 100% free forever.
          </p>

          <div className="hero-selling-points">
            <div className="sp-card glass-card animate-stagger-1">
              <div className="sp-icon-box"><Sparkles size={24} /></div>
              <div className="sp-text">
                <h3>Zero Monthly Fees</h3>
                <p>No subscriptions, no hidden costs, no watermarks—ever.</p>
              </div>
            </div>

            <div className="sp-card glass-card animate-stagger-2">
              <div className="sp-icon-box"><Layers size={24} /></div>
              <div className="sp-text">
                <h3>Infinite Bulk Batching</h3>
                <p>Process 100+ files in the same time it takes to do one.</p>
              </div>
            </div>

            <div className="sp-card glass-card animate-stagger-3">
              <div className="sp-icon-box"><Zap size={24} /></div>
              <div className="sp-text">
                <h3>Zero Server Waiting</h3>
                <p>Instant processing on your device. No queues, no lagging.</p>
              </div>
            </div>

            <div className="sp-card glass-card animate-stagger-4">
              <div className="sp-icon-box"><ArrowRightLeft size={24} /></div>
              <div className="sp-text">
                <h3>Save 10+ Hours Weekly</h3>
                <p>Automate repetitive manual work with powerful bulk actions.</p>
              </div>
            </div>

            <div className="sp-card glass-card animate-stagger-5">
              <div className="sp-icon-box"><Cpu size={24} /></div>
              <div className="sp-text">
                <h3>No Signup Required</h3>
                <p>Start working instantly. No emails, no passwords, no hassle.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="homepage-discovery animate-slide-up-fade" style={{ animationDelay: '0.2s' }}>
        <div className="discovery-container">
          <div className="discovery-header-top">
            <h2>Select Your Workspace</h2>
          </div>
          
          <div className="discovery-grid-wow">
            <SpotlightCard as="a" href="#image-toolkit" className="wow-cat-card image-workspace">
              <div className="pattern-layer aperture-pattern" />
              <div className="glass-reflection" />
              <div className="wow-card-content">
                <div className="wow-icon-floating"><ImageIcon size={44} /></div>
                <div className="wow-text">
                  <span className="wow-badge">MOST POPULAR</span>
                  <h3>Image Converters</h3>
                  <p>JPG, PNG, WebP, HEIC & Batch Editing.</p>
                  <div className="wow-footer">
                    <span>Explore Tools</span>
                    <ArrowRight size={18} />
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard as="a" href="#generator-suite" className="wow-cat-card generator-workspace">
              <div className="pattern-layer matrix-pattern" />
              <div className="glass-reflection" />
              <div className="wow-card-content">
                <div className="wow-icon-floating"><Award size={44} /></div>
                <div className="wow-text">
                  <span className="wow-badge">INSTANT ASSETS</span>
                  <h3>Bulk File Generators</h3>
                  <p>Certificates, QR, Barcodes & Passwords.</p>
                  <div className="wow-footer">
                    <span>Explore Tools</span>
                    <ArrowRight size={18} />
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard as="a" href="#pdf-workspace" className="wow-cat-card pdf-workspace">
              <div className="pattern-layer stack-pattern" />
              <div className="glass-reflection" />
              <div className="wow-card-content">
                <div className="wow-icon-floating"><FileText size={44} /></div>
                <div className="wow-text">
                  <span className="wow-badge">BATCH WORKFLOWS</span>
                  <h3>PDF Tools</h3>
                  <p>Merge, Split, Compress & PDF-to-JPG.</p>
                  <div className="wow-footer">
                    <span>Explore Tools</span>
                    <ArrowRight size={18} />
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>

      <div className="dashboard-sections">
        {/* Category 1: Premium Generators */}
        <section id="generator-suite" className="dashboard-section animation-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="section-header">
          <h2>Premium Generators</h2>
          <p>Create professional assets instantly from your local data.</p>
        </div>
        <div className="tool-grid">
          <SpotlightCard as={Link} to="/bulk-certificate-generator-free-online" className="premium-card featured-card certificate-highlight-card">
            <div className="card-badge badge-pro">NEW</div>
            <div className="card-icon-box"><Award size={28} /></div>
            <div className="card-body">
              <h3>Bulk Certificate Generator</h3>
              <p>Design and generate hundreds of beautiful vector certificates from CSV data. Perfect for institutions and event organizers.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>
          
          <SpotlightCard as={Link} to="/custom-qr-code-generator-free-online" className="premium-card qr-highlight-card">
            <div className="card-badge badge-qr">HOT</div>
            <div className="card-icon-box"><QrCode size={28} /></div>
            <div className="card-body">
              <h3>Bulk QR Code Generator</h3>
              <p>Create custom, high-resolution QR codes for URLs, WiFi, and contacts with sleek styling.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/strong-password-generator-online-free" className="premium-card">
            <div className="card-icon-box"><Key size={28} /></div>
            <div className="card-body">
              <h3>Bulk Password Generator</h3>
              <p>Generate highly secure, memorable passphrases with live entropy analysis.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/bulk-barcode-generator-online-free" className="premium-card">
            <div className="card-icon-box"><Barcode size={28} /></div>
            <div className="card-body">
              <h3>Bulk Barcode Generator</h3>
              <p>Bulk generate retail-ready barcodes in EAN-13 and Code 128 formats instantly.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/bulk-image-print-sheet-generator-free" className="premium-card">
            <div className="card-icon-box"><Printer size={28} /></div>
            <div className="card-body">
              <h3>Bulk Print Sheets</h3>
              <p>Arrange many images into print-ready PDF layouts (A4, A3, Letter) instantly.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/advanced-free-url-shortener-with-bulk-api" className="premium-card url-shortener-highlight-card">
            <div className="card-badge badge-url">NEW</div>
            <div className="card-icon-box"><Link2 size={28} /></div>
            <div className="card-body">
              <h3>Advanced URL Shortener</h3>
              <p>Create trackable, secure short links with custom aliases and bulk CSV support.</p>
            </div>
            <ArrowRight className="card-arrow" size={24} />
          </SpotlightCard>
        </div>
      </section>

      {/* Category 2: Image Toolkit */}
      <section id="image-toolkit" className="dashboard-section animation-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="section-header">
          <h2>Image Converters</h2>
          <p>Professional-grade image processing without ever uploading a file.</p>
        </div>
        <div className="tool-grid">
          <SpotlightCard as={Link} to="/convert-jpg-to-png-free-online" className="premium-card">
            <div className="card-icon-box"><ImageIcon size={24} /></div>
            <div className="card-body">
              <h3>JPG to PNG</h3>
              <p>Lossless conversion with alpha channel support.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/convert-png-to-jpg-free-online" className="premium-card">
            <div className="card-icon-box"><ArrowRightLeft size={24} /></div>
            <div className="card-body">
              <h3>PNG to JPG</h3>
              <p>Optimize for web with adjustable quality.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/convert-webp-to-png-lossless-free" className="premium-card">
            <div className="card-icon-box"><Download size={24} /></div>
            <div className="card-body">
              <h3>WebP to PNG</h3>
              <p>Convert modern WebP to standard PNG.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/convert-heic-to-jpg-iphone-free" className="premium-card">
            <div className="card-icon-box"><Smartphone size={24} /></div>
            <div className="card-body">
              <h3>HEIC to JPG</h3>
              <p>Convert Apple Photos for universal use.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/free-ocr-document-scanner-online-ai" className="premium-card">
            <div className="card-icon-box"><ScanLine size={24} /></div>
            <div className="card-body">
              <h3>OCR Document Scanner</h3>
              <p>Extract text from images using local AI engine.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/compress-image-size-bulk-online-free" className="premium-card">
            <div className="card-icon-box"><Minimize2 size={24} /></div>
            <div className="card-body">
              <h3>Image Compressor</h3>
              <p>Drastically reduce file size without losing quality.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/resize-image-bulk-online-free-tool" className="premium-card">
            <div className="card-icon-box"><Frame size={24} /></div>
            <div className="card-body">
              <h3>Smart Resizer</h3>
              <p>Change dimensions for any platform instantly.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/face-blur-privacy-tool-online" className="premium-card faceblur-highlight-card">
            <div className="card-badge badge-faceblur">NEW</div>
            <div className="card-icon-box"><ShieldCheck size={24} /></div>
            <div className="card-body">
              <h3>AI Face Blur & Privacy</h3>
              <p>Automatically detect and blur faces to protect individual privacy instantly.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>
          
          <SpotlightCard as={Link} to="/precision-image-cropper-online-free" className="premium-card">
            <div className="card-icon-box"><Crop size={24} /></div>
            <div className="card-body">
              <h3>Precision Cropper</h3>
              <p>Crop images with advanced aspect ratio tools.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/bulk-background-remover-ai-free" className="premium-card new-highlight-card">
            <div className="card-badge badge-ai">NEW</div>
            <div className="card-icon-box"><Eraser size={24} /></div>
            <div className="card-body">
              <h3>Background Removal</h3>
              <p>Professional AI-powered background removal in bulk.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>
        </div>
      </section>

      {/* Category 3: PDF Utilities */}
      <section id="pdf-workspace" className="dashboard-section animation-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="section-header">
          <h2>PDF Converters</h2>
          <p>Streamline your document workflow with local PDF processing.</p>
        </div>
        <div className="tool-grid">
          <SpotlightCard as={Link} to="/convert-pdf-to-jpg-images-online-free" className="premium-card">
            <div className="card-icon-box"><Columns size={24} /></div>
            <div className="card-body">
              <h3>PDF to JPG</h3>
              <p>Extract high-quality images from any PDF document.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/convert-images-to-pdf-bulk-online-free" className="premium-card">
            <div className="card-icon-box"><Layers size={24} /></div>
            <div className="card-body">
              <h3>Image to PDF</h3>
              <p>Batch combine multiple images into a single PDF.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/compress-pdf-file-size-free-online" className="premium-card">
            <div className="card-icon-box"><ImageMinus size={24} /></div>
            <div className="card-body">
              <h3>Compress PDF</h3>
              <p>Optimize PDF size for easier email and storage.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/merge-multiple-pdf-files-online-free" className="premium-card">
            <div className="card-icon-box"><Merge size={24} /></div>
            <div className="card-body">
              <h3>Merge PDF</h3>
              <p>Combine multiple PDFs and images into a single document.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>

          <SpotlightCard as={Link} to="/split-pdf-pages-online-free-tool" className="premium-card">
            <div className="card-icon-box"><Scissors size={24} /></div>
            <div className="card-body">
              <h3>Split PDF</h3>
              <p>Extract specific pages or split PDF into separate files.</p>
            </div>
            <ArrowRight className="card-arrow" size={20} />
          </SpotlightCard>
        </div>
      </section>

      {/* NEW: How It Works Section */}
      <section className="how-it-works-section animation-fade-in" style={{ animationDelay: '0.5s' }}>
        <div className="discovery-header-top">
          <h2>How It Works</h2>
          <p>Get professional results in three easy steps — all in your browser.</p>
        </div>
        <div className="how-steps-grid">
          <div className="how-step-card">
            <div className="step-number">1</div>
            <h3>Select Files</h3>
            <p>Choose your images, PDFs, or secondary data. We support almost all modern formats.</p>
          </div>
          <div className="how-step-card">
            <div className="step-number">2</div>
            <h3>Local Processing</h3>
            <p>Our intelligent engine processes your files directly on your device. No data ever leaves your computer.</p>
          </div>
          <div className="how-step-card">
            <div className="step-number">3</div>
            <h3>Instant Download</h3>
            <p>Get your files immediately. No waiting and no email needed.</p>
          </div>
        </div>
      </section>

      {/* NEW: Privacy Trust Section */}
      <section className="privacy-trust-section animation-fade-in">
        <div className="trust-content-box">
          <Zap size={48} color="var(--accent-primary)" style={{ marginBottom: '20px' }} />
          <h2>Stop Waiting for Server Uploads</h2>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '40px' }}>
            Process files at the speed of your hardware. By working entirely in your browser, BulkWizards bypasses slow server queues and restrictive usage limits, allowing you to convert hundreds of files instantly for free.
          </p>
          <div className="trust-features">
            <div className="trust-item">
              <Zap size={20} />
              <div>
                <h4>Zero Server Lag</h4>
                <p>No internet speed problems.</p>
              </div>
            </div>
            <div className="trust-item">
              <ShieldCheck size={20} />
              <div>
                <h4>No File Uploads</h4>
                <p>Your data stays private.</p>
              </div>
            </div>
            <div className="trust-item">
              <Cpu size={20} />
              <div>
                <h4>Local Computing</h4>
                <p>Fast work on your device.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: FAQ Section */}
      <section className="faq-section animation-fade-in">
        <div className="discovery-header-top">
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="faq-grid">
          {faqData.map((faq, index) => (
            <div 
              key={index} 
              className={`faq-card ${activeFaq === index ? 'active' : ''}`}
              onClick={() => toggleFaq(index)}
            >
              <div className="faq-header">
                <h3>{faq.question}</h3>
                <ChevronDown className="faq-icon" size={20} />
              </div>
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
};

export default Dashboard;
