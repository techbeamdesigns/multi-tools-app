import { useLocation, Link } from 'react-router-dom';
import { ImageIcon, FileText, Minimize2, Frame, ArrowRightLeft, QrCode, Barcode, Key, Layers, Award, Download, Smartphone, Droplets, ScanLine, Printer, Merge, Scissors } from 'lucide-react';
import './RelatedTools.css';

const ALL_TOOLS = [
  { id: 'certificate-generator', path: '/bulk-certificate-generator-free-online', title: 'Certificate Generator', desc: 'Bulk generate stunning vector certificates', icon: Award, category: 'generators' },
  { id: 'qr-generator', path: '/custom-qr-code-generator-free-online', title: 'QR Code Generator', desc: 'Custom styled QR codes', icon: QrCode, category: 'generators' },
  { id: 'password-generator', path: '/strong-password-generator-online-free', title: 'Password Generator', desc: 'Secure & memorable passwords', icon: Key, category: 'generators' },
  { id: 'barcode-generator', path: '/bulk-barcode-generator-online-free', title: 'Barcode Maker', desc: 'Generate EAN/CODE128', icon: Barcode, category: 'generators' },
  { id: 'jpg-to-png', path: '/convert-jpg-to-png-free-online', title: 'JPG to PNG', desc: 'Convert JPG to PNG quickly', icon: ImageIcon, category: 'image' },
  { id: 'png-to-jpg', path: '/convert-png-to-jpg-free-online', title: 'PNG to JPG', desc: 'Convert PNG to JPG fast', icon: ArrowRightLeft, category: 'image' },
  { id: 'webp-to-png', path: '/convert-webp-to-png-lossless-free', title: 'WebP to PNG', desc: 'Convert WebP to PNG', icon: Download, category: 'image' },
  { id: 'heic-to-jpg', path: '/convert-heic-to-jpg-iphone-free', title: 'HEIC to JPG', desc: 'Convert HEIC formats', icon: Smartphone, category: 'image' },
  { id: 'document-scanner', path: '/free-ocr-document-scanner-online-ai', title: 'OCR Scanner', desc: 'Extract text from pictures', icon: ScanLine, category: 'image' },
  { id: 'image-compressor', path: '/compress-image-size-bulk-online-free', title: 'Compress Image', desc: 'Reduce file size efficiently', icon: Minimize2, category: 'image' },
  { id: 'resize-image', path: '/resize-image-bulk-online-free-tool', title: 'Resize Image', desc: 'Scale image dimensions', icon: Frame, category: 'image' },
  { id: 'image-to-pdf', path: '/convert-images-to-pdf-bulk-online-free', title: 'Image to PDF', desc: 'Convert images to a PDF', icon: FileText, category: 'pdf' },
  { id: 'pdf-to-jpg', path: '/convert-pdf-to-jpg-images-online-free', title: 'PDF to JPG', desc: 'Extract JPGs from a PDF', icon: FileText, category: 'pdf' },
  { id: 'compress-pdf', path: '/compress-pdf-file-size-free-online', title: 'Compress PDF', desc: 'Reduce PDF document sizes', icon: Minimize2, category: 'pdf' },
  { id: 'image-print-sheet', path: '/bulk-image-print-sheet-generator-free', title: 'Image Print Sheet', desc: 'Auto-layout images for printing', icon: Printer, category: 'generators' },
  { id: 'merge-pdf', path: '/merge-multiple-pdf-files-online-free', title: 'Merge PDF', desc: 'Combine multiple PDFs', icon: Merge, category: 'pdf' },
  { id: 'split-pdf', path: '/split-pdf-pages-online-free-tool', title: 'Split PDF', desc: 'Extract or split pages', icon: Scissors, category: 'pdf' }
];

const NON_TOOL_PATHS = ['/', '/about-us', '/privacy-policy', '/terms-conditions', '/contact'];

const RelatedTools = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  // Don't show on non-tool pages
  if (NON_TOOL_PATHS.includes(currentPath)) {
    return null;
  }

  // Find current tool
  const currentTool = ALL_TOOLS.find(t => t.path === currentPath);
  
  // Logic for finding related tools
  let related = [];
  
  if (currentTool) {
    // 1. Prioritize tools in the same category
    related = ALL_TOOLS.filter(t => t.category === currentTool.category && t.path !== currentPath);
    // Shuffle same category tools
    related = related.sort(() => 0.5 - Math.random());
    
    // 2. If not enough from same category, fill with random tools from other categories
    if (related.length < 4) {
      const otherTools = ALL_TOOLS.filter(t => t.category !== currentTool.category && t.path !== currentPath).sort(() => 0.5 - Math.random());
      related = [...related, ...otherTools];
    }
  } else {
    // If somehow a tool page isn't in the list, just show top 4 random tools
    related = [...ALL_TOOLS].sort(() => 0.5 - Math.random());
  }

  // Limit to exactly 4 distinct recommendations
  const recommendations = related.slice(0, 4);

  return (
    <div className="related-tools-section animation-fade-in">
      <div className="related-tools-header">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: 'var(--text-primary)' }}>Similar Tools You Might Like</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Explore other powerful tools we offer below—100% free and local.</p>
      </div>
      
      <div className="related-bento-grid">
        {recommendations.map((tool) => {
          const IconComponent = tool.icon;
          return (
            <Link to={tool.path} key={tool.id} className="bento-item bento-related-card">
              <div className="bento-content">
                <div className="bento-icon-lg" style={{ marginBottom: '15px' }}>
                  <IconComponent size={32} />
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '5px' }}>{tool.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{tool.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default RelatedTools;
