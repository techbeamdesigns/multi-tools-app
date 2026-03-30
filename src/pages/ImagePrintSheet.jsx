import { useState, useRef, useEffect } from 'react';
import ToolSEO from '../components/ToolSEO';
import { Upload, X, Download, Printer, Settings, GripVertical, Image as ImageIcon, Layout as LayoutIcon, Maximize2, CheckLine, AlertCircle, Loader2, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { jsPDF } from 'jspdf';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';

const PAGE_SIZES = {
  'A4': { width: 210, height: 297 },
  'A3': { width: 297, height: 420 },
  'Letter': { width: 215.9, height: 279.4 },
  'Legal': { width: 215.9, height: 355.6 }
};

const ImagePrintSheet = () => {
  const [images, setImages] = useState([]);
  const [config, setConfig] = useState({
    pageSize: 'A4',
    customWidth: 210,
    customHeight: 297,
    orientation: 'portrait',
    layoutMode: 'auto',
    rows: 4,
    cols: 3,
    marginMM: 10,
    spacingMM: 5,
    fitMode: 'fit', // 'fit', 'fill', 'stretch'
    showGuides: true,
    showBorders: false,
    showFilenames: false,
    autoFill: false
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewPages, setPreviewPages] = useState([]);
  
  const fileInputRef = useRef(null);
  const previewCanvasRef = useRef(null);

  const handleUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (id) => {
    setImages(prev => {
      const filtered = prev.filter(img => img.id !== id);
      // Revoke the object URL to avoid memory leaks
      const removed = prev.find(img => img.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      return filtered;
    });
  };

  const getPageDimensions = () => {
    let { width, height } = config.pageSize === 'Custom' 
      ? { width: config.customWidth, height: config.customHeight }
      : PAGE_SIZES[config.pageSize];
    
    if (config.orientation === 'landscape') {
      [width, height] = [height, width];
    }
    return { width, height };
  };

  const calculateLayout = (pageWidth, pageHeight) => {
    const { marginMM, spacingMM, layoutMode, rows: manualRows, cols: manualCols, autoFill } = config;
    const usableWidth = pageWidth - (marginMM * 2);
    const usableHeight = pageHeight - (marginMM * 2);

    let rows, cols;
    if (layoutMode === 'grid') {
      rows = manualRows;
      cols = manualCols;
    } else {
      // Auto-fit: calculate optimal rows/cols based on average aspect ratio or simple square bias
      // For now, let's use a simpler approach: try to find a balanced grid
      const count = images.length;
      if (count <= 1) { rows = 1; cols = 1; }
      else if (count <= 2) { rows = 1; cols = 2; }
      else if (count <= 4) { rows = 2; cols = 2; }
      else if (count <= 6) { rows = 3; cols = 2; }
      else if (count <= 9) { rows = 3; cols = 3; }
      else if (count <= 12) { rows = 4; cols = 3; }
      else { rows = 5; cols = 4; } // Default auto limit per page
    }

    const cellWidth = (usableWidth - (spacingMM * (cols - 1))) / cols;
    const cellHeight = (usableHeight - (spacingMM * (rows - 1))) / rows;

    return { rows, cols, cellWidth, cellHeight };
  };

  const getImageData = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.readAsDataURL(file);
    });
  };

  const loadImage = (src) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.src = src;
    });
  };

  const drawImageInRect = (ctx, img, x, y, w, h, fitMode) => {
    const imgAspect = img.width / img.height;
    const rectAspect = w / h;

    let drawW, drawH, drawX, drawY;

    if (fitMode === 'stretch') {
      ctx.drawImage(img, x, y, w, h);
    } else if (fitMode === 'fit') {
      if (imgAspect > rectAspect) {
        drawW = w;
        drawH = w / imgAspect;
      } else {
        drawH = h;
        drawW = h * imgAspect;
      }
      drawX = x + (w - drawW) / 2;
      drawY = y + (h - drawH) / 2;
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    } else if (fitMode === 'fill') {
      // Crop logic
      let srcX, srcY, srcW, srcH;
      if (imgAspect > rectAspect) {
        srcH = img.height;
        srcW = img.height * rectAspect;
        srcX = (img.width - srcW) / 2;
        srcY = 0;
      } else {
        srcW = img.width;
        srcH = img.width / rectAspect;
        srcX = 0;
        srcY = (img.height - srcH) / 2;
      }
      ctx.drawImage(img, srcX, srcY, srcW, srcH, x, y, w, h);
    }
  };

  const generatePDF = async () => {
    if (images.length === 0) return;
    setIsGenerating(true);
    
    try {
      const { width, height } = getPageDimensions();
      const { rows, cols, cellWidth, cellHeight } = calculateLayout(width, height);
      const { marginMM, spacingMM, fitMode, showGuides, showBorders, showFilenames, autoFill } = config;

      const doc = new jsPDF({
        orientation: config.orientation,
        unit: 'mm',
        format: [width, height]
      });

      const itemsPerPage = rows * cols;
      const displayItems = autoFill ? Array(Math.max(images.length, itemsPerPage)).fill(null).map((_, i) => images[i % images.length]) : images;
      const totalPages = Math.ceil(displayItems.length / itemsPerPage);

      for (let p = 0; p < totalPages; p++) {
        if (p > 0) doc.addPage([width, height], config.orientation);

        for (let i = 0; i < itemsPerPage; i++) {
          const itemIdx = p * itemsPerPage + i;
          if (itemIdx >= displayItems.length) break;

          const item = displayItems[itemIdx];
          const col = i % cols;
          const row = Math.floor(i / cols);

          const x = marginMM + (col * (cellWidth + spacingMM));
          const y = marginMM + (row * (cellHeight + spacingMM));

          // Draw Border if enabled
          if (showBorders) {
            doc.setDrawColor(200);
            doc.rect(x, y, cellWidth, cellHeight);
          }

          // Draw Image
          const imgData = await getImageData(item.file);
          const img = await loadImage(imgData);
          
          // Calculate drawing rect inside cell
          let drawW, drawH, drawX, drawY;
          const imgAspect = img.width / img.height;
          const cellAspect = cellWidth / cellHeight;

          if (fitMode === 'stretch') {
            doc.addImage(imgData, 'JPEG', x, y, cellWidth, cellHeight, undefined, 'FAST');
          } else if (fitMode === 'fit') {
            if (imgAspect > cellAspect) {
              drawW = cellWidth;
              drawH = cellWidth / imgAspect;
            } else {
              drawH = cellHeight;
              drawW = cellHeight * imgAspect;
            }
            drawX = x + (cellWidth - drawW) / 2;
            drawY = y + (cellHeight - drawH) / 2;
            doc.addImage(imgData, 'JPEG', drawX, drawY, drawW, drawH, undefined, 'FAST');
          } else if (fitMode === 'fill') {
            // jsPDF doesn't have a direct crop drawImage like Canvas, so we use a temp canvas
            const tempCanvas = document.createElement('canvas');
            const tCtx = tempCanvas.getContext('2d');
            tempCanvas.width = 1000; // Resolution
            tempCanvas.height = 1000 / cellAspect;
            drawImageInRect(tCtx, img, 0, 0, tempCanvas.width, tempCanvas.height, 'fill');
            doc.addImage(tempCanvas.toDataURL('image/jpeg', 0.95), 'JPEG', x, y, cellWidth, cellHeight, undefined, 'FAST');
          }

          if (showFilenames) {
            doc.setFontSize(6);
            doc.text(item.name, x, y + cellHeight + 2);
          }

          if (showGuides) {
            doc.setDrawColor(220);
            doc.setLineWidth(0.1);
            // Simple tick marks
            doc.line(x - 2, y, x + 2, y);
            doc.line(x, y - 2, x, y + 2);
          }
        }
      }

      doc.save('PrintSheet_BulkWizards.pdf');
    } catch (e) {
      console.error(e);
      alert("Error generating PDF. Please try with fewer images or check image formats.");
    }
    setIsGenerating(false);
  };

  useEffect(() => {
    const updatePreview = async () => {
        const canvas = previewCanvasRef.current;
        if (!canvas || images.length === 0) return;

        const ctx = canvas.getContext('2d');
        const { width, height } = getPageDimensions();
        const { rows, cols, cellWidth, cellHeight } = calculateLayout(width, height);
        const { marginMM, spacingMM, fitMode, showGuides, showBorders, autoFill } = config;

        // Set canvas resolution for preview (e.g., 2 pixels per mm)
        const scale = 2;
        canvas.width = width * scale;
        canvas.height = height * scale;

        // Clear and Draw Page Background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const itemsPerPage = rows * cols;
        const displayItems = autoFill ? Array(Math.max(images.length, itemsPerPage)).fill(null).map((_, i) => images[i % images.length]) : images;

        // Only preview the first page
        for (let i = 0; i < itemsPerPage; i++) {
          if (i >= displayItems.length) break;
          const item = displayItems[i];
          const col = i % cols;
          const row = Math.floor(i / cols);

          const x = (marginMM + (col * (cellWidth + spacingMM))) * scale;
          const y = (marginMM + (row * (cellHeight + spacingMM))) * scale;
          const cw = cellWidth * scale;
          const ch = cellHeight * scale;

          if (showBorders) {
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, cw, ch);
          }

          try {
            const img = await loadImage(item.previewUrl);
            drawImageInRect(ctx, img, x, y, cw, ch, fitMode);
          } catch (e) {
            ctx.fillStyle = '#f1f5f9';
            ctx.fillRect(x, y, cw, ch);
          }

          if (showGuides) {
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 0.5;
            // Draw simple crop marks
            ctx.beginPath();
            ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
            ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
            ctx.stroke();
          }
        }
    };

    updatePreview();
  }, [images, config]);

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Image Print Sheet"
        slug="bulk-image-print-sheet-generator-free"
        title="Bulk Image Print Sheet Generator Free — Arrange Photos PDF"
        description="Arrange multiple images onto A4, Letter, or custom pages for professional printing. 100% free, offline secure sheet maker with custom grid layouts."
        keywords="bulk image print sheet generator, arrange photos on pdf free, photo contact sheet maker, multiple images one page printer, free print sheet tool"
        category="Generator Tools"
        faqs={[
          { q: 'Can I choose different paper sizes?', a: 'Yes. We support A4, A3, Letter, Legal, and custom dimensions in both portrait and landscape orientations.' },
          { q: 'Is it possible to add borders or names?', a: 'Absolutely. You can toggle borders, cutting guides, and even print filenames below each image for easy indexing.' },
        ]}
      />

      <ToolHeader 
        title="Bulk Image Print Sheet Generator Free"
        description="Instantly arrange hundreds of images onto standard paper sizes for high-res printing. Optimize layouts and spacing for free with total privacy."
        category="generator"
        features={[
          { icon: <LayoutIcon size={18} />, title: "Smart Layout", desc: "Auto-arrange images perfectly" },
          { icon: <Printer size={18} />, title: "Print Ready", desc: "High-resolution PDF output" },
          { icon: <ShieldCheck size={18} />, title: "Private", desc: "Works entirely in your browser" }
        ]}
      />

      <div className="tool-workspace glass-effect">

        <div className="tool-container-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 400px) 1fr', gap: '30px' }}>
          {/* Controls Section */}
          <aside className="tool-sidebar glass-effect" style={{ padding: '25px', borderRadius: '16px', background: 'var(--bg-800)', border: '1px solid var(--stroke)' }}>
            <div className="sidebar-section" style={{ marginBottom: '30px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: 'var(--text-primary)' }}><Upload size={18} color="var(--accent-primary)" /> Step 1: Upload Images</h3>
              <div
                className="drop-zone"
                onClick={() => fileInputRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('active'); }}
                onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('active'); }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove('active');
                  const files = Array.from(e.dataTransfer.files);
                  handleUpload({ target: { files } });
                }}
                style={{
                  border: '2px dashed var(--stroke)',
                  borderRadius: '12px',
                  padding: '30px 20px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  background: 'var(--bg-900)'
                }}
              >
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleUpload}
                  style={{ display: 'none' }}
                />
                <ImageIcon size={40} style={{ marginBottom: '10px', opacity: 0.6 }} />
                <p style={{ fontSize: '0.95rem', fontWeight: 500, marginBottom: '5px' }}>Drop your images here</p>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>JPG, PNG, WebP (Max 50 images recommended)</span>
              </div>

              {images.length > 0 && (
                <div className="image-thumbs-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '10px', marginTop: '15px', maxHeight: '150px', overflowY: 'auto', padding: '5px' }}>
                  {images.map(img => (
                    <div key={img.id} className="thumb-item" style={{ position: 'relative', height: '60px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--stroke)' }}>
                      <img src={img.previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button
                        onClick={() => removeImage(img.id)}
                        style={{ position: 'absolute', top: '2px', right: '2px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                      ><X size={10} /></button>
                    </div>
                  ))}
                  <button
                    onClick={() => setImages([])}
                    style={{ background: 'none', border: '1px dashed var(--error)', color: 'var(--error)', borderRadius: '6px', fontSize: '0.75rem', height: '60px', cursor: 'pointer' }}
                  >Clear All</button>
                </div>
              )}
            </div>

            <div className="sidebar-section" style={{ marginBottom: '30px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: 'var(--text-primary)' }}><Settings size={18} color="var(--accent-primary)" /> Step 2: Page Setup</h3>
              <div className="control-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>Paper Size</label>
                <select
                  value={config.pageSize}
                  onChange={(e) => setConfig({...config, pageSize: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', fontSize: '0.9rem', background: '#fff' }}
                >
                  <option value="A4">A4 (210 x 297mm)</option>
                  <option value="A3">A3 (297 x 420mm)</option>
                  <option value="Letter">Letter (8.5" x 11")</option>
                  <option value="Legal">Legal (8.5" x 14")</option>
                  <option value="Custom">Custom Size (mm)</option>
                </select>
              </div>

              {config.pageSize === 'Custom' && (
                <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                   <div style={{ flex: 1 }}>
                     <label style={{ fontSize: '0.8rem' }}>Width (mm)</label>
                     <input type="number" value={config.customWidth} onChange={(e) => setConfig({...config, customWidth: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                   </div>
                   <div style={{ flex: 1 }}>
                     <label style={{ fontSize: '0.8rem' }}>Height (mm)</label>
                     <input type="number" value={config.customHeight} onChange={(e) => setConfig({...config, customHeight: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                   </div>
                </div>
              )}

              <div className="control-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '8px', color: 'var(--text-secondary)' }}>Orientation</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                   <button
                     className={config.orientation === 'portrait' ? 'btn-toggle active' : 'btn-toggle'}
                     onClick={() => setConfig({...config, orientation: 'portrait'})}
                     style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', cursor: 'pointer', background: config.orientation === 'portrait' ? 'var(--accent-primary)' : '#fff', color: config.orientation === 'portrait' ? '#fff' : 'inherit' }}
                   >Portrait</button>
                   <button
                     className={config.orientation === 'landscape' ? 'btn-toggle active' : 'btn-toggle'}
                     onClick={() => setConfig({...config, orientation: 'landscape'})}
                     style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', cursor: 'pointer', background: config.orientation === 'landscape' ? 'var(--accent-primary)' : '#fff', color: config.orientation === 'landscape' ? '#fff' : 'inherit' }}
                   >Landscape</button>
                </div>
              </div>
            </div>

            <div className="sidebar-section" style={{ marginBottom: '30px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', color: 'var(--text-primary)' }}><LayoutIcon size={18} color="var(--accent-primary)" /> Step 3: Layout Settings</h3>
              <div className="control-group" style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>Layout Mode</label>
                <select
                  value={config.layoutMode}
                  onChange={(e) => setConfig({...config, layoutMode: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', fontSize: '0.9rem', background: '#fff' }}
                >
                  <option value="auto">Auto-Fit (Calculate optimal density)</option>
                  <option value="grid">Manual Grid (Fixed Rows/Cols)</option>
                </select>
              </div>

              {config.layoutMode === 'grid' && (
                <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem' }}>Rows</label>
                    <input type="number" min="1" max="20" value={config.rows} onChange={(e) => setConfig({...config, rows: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem' }}>Columns</label>
                    <input type="number" min="1" max="20" value={config.cols} onChange={(e) => setConfig({...config, cols: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.8rem' }}>Margins (mm)</label>
                  <input type="number" value={config.marginMM} onChange={(e) => setConfig({...config, marginMM: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.8rem' }}>Spacing (mm)</label>
                  <input type="number" value={config.spacingMM} onChange={(e) => setConfig({...config, spacingMM: Number(e.target.value)})} style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)' }}/>
                </div>
              </div>

              <div className="control-group" style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>Image Fitting</label>
                <select
                  value={config.fitMode}
                  onChange={(e) => setConfig({...config, fitMode: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', fontSize: '0.9rem', background: '#fff' }}
                >
                  <option value="fit">Fit Entire Image (Scale to fit)</option>
                  <option value="fill">Fill & Crop (No white spaces)</option>
                  <option value="stretch">Stretch to Cell (Ignore ratio)</option>
                </select>
              </div>

              <div className="checkbox-stack" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                 <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                   <input type="checkbox" checked={config.showGuides} onChange={(e) => setConfig({...config, showGuides: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}/>
                   <span>Show Cutting Guides</span>
                 </label>
                 <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                   <input type="checkbox" checked={config.showBorders} onChange={(e) => setConfig({...config, showBorders: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}/>
                   <span>Draw Borders Around Images</span>
                 </label>
                 <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                   <input type="checkbox" checked={config.showFilenames} onChange={(e) => setConfig({...config, showFilenames: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}/>
                   <span>Print Filenames (Small label)</span>
                 </label>
                 <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                   <input type="checkbox" checked={config.autoFill} onChange={(e) => setConfig({...config, autoFill: e.target.checked})} style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}/>
                   <span>Auto-Fill Page (Repeat images)</span>
                 </label>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={generatePDF}
              disabled={images.length === 0 || isGenerating}
              style={{ width: '100%', padding: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', fontSize: '1rem', fontWeight: 600 }}
            >
              {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
              {isGenerating ? "Generating PDF..." : "Generate Print-Ready PDF"}
            </button>
          </aside>

          {/* Preview Section */}
          <main className="tool-main" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="preview-canvas-container glass-effect" style={{ flex: 1, background: 'var(--bg-700)', borderRadius: '16px', border: '1px solid var(--stroke)', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px', overflow: 'hidden', padding: '40px' }}>
              {images.length === 0 ? (
                <div className="empty-preview" style={{ textAlign: 'center', opacity: 0.5 }}>
                   <Printer size={64} style={{ marginBottom: '15px' }} />
                   <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>Step 1: Upload your images</p>
                   <p style={{ fontSize: '0.9rem' }}>The live preview will appear here automatically.</p>
                </div>
              ) : (
                <div style={{ position: 'relative', maxWidth: '100%', maxHeight: '100%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', overflow: 'auto' }}>
                    <canvas ref={previewCanvasRef} style={{ background: '#fff', maxWidth: '100%', height: 'auto', display: 'block' }} />
                    <div style={{ position: 'absolute', bottom: '-30px', left: 0, width: '100%', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Live Preview (Page 1) • {config.pageSize} {config.orientation}
                    </div>
                </div>
              )}
            </div>

            <div className="info-cards-row" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                <div style={{ padding: '15px', borderRadius: '12px', background: 'rgba(52, 211, 153, 0.1)', border: '1px solid rgba(52, 211, 153, 0.2)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <CheckLine size={18} color="#059669" />
                    <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#059669', marginBottom: '2px' }}>High Fidelity PDF</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Generated at 100% resolution for sharp results.</p>
                    </div>
                </div>
                <div style={{ padding: '15px', borderRadius: '12px', background: 'var(--bg-800)', border: '1px solid var(--stroke)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <AlertCircle size={18} color="var(--accent-primary)" />
                    <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Total Privacy</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Running locally. No data leaves your computer.</p>
                    </div>
                </div>
                <div style={{ padding: '15px', borderRadius: '12px', background: 'var(--bg-800)', border: '1px solid var(--stroke)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                    <LayoutIcon size={18} color="var(--accent-primary)" />
                    <div>
                        <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>Multi-page Support</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Automatically adds pages for extra images.</p>
                    </div>
                </div>
            </div>
          </main>
        </div>
      </div>

      <HowToUse steps={[
        { icon: <ImageIcon size={24} />, title: 'Upload Your Photos', desc: 'Drag and drop or click to upload your images. You can upload many photos at once — they will be placed automatically onto pages.' },
        { icon: <Settings size={24} />, title: 'Set Paper Size and Layout', desc: 'Choose A4, Letter, or a custom size. Switch between Portrait or Landscape. Use Auto-Fit or set a custom grid with exact rows and columns.' },
        { icon: <Printer size={24} />, title: 'Generate and Print', desc: 'See a live preview on the right, then click "Generate Print-Ready PDF" to download it. Open in any PDF viewer and print!' }
      ]} />

      <SeoContent 
        title="Arrange Images for Printing with Ease"
        content="Forget struggling with complex photo editing software just to get multiple product pictures or headshots onto one page. Our bulk image print sheet maker lets you simply drag and drop your photos, choose a standard page format like A4 or Letter, and let the smart auto-layout handle the rest. Instantly download a print-ready PDF perfectly sized for your printer, 100% free of charge."
        sections={[
          {
            title: "Offline Privacy",
            content: "Whether you're organizing confidential business documents, student headshots, or private family photos, security matters. Unlike online services that upload your images to cloud servers, this tool generates the PDF layout entirely within your device's browser memory. Enjoy total privacy and maximum speed with absolutely zero server uploads."
          },
          {
            title: "Advanced Layout Features",
            content: "We provide full control over the final printed result. Toggle cutting guides for easy trimming with a guillotine, add subtle borders to separate distinct visuals, or automatically include file names underneath each picture for indexing contact sheets. Tweak the mm spacing and margins to get every millimeter out of your printer’s usable area."
          }
        ]}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .drop-zone.active { border-color: var(--accent-primary) !important; background: rgba(37, 99, 235, 0.05) !important; }
        .btn-toggle:hover { border-color: var(--accent-primary) !important; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .thumb-item:hover button { display: flex !important; }
      `}} />
    </div>
  );
};

export default ImagePrintSheet;
