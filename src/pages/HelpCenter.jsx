import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Search, ImageIcon, FileText, Minimize2, Frame, ArrowRightLeft, QrCode,
  Barcode, Key, Layers, Award, ImageMinus, Download, Smartphone, Droplets,
  ScanLine, ArrowRight, Printer, Merge, Scissors, ShieldCheck, Crop, Eraser,
  Link2, ChevronDown, ChevronRight, HelpCircle, Zap, Shield, Globe, Star
} from 'lucide-react';
import './HelpCenter.css';

// ─────────────────────────────────────────────────────────────────────────────
// DATA — every tool fully documented
// ─────────────────────────────────────────────────────────────────────────────
const TOOL_CATEGORIES = [
  {
    id: 'image-converters',
    label: 'Image Converters & Editors',
    icon: <ImageIcon size={22} />,
    color: '#3b82f6',
    tools: [
      {
        id: 'jpg-to-png',
        name: 'JPG to PNG Converter',
        path: '/convert-jpg-to-png-free-online',
        tagline: 'Convert JPG images to PNG instantly, for free',
        description:
          'The JPG to PNG Converter lets you transform JPEG photos into high-quality PNG files right inside your web browser — no software to download, no sign-up required. PNG files support transparent backgrounds and lossless compression, making them ideal for logos, icons, websites, and design work.',
        steps: [
          'Click "Upload Images" or drag and drop your JPG files onto the page.',
          'You can upload multiple files at once for batch conversion.',
          'Click "Convert All" and your PNG files will be ready in seconds.',
          'Download individual files or use "Download All as ZIP."',
        ],
        tips: [
          'PNG files are larger than JPG but keep all fine details perfectly.',
          'Choose PNG when your image needs a transparent background.',
          'All processing happens in your browser — your files are never sent to a server.',
        ],
        faqs: [
          { q: 'Is there a file size limit?', a: 'No hard limit, though very large files may take a few seconds longer depending on your device.' },
          { q: 'Do I lose quality converting JPG to PNG?', a: 'No. PNG is a lossless format, so the PNG version will have at least as much quality as the original JPG.' },
        ],
      },
      {
        id: 'png-to-jpg',
        name: 'PNG to JPG Converter',
        path: '/convert-png-to-jpg-free-online',
        tagline: 'Shrink PNG files into compact JPG without noticeable quality loss',
        description:
          'Convert PNG images to web-optimised JPG files in bulk. JPG files are much smaller than PNG, making them perfect for sharing on social media, uploading to websites, or sending by email. Choose your quality level (1–100) to balance file size against image sharpness.',
        steps: [
          'Upload one or more PNG files.',
          'Set your preferred quality level using the slider (85 is a great default).',
          'Click "Convert" to process all images at once.',
          'Download your JPG files individually or as a ZIP.',
        ],
        tips: [
          'Quality 80–90 gives the best balance of small file size and great-looking images.',
          'Transparent areas in your PNG will be filled with a white background in the JPG.',
        ],
        faqs: [
          { q: 'Will the transparent background be kept?', a: 'No. JPG does not support transparency; transparent areas are replaced with white.' },
        ],
      },
      {
        id: 'webp-to-png',
        name: 'WebP to PNG Converter',
        path: '/convert-webp-to-png-lossless-free',
        tagline: 'Turn modern WebP images into universally supported PNG',
        description:
          'WebP is a modern image format used by Google and many websites because it loads faster. However, not all apps and devices support WebP yet. This tool converts WebP files to standard PNG so you can use them anywhere — including in Word documents, PowerPoint, older image editors, and printing services.',
        steps: [
          'Drop your WebP files onto the converter.',
          'Click "Convert to PNG."',
          'Download your PNG files.',
        ],
        tips: [
          'Transparent WebP images keep their transparency in the PNG output.',
          'Great for saving images downloaded from websites that only offer WebP.',
        ],
        faqs: [
          { q: 'Does this work offline?', a: 'Yes! Once the page is loaded, conversion happens entirely in your browser without any internet connection needed.' },
        ],
      },
      {
        id: 'heic-to-jpg',
        name: 'HEIC to JPG Converter',
        path: '/convert-heic-to-jpg-iphone-free',
        tagline: 'Convert iPhone HEIC photos to JPG instantly on any device',
        description:
          'iPhones save photos in HEIC format by default because it makes files about half the size of JPG while keeping the same quality. Unfortunately, Windows PCs, many Android phones, and most websites do not support HEIC. This converter turns HEIC photos into universally compatible JPG files in seconds.',
        steps: [
          'Upload your HEIC photos (exported from iPhone or iCloud).',
          'Select your quality preference.',
          'Click "Convert" and download your JPG files.',
        ],
        tips: [
          'You can batch convert many photos at once.',
          'If emailing photos to someone on Windows, convert to JPG first.',
        ],
        faqs: [
          { q: 'Do I need to install anything?', a: 'No. Everything runs directly in your browser.' },
          { q: 'Where do my photos go?', a: 'Nowhere — they stay on your device the entire time.' },
        ],
      },
      {
        id: 'image-compressor',
        name: 'Bulk Image Compressor',
        path: '/compress-image-size-bulk-online-free',
        tagline: 'Reduce image file sizes by up to 90% without visible quality loss',
        description:
          'Upload multiple images at once and compress them in bulk with a single click. The compressor uses smart algorithms to strip unnecessary metadata and reduce file sizes dramatically while keeping the images looking sharp. Perfect for speeding up websites, saving storage space, and sharing images online.',
        steps: [
          'Upload one or many images (JPG, PNG, WebP supported).',
          'Adjust the quality slider if needed.',
          'Click "Compress All" and see the size savings instantly.',
          'Download individually or as a ZIP archive.',
        ],
        tips: [
          'Web images rarely need to be above 150 KB — this tool makes that easy.',
          'Compressing images speeds up your website and improves SEO rankings.',
        ],
        faqs: [
          { q: 'Can I compress more than 10 images at once?', a: 'Yes, there is no hard limit on how many images you can compress in one batch.' },
        ],
      },
      {
        id: 'resize-image',
        name: 'Bulk Image Resizer',
        path: '/resize-image-bulk-online-free-tool',
        tagline: 'Resize images to exact dimensions for any platform',
        description:
          'Resize one or many images to custom pixel dimensions or to preset sizes for popular platforms like Instagram, Twitter, Facebook, LinkedIn, and YouTube. Maintain the original aspect ratio automatically or choose to crop and fill. All resizing happens instantly in your browser.',
        steps: [
          'Upload your images.',
          'Enter the target width and height, or choose a platform preset.',
          'Toggle "Maintain Aspect Ratio" as needed.',
          'Click "Resize All" and download.',
        ],
        tips: [
          'Use platform presets to get the perfect dimensions for social media posts.',
          'Resizing large images before uploading to a website greatly improves page load speed.',
        ],
        faqs: [],
      },
      {
        id: 'image-cropper',
        name: 'Advanced Image Cropper',
        path: '/precision-image-cropper-online-free',
        tagline: 'Crop, rotate, and straighten images with pixel-perfect precision',
        description:
          'A professional-grade image cropping tool with guided aspect ratio overlays, rotation handles, and pixel-level cropping. Crop photos to perfect squares for Instagram, 16:9 for YouTube thumbnails, or any custom dimension. Supports keyboard shortcuts for power users.',
        steps: [
          'Upload your image.',
          'Drag the crop handles, or enter exact coordinates.',
          'Use the rotation slider to straighten the image.',
          'Click "Crop & Download."',
        ],
        tips: [
          'Use the rule-of-thirds grid overlay for better compositions.',
          'You can crop and re-crop without ever losing quality — no server upload needed.',
        ],
        faqs: [],
      },
      {
        id: 'face-blur',
        name: 'AI Face Blur & Privacy Tool',
        path: '/face-blur-privacy-tool-online',
        tagline: 'Automatically detect and blur faces to protect privacy in photos',
        description:
          'Using an on-device AI model (MediaPipe), this tool automatically detects human faces in any image and applies a smooth blur or pixelisation effect. No photo ever leaves your device. You can also add blur manually with freehand drawing or rectangular selection. Live before/after preview is included.',
        steps: [
          'Upload a photo containing faces.',
          'Toggle "Auto-Detect Faces" to let the AI find all faces automatically.',
          'Or draw blur areas manually using the Freehand or Rectangle tool.',
          'Adjust blur strength, then click "Apply & Download."',
        ],
        tips: [
          'Auto-detection works best on clear, front-facing faces.',
          'Use freehand drawing for eye regions, licence plates, or any custom area.',
          'The Live Preview window shows you the exact result before downloading.',
        ],
        faqs: [
          { q: 'Does the AI send my photos to the internet?', a: 'No. The AI model runs entirely on your device using your browser. No data is transmitted.' },
          { q: 'Can I blur licence plates?', a: 'Yes! Use the freehand draw or rectangle tool to manually select any area.' },
        ],
      },
      {
        id: 'bulk-bg-removal',
        name: 'Bulk Background Removal',
        path: '/bulk-background-remover-ai-free',
        tagline: 'Remove image backgrounds automatically with AI — completely free',
        description:
          'Remove the background from multiple photos at once using a powerful AI that runs directly in your browser. Get clean, transparent PNG cutouts perfect for product photography, profile pictures, graphic design, and e-commerce listings. No watermarks, no account needed.',
        steps: [
          'Upload one or many images.',
          'Click "Remove Background" — the AI processes them automatically.',
          'Preview each result and download as PNG with transparency.',
        ],
        tips: [
          'Works best with images that have a clear contrast between the subject and background.',
          'Download as PNG to keep the transparent background for design work.',
        ],
        faqs: [
          { q: 'What file types does it support?', a: 'JPG, PNG, and WebP are supported.' },
        ],
      },
      {
        id: 'document-scanner',
        name: 'OCR Document Scanner',
        path: '/free-ocr-document-scanner-online-ai',
        tagline: 'Extract text from images and scanned documents using AI',
        description:
          'Upload a photo of a document, receipt, handwritten note, or any image with text and this OCR (Optical Character Recognition) tool will extract all the readable text from it. The extracted text can be copied, edited, or downloaded. Works with multiple languages.',
        steps: [
          'Upload an image of a document or scan.',
          'Wait a moment for the OCR engine to analyse the image.',
          'Copy the extracted text or download it as a TXT file.',
        ],
        tips: [
          'Higher-resolution scans give more accurate text extraction.',
          'Works well with printed text; results may vary for handwriting.',
        ],
        faqs: [],
      },
    ],
  },
  {
    id: 'generators',
    label: 'Bulk File Generators',
    icon: <Award size={22} />,
    color: '#8b5cf6',
    tools: [
      {
        id: 'certificate-generator',
        name: 'Bulk Certificate Generator',
        path: '/bulk-certificate-generator-free-online',
        tagline: 'Design and print hundreds of personalised certificates from a CSV',
        description:
          'Create professional bulk certificates for courses, events, competitions, and training programmes. Upload a CSV file with names and custom data, design your certificate using the drag-and-drop editor (backgrounds, fonts, images, QR codes), and download all certificates as individual PDFs or images in one click.',
        steps: [
          'Choose a blank certificate or start from a background image.',
          'Add text boxes, images, and QR code fields using the editor.',
          'Upload your CSV file with participant names and any other data.',
          'Click "Generate All" and download a ZIP of all certificates.',
        ],
        tips: [
          'Use the "Preview" button to check how one certificate looks before generating all.',
          'You can add unique QR codes to each certificate from a CSV column.',
          'Export as PDF for highest quality printing.',
        ],
        faqs: [
          { q: 'How many certificates can I generate?', a: 'There is no limit — generate thousands at once. Processing happens in your browser.' },
          { q: 'Can I add my own background image?', a: 'Yes, upload any image or PDF as the certificate background.' },
        ],
      },
      {
        id: 'qr-generator',
        name: 'Bulk QR Code Generator',
        path: '/custom-qr-code-generator-free-online',
        tagline: 'Generate hundreds of unique QR codes from a list or CSV file',
        description:
          'Create QR codes for URLs, WiFi networks, contact cards (vCard), plain text, or email addresses. Upload a CSV to generate a unique QR code for each row, with custom colours, logo embedding, and multiple formats (SVG, PNG). Perfect for event badges, product labels, business cards, and marketing campaigns.',
        steps: [
          'Select what type of QR code to make (URL, text, WiFi, etc.).',
          'Enter your data or upload a CSV for bulk generation.',
          'Customise the colour, dot style, corner style, and logo.',
          'Download all QR codes as individual files or as a ZIP.',
        ],
        tips: [
          'SVG format gives the sharpest result when printing at large sizes.',
          'Always test your QR code with a phone before printing at scale.',
          'Higher error correction (H level) lets QR codes still work even if slightly damaged.',
        ],
        faqs: [
          { q: 'Can I put my logo in the centre of the QR code?', a: 'Yes, upload your logo when customising the QR code.' },
        ],
      },
      {
        id: 'barcode-generator',
        name: 'Bulk Barcode Generator',
        path: '/bulk-barcode-generator-online-free',
        tagline: 'Generate EAN-13, Code 128, and UPC barcodes in bulk',
        description:
          'Create retail-ready barcodes for product labels, inventory management, and logistics. Supports EAN-13, EAN-8, UPC-A, Code 128, Code 39, and more. Upload a CSV with product codes to generate hundreds of barcodes in seconds, each downloadable as PNG or SVG.',
        steps: [
          'Choose your barcode format (EAN-13, Code 128, etc.).',
          'Type codes manually or upload a CSV for bulk generation.',
          'Customise bar width, height, and whether to show the number below.',
          'Download all barcodes.',
        ],
        tips: [
          'Code 128 is the most flexible format and works for any alphanumeric string.',
          'EAN-13 is the standard for retail products sold in stores.',
          'Download as SVG for scalable, crisp printing at any size.',
        ],
        faqs: [],
      },
      {
        id: 'password-generator',
        name: 'Bulk Secure Password Generator',
        path: '/strong-password-generator-online-free',
        tagline: 'Generate hundreds of unique, strong passwords instantly',
        description:
          'Create highly secure random passwords or memorable passphrases (XKCD-style word sequences) in bulk. Features a live entropy/strength meter, customisable rules (length, uppercase, symbols, numbers), and bulk export to CSV or TXT. All generation happens client-side — passwords never leave your browser.',
        steps: [
          'Choose between Random Password or Memorable Passphrase mode.',
          'Set the password rules: length, allowed characters, number count.',
          'Set how many passwords to generate (e.g., 500).',
          'Click "Generate" and export to CSV or TXT.',
        ],
        tips: [
          'A passphrase like "correct-horse-battery-staple" is harder to crack than "P@ssw0rd." ',
          'The entropy meter shows you exactly how strong each password is.',
          'Generate and export to a password manager for best security.',
        ],
        faqs: [
          { q: 'Are the passwords stored anywhere?', a: 'No. They are generated and displayed only in your browser and cleared when you leave the page.' },
        ],
      },
      {
        id: 'image-print-sheet',
        name: 'Image Print Sheet Maker',
        path: '/bulk-image-print-sheet-generator-free',
        tagline: 'Arrange multiple images on A4, A3, or Letter-size print-ready sheets',
        description:
          'Upload photos and arrange them into a printable grid on standard paper sizes. Choose from various grid layouts (passport photos, 2x2, 4x4, custom). Download a print-ready PDF and send straight to your printer. Perfect for passport photos, ID photos, and printing thumbnail sheets.',
        steps: [
          'Upload your images.',
          'Choose your paper size (A4, A3, Letter) and grid layout.',
          'Adjust spacing and margins.',
          'Click "Generate PDF" and print.',
        ],
        tips: [
          'For passport photos, use the 35×45 mm preset grid.',
          'Print at 300 DPI for the sharpest results.',
        ],
        faqs: [],
      },
      {
        id: 'free-url-shortener',
        name: 'Advanced URL Shortener',
        path: '/advanced-free-url-shortener-with-bulk-api',
        tagline: 'Shorten, track, and manage links with custom aliases',
        description:
          'Create short, memorable links from long URLs. Supports custom aliases (e.g., bulkwizards.com/my-event), link expiry dates, and click analytics. Bulk shorten URLs from a CSV file. Great for marketing campaigns, event invitations, and sharing long links cleanly.',
        steps: [
          'Paste your long URL into the input box.',
          'Optional: enter a custom alias.',
          'Click "Shorten" and copy your short link.',
          'For bulk: upload a CSV of URLs and download a CSV of short links.',
        ],
        tips: [
          'Custom aliases are easier to remember and more professional in print materials.',
          'Check your link statistics from the dashboard to see how many people clicked.',
        ],
        faqs: [
          { q: 'Do shortened links expire?', a: 'By default, links are permanent. You can optionally set an expiry date.' },
        ],
      },
    ],
  },
  {
    id: 'pdf-tools',
    label: 'PDF Utilities',
    icon: <FileText size={22} />,
    color: '#ef4444',
    tools: [
      {
        id: 'pdf-to-jpg',
        name: 'PDF to JPG Converter',
        path: '/convert-pdf-to-jpg-images-online-free',
        tagline: 'Extract pages from a PDF as high-resolution JPG images',
        description:
          'Convert every page of a PDF document into a separate high-quality JPG image. Choose your output resolution (72, 150, or 300 DPI). Ideal for extracting images from reports, extracting slides from presentations, creating preview thumbnails, and sharing PDF content as images.',
        steps: [
          'Upload your PDF file.',
          'Select the resolution for the output images.',
          'Optionally choose which pages to convert.',
          'Click "Convert" and download all images or just the ones you need.',
        ],
        tips: [
          '300 DPI is perfect for printing; 72 DPI is best for screen and web use.',
          'All processing is done in your browser — even large PDFs are safe to use.',
        ],
        faqs: [
          { q: 'Is there a page limit?', a: 'No hard limit, though very large PDFs may take longer.' },
        ],
      },
      {
        id: 'image-to-pdf',
        name: 'Image to PDF Compiler',
        path: '/convert-images-to-pdf-bulk-online-free',
        tagline: 'Combine multiple images into a single PDF document',
        description:
          'Turn a collection of images (JPG, PNG, WebP) into a professionally arranged PDF document. Drag to reorder pages, choose paper size, set margins, and decide on page fit (fill page, fit within margins, original size). Perfect for compiling a photo book, portfolio, or scanned document pages.',
        steps: [
          'Upload all the images you want in your PDF.',
          'Drag and drop to re-order the pages.',
          'Choose paper size (A4, Letter, etc.) and margin settings.',
          'Click "Generate PDF" and download.',
        ],
        tips: [
          'Use "Fit to page" to ensure each image fills the full page.',
          'Great for scanning documents page by page with a phone camera and compiling them into a PDF.',
        ],
        faqs: [],
      },
      {
        id: 'compress-pdf',
        name: 'Offline PDF Compressor',
        path: '/compress-pdf-file-size-free-online',
        tagline: 'Reduce PDF file size significantly while keeping text sharp',
        description:
          'Compress PDF files to make them easier to email, upload, or store. The compressor reduces the resolution of embedded images and removes unnecessary metadata, often cutting file sizes by 50–80% while keeping text and vector graphics perfectly sharp. Works completely offline in your browser.',
        steps: [
          'Upload your PDF file.',
          'Choose a compression level (Low, Medium, High).',
          'Click "Compress" and download the smaller PDF.',
        ],
        tips: [
          '"Medium" compression is a great balance between size and quality for most documents.',
          '"High" compression is best for PDFs with lots of photos where some quality loss is acceptable.',
        ],
        faqs: [
          { q: 'Will my text be blurry after compression?', a: 'No. Text is vector-based and stays perfectly sharp at any compression level.' },
        ],
      },
      {
        id: 'merge-pdf',
        name: 'PDF Merge & Joiner',
        path: '/merge-multiple-pdf-files-online-free',
        tagline: 'Combine multiple PDF files into one with a custom page order',
        description:
          'Merge any number of PDF files into a single document. Drag the files into your preferred order, set page ranges to include from each file, and generate the merged PDF instantly. Ideal for combining chapters of a book, combining invoices, or assembling a complete report from sections.',
        steps: [
          'Upload two or more PDF files.',
          'Drag and drop to set the order.',
          'Optionally select specific page ranges from each file.',
          'Click "Merge" and download the combined PDF.',
        ],
        tips: [
          'You can merge PDFs with different page sizes — the tool normalises them automatically.',
        ],
        faqs: [],
      },
      {
        id: 'split-pdf',
        name: 'PDF Page Splitter',
        path: '/split-pdf-pages-online-free-tool',
        tagline: 'Extract specific pages or split a PDF into many smaller files',
        description:
          'Split a large PDF into individual pages, extract a specific range of pages, or divide it into equal parts. Great for sharing one chapter from a book, extracting a single form from a multi-page document, or splitting a bulk report into individual sections.',
        steps: [
          'Upload your PDF file.',
          'Choose how to split: by page ranges, every N pages, or extract all pages individually.',
          'Click "Split" and download the resulting files as a ZIP.',
        ],
        tips: [
          'Use page range extraction (e.g., pages 1–5) to share a specific section of a confidential document.',
        ],
        faqs: [
          { q: 'Can I extract a single page as a separate PDF?', a: 'Yes, set the page range to the single page you want and split.' },
        ],
      },
    ],
  },
];

const GENERAL_FAQS = [
  {
    q: 'Are all BulkWizards tools really free?',
    a: 'Yes. All tools on BulkWizards are 100% free to use with no hidden fees, no watermarks, and no sign-up required.',
  },
  {
    q: 'Do my files get uploaded to your servers?',
    a: 'No. Every single tool on BulkWizards processes your files directly in your web browser using JavaScript. Your files never leave your device and are never sent to any server.',
  },
  {
    q: 'Why does my browser use more memory when I process large files?',
    a: 'Because everything runs locally in your browser, your device\'s RAM and CPU do the work. For very large files, close other browser tabs to free up memory.',
  },
  {
    q: 'Which browsers are supported?',
    a: 'All modern browsers are supported: Google Chrome, Mozilla Firefox, Microsoft Edge, Apple Safari, and Brave. We recommend Chrome or Edge for the best performance with AI-powered tools.',
  },
  {
    q: 'Can I use BulkWizards on my phone?',
    a: 'Yes! The site is fully responsive and works on Android and iOS phones and tablets. Some tools that require heavy AI processing may be slower on older phones.',
  },
  {
    q: 'Is there a limit on how many files I can process?',
    a: 'There is no artificial file limit set by BulkWizards. The practical limit depends on your device\'s available memory and the size of your files.',
  },
  {
    q: 'My converted file looks different. Why?',
    a: 'Some format conversions involve trade-offs. For example, converting PNG (which supports transparency) to JPG will replace transparent areas with white. For the best results, read the tips section for each tool.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
const FaqItem = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`hc-faq-item ${open ? 'open' : ''}`} onClick={() => setOpen(o => !o)}>
      <div className="hc-faq-q">
        {q}
        {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
      </div>
      {open && <div className="hc-faq-a">{a}</div>}
    </div>
  );
};

const ToolCard = ({ tool }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`hc-tool-card ${open ? 'expanded' : ''}`}>
      <div className="hc-tool-header" onClick={() => setOpen(o => !o)}>
        <div className="hc-tool-title-block">
          <h3>{tool.name}</h3>
          <span className="hc-tool-tagline">{tool.tagline}</span>
        </div>
        <div className="hc-tool-header-actions">
          <Link to={tool.path} className="hc-tool-open-btn" onClick={e => e.stopPropagation()}>
            Open Tool <ArrowRight size={14} />
          </Link>
          <button className="hc-expand-btn" aria-label="expand">{open ? <ChevronDown size={20} /> : <ChevronRight size={20} />}</button>
        </div>
      </div>

      {open && (
        <div className="hc-tool-body">
          <p className="hc-tool-desc">{tool.description}</p>

          <div className="hc-tool-grid">
            <div className="hc-tool-section">
              <h4>How to use it</h4>
              <ol className="hc-steps">
                {tool.steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>

            {tool.tips.length > 0 && (
              <div className="hc-tool-section">
                <h4>Pro Tips</h4>
                <ul className="hc-tips">
                  {tool.tips.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>

          {tool.faqs.length > 0 && (
            <div className="hc-tool-faqs">
              <h4>Frequently Asked Questions</h4>
              {tool.faqs.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────
const HelpCenter = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const categoryRefs = useRef({});

  // Filter tools based on search query
  const filtered = query.trim()
    ? TOOL_CATEGORIES.map(cat => ({
        ...cat,
        tools: cat.tools.filter(
          t =>
            t.name.toLowerCase().includes(query.toLowerCase()) ||
            t.tagline.toLowerCase().includes(query.toLowerCase()) ||
            t.description.toLowerCase().includes(query.toLowerCase())
        ),
      })).filter(cat => cat.tools.length > 0)
    : TOOL_CATEGORIES;

  const scrollToCategory = (id) => {
    categoryRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveCategory(id);
  };

  return (
    <>
      <Helmet>
        <title>BulkWizards Help Center — Guides, Tips & Support for Our Tools</title>
        <meta
          name="description"
          content="Access comprehensive guides, expert tips, and support documentation for all BulkWizards tools. Learn how to optimize your bulk file processing workflows for free."
        />
        <meta
          name="keywords"
          content="bulkwizards help center, tool documentation, free online tool guides, bulk processing support, how to use bulk tools"
        />
        <link rel="canonical" href="https://bulkwizards.com/help" />
      </Helmet>

      <div className="hc-page">

        {/* ── Hero ── */}
        <section className="hc-hero">
          <div className="hc-hero-badge"><HelpCircle size={16} /> Help Center</div>
          <h1>Everything you need to know about <span className="hc-gradient-text">BulkWizards</span></h1>
          <p>Simple, clear guides for all our free online tools. No technical knowledge required.</p>

          <div className="hc-search-wrap">
            <Search size={20} className="hc-search-icon" />
            <input
              type="text"
              placeholder="Search for a tool or feature… e.g. 'compress PDF' or 'watermark'"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Search help articles"
            />
            {query && <button className="hc-search-clear" onClick={() => setQuery('')}>✕</button>}
          </div>

          {/* Trust badges */}
          <div className="hc-trust-row">
            <span><Shield size={15} /> 100% Private — files stay on your device</span>
            <span><Zap size={15} /> All tools are completely free</span>
            <span><Globe size={15} /> Works in any modern browser</span>
            <span><Star size={15} /> No sign-up required</span>
          </div>
        </section>

        {/* ── Category nav (only when not searching) ── */}
        {!query && (
          <nav className="hc-cat-nav">
            {TOOL_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`hc-cat-btn ${activeCategory === cat.id ? 'active' : ''}`}
                style={{ '--cat-color': cat.color }}
                onClick={() => scrollToCategory(cat.id)}
              >
                {cat.icon}
                {cat.label}
              </button>
            ))}
          </nav>
        )}

        {/* ── Tool sections ── */}
        <div className="hc-content">
          {filtered.length === 0 && (
            <div className="hc-empty">
              <HelpCircle size={48} />
              <h2>No results for "{query}"</h2>
              <p>Try different keywords, or <button className="hc-link-btn" onClick={() => setQuery('')}>browse all tools</button>.</p>
            </div>
          )}

          {filtered.map(cat => (
            <section
              key={cat.id}
              className="hc-category"
              ref={el => { categoryRefs.current[cat.id] = el; }}
            >
              <div className="hc-cat-heading" style={{ '--cat-color': cat.color }}>
                <span className="hc-cat-icon">{cat.icon}</span>
                <h2>{cat.label}</h2>
                <span className="hc-cat-count">{cat.tools.length} tools</span>
              </div>

              <div className="hc-tools-list">
                {cat.tools.map(tool => <ToolCard key={tool.id} tool={tool} />)}
              </div>
            </section>
          ))}
        </div>

        {/* ── General FAQ ── */}
        {!query && (
          <section className="hc-general-faq">
            <h2>General FAQ</h2>
            <p className="hc-section-sub">Common questions about how BulkWizards works</p>
            <div className="hc-faq-list">
              {GENERAL_FAQS.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} />)}
            </div>
          </section>
        )}

        {/* ── Still need help? ── */}
        <section className="hc-cta">
          <div className="hc-cta-inner">
            <h2>Still need help?</h2>
            <p>Our support team replies within 24 hours.</p>
            <Link to="/contact" className="hc-cta-btn">Contact Support <ArrowRight size={18} /></Link>
          </div>
        </section>
      </div>
    </>
  );
};

export default HelpCenter;
