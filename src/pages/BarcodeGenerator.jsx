import { useState, useRef, useEffect } from 'react';
import { Download, Barcode as BarcodeIcon, Settings, List, Loader2, FileUp, Printer, Eye, FileCheck, Layers, Type, PaintBucket } from 'lucide-react';
import Barcode from 'react-barcode';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';
import Papa from 'papaparse';
import { generatePrintReadyPDF, previewFirstPage, generateTestPage } from '../utils/barcode-pdf/barcodePrintPDF';

const BarcodeGenerator = () => {
  const [inputData, setInputData] = useState('CODE-A-123\nCODE-B-456\nCODE-C-789');
  const [format, setFormat] = useState('CODE128');
  const [lineColor, setLineColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [width, setWidth] = useState(2);
  const [height, setHeight] = useState(100);
  const [displayValue, setDisplayValue] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('input'); // input, style, export
  
  // Auto-Generation State
  const [autoCount, setAutoCount] = useState(50);
  const [autoPrefix, setAutoPrefix] = useState('CODE-');
  const [autoMode, setAutoMode] = useState('sequential'); // 'sequential' or 'random'

  // PDF Export State
  const [pdfConfig, setPdfConfig] = useState({
    page: { format: 'A4', orientation: 'portrait', widthMM: 210, heightMM: 297 },
    layout: { mode: 'rowsCols', rows: 8, cols: 4, labelWidthMM: 40, labelHeightMM: 20, gutterMM: 4, paddingMM: 2 },
    margins: { marginMM: 10, bleedMM: 3 },
    options: { dpi: 300, vectorPreferred: true, addCropMarks: true, showHumanReadable: true, quietZoneMM: 2 }
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  
  const hiddenContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  const getValidLines = () => {
      return inputData.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
      Papa.parse(file, {
        complete: (results) => {
          // Flatten CSV data into a single array of strings and keep only non-empty ones
          const csvLines = results.data.flat().filter(item => typeof item === 'string' && item.trim().length > 0);
          setInputData(csvLines.join('\n'));
        },
        error: (err) => alert("Failed to parse CSV: " + err.message)
      });
    } else if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setInputData(event.target.result);
      };
      reader.readAsText(file);
    } else {
      alert("Please upload a .txt or .csv file.");
    }
  };

  const handleAutoGenerate = () => {
      let newLines = [];
      const qty = Math.min(Math.max(1, autoCount), 500); // Cap at 500
      
      for (let i = 1; i <= qty; i++) {
          if (autoMode === 'sequential') {
              const sequentialStr = i.toString().padStart(Math.max(3, qty.toString().length), '0');
              newLines.push(`${autoPrefix}${sequentialStr}`);
          } else {
              const randomStr = Math.random().toString(36).substring(2, 10).toUpperCase();
              newLines.push(`${autoPrefix}${randomStr}`);
          }
      }
      setInputData(newLines.join('\n'));
  };

  const svgToPngBlob = (svgElement) => {
      return new Promise((resolve, reject) => {
          try {
              const canvas = document.createElement("canvas");
              const ctx = canvas.getContext("2d");
              const svgData = new XMLSerializer().serializeToString(svgElement);
              const img = new Image();
              
              const svgWidth = parseInt(svgElement.getAttribute("width") || 200, 10);
              const svgHeight = parseInt(svgElement.getAttribute("height") || 150, 10);
              
              canvas.width = svgWidth;
              canvas.height = svgHeight;
              
              img.onload = () => {
                 ctx.fillStyle = bgColor;
                 ctx.fillRect(0, 0, canvas.width, canvas.height);
                 ctx.drawImage(img, 0, 0);
                 canvas.toBlob((blob) => {
                     resolve(blob);
                 }, "image/png");
              };
              img.onerror = (e) => reject(e);
              img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
          } catch(e) {
              reject(e);
          }
      });
  };

  const downloadSingle = async (index) => {
    const lines = getValidLines();
    if (lines.length === 0 || index >= lines.length) return;
    
    try {
      const svgs = hiddenContainerRef.current.querySelectorAll('svg');
      if (svgs[index]) {
        const blob = await svgToPngBlob(svgs[index]);
        const safeName = lines[index].replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `barcode_${safeName}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to download barcode.");
    }
  };

  const downloadBulk = async () => {
    const lines = getValidLines();
    if (lines.length === 0) return;
    
    setIsGenerating(true);
    
    setTimeout(async () => {
        try {
            const zip = new JSZip();
            const svgs = hiddenContainerRef.current.querySelectorAll('svg');
            
            for (let i = 0; i < svgs.length; i++) {
                const blob = await svgToPngBlob(svgs[i]);
                const safeName = lines[i].replace(/[^a-z0-9]/gi, '_').toLowerCase();
                zip.file(`barcode_${safeName}.png`, blob);
            }
            
            const content = await zip.generateAsync({ type: "blob" });
            const downloadLink = document.createElement('a');
            downloadLink.href = URL.createObjectURL(content);
            downloadLink.download = "BulkWizards_Bulk_Barcodes.zip";
            downloadLink.click();
            
        } catch(e) {
            console.error("Error generating zip:", e);
            alert("Failed to generate some barcodes. Ensure the format supports the characters you typed (e.g., EAN13 only accepts numbers).");
        }
        setIsGenerating(false);
    }, 500); 
  };

  const handleGeneratePDF = async () => {
    const lines = getValidLines();
    if (lines.length === 0) return;
    
    setIsGeneratingPdf(true);
    try {
      if (lines.length > 500) {
        alert("Large export: generating more than 500 barcodes may be slow.");
      }

      const items = lines.map((line, idx) => ({
        id: `bc-${idx}`,
        value: line,
        type: format,
        label: line,
        copies: 1
      }));

      const blob = await generatePrintReadyPDF({
        ...pdfConfig,
        items
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = "barcodes-print-ready.pdf";
      link.click();
    } catch (e) {
      console.error("PDF Generation Error:", e);
      alert("Failed to generate PDF. Check console for details.");
    }
    setIsGeneratingPdf(false);
  };

  const handlePreview = async () => {
    const lines = getValidLines();
    if (lines.length === 0) return;
    
    try {
      const items = lines.slice(0, 10).map((line, idx) => ({
        id: `bc-${idx}`,
        value: line,
        type: format,
        label: line,
        copies: 1
      }));

      const url = await previewFirstPage({
        ...pdfConfig,
        items
      });
      setPdfPreviewUrl(url);
    } catch (e) {
      console.error("Preview Error:", e);
    }
  };

  const lines = getValidLines();

  return (
    <div className="tool-page animation-fade-in" style={{ paddingBottom: '80px' }}>
      <ToolSEO
        toolName="Barcode Generator"
        slug="bulk-barcode-generator-online-free"
        title="Bulk Barcode Generator Online Free — Generate Any Format"
        description="Create professional barcodes in bulk for free. Supports Code 128, EAN-13, UPC, and more. Secure offline generation with print-ready PDF layouts."
        keywords="bulk barcode generator, free online barcode creator, barcode generator code 128, produce bulk barcodes free, barcodes for inventory online"
        category="Generator Tools"
        faqs={[
          { q: 'Which barcode formats are supported?', a: 'We support CODE128, CODE39, EAN13, UPC, MSI, and ITF14 standards.' },
          { q: 'Can I print barcodes on label sheets?', a: 'Yes. Our advanced export allows you to arrange barcodes in rows and columns on A4 or Letter size PDFs for easy printing.' },
        ]}
      />

      <ToolHeader 
        title="Bulk Barcode Generator Online Free"
        description="Instantly generate and export professional barcodes in any quantity. Choose from 10+ formats and download high-res PNGs or print-ready PDF sheets."
        category="generator"
        features={[
          { icon: <BarcodeIcon size={18} />, title: "Bulk Processing", desc: "Generate hundreds at once" },
          { icon: <Printer size={18} />, title: "Print-Ready PDF", desc: "Layout on A4/Letter sheets" },
          { icon: <FileUp size={18} />, title: "CSV/TXT Import", desc: "Upload code lists instantly" }
        ]}
      />
      
      <div className="tool-workspace glass-effect" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          
          {/* Custom Tab Navigation */}
          <div style={{ display: 'flex', background: 'var(--bg-800)', borderBottom: '1px solid var(--stroke)', overflowX: 'auto' }}>
            <button 
              onClick={() => setActiveTab('input')}
              style={{ flex: 1, padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: activeTab === 'input' ? 'transparent' : 'var(--bg-900)', border: 'none', borderBottom: activeTab === 'input' ? '2px solid var(--accent-primary)' : '2px solid transparent', color: activeTab === 'input' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'input' ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', minWidth: '150px' }}
            >
              <Type size={18} /> 1. Input Data
            </button>
            <button 
              onClick={() => setActiveTab('style')}
              style={{ flex: 1, padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: activeTab === 'style' ? 'transparent' : 'var(--bg-900)', border: 'none', borderBottom: activeTab === 'style' ? '2px solid var(--accent-primary)' : '2px solid transparent', color: activeTab === 'style' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'style' ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', minWidth: '150px' }}
            >
              <PaintBucket size={18} /> 2. Style Options
            </button>
            <button 
              onClick={() => setActiveTab('export')}
              style={{ flex: 1, padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: activeTab === 'export' ? 'transparent' : 'var(--bg-900)', border: 'none', borderBottom: activeTab === 'export' ? '2px solid var(--accent-primary)' : '2px solid transparent', color: activeTab === 'export' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'export' ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', minWidth: '150px' }}
            >
              <Layers size={18} /> 3. Advanced Export
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '600px' }}>
            
            {/* Left Dynamic Settings Panel */}
            <div style={{ flex: '1 1 400px', borderRight: '1px solid var(--stroke)', padding: '30px', background: 'var(--bg-800)' }}>
              
              {/* TAB 1: INPUT DATA */}
              {activeTab === 'input' && (
                <div className="animation-fade-in">
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <List size={20} color="var(--accent-primary)" /> Enter Barcode Data
                  </h3>
                  
                  <div style={{ marginBottom: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{lines.length}</span> items loaded
                    </label>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      style={{ background: 'var(--bg-700)', border: '1px solid var(--stroke)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-primary)' }}
                    >
                      <FileUp size={14} /> Import CSV/TXT
                    </button>
                    <input type="file" ref={fileInputRef} accept=".csv,.txt" style={{ display: 'none' }} onChange={handleFileUpload} />
                  </div>

                  <textarea 
                      value={inputData} 
                      onChange={(e) => setInputData(e.target.value)} 
                      placeholder="ITEM-001\nITEM-002\nITEM-003"
                      rows={10}
                      style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid var(--stroke)', fontSize: '0.95rem', resize: 'vertical', background: 'var(--bg-900)', color: 'var(--text-primary)', marginBottom: '30px' }}
                  />

                  <div style={{ background: 'var(--bg-900)', padding: '20px', borderRadius: '12px', border: '1px solid var(--stroke)' }}>
                      <label style={{ display: 'block', fontSize: '0.95rem', marginBottom: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>🛠️ Auto-Generate Batch Data</label>
                      <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                          <div style={{ flex: 1 }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Prefix (Optional)</label>
                              <input type="text" value={autoPrefix} onChange={(e) => setAutoPrefix(e.target.value)} placeholder="SKU-" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Quantity</label>
                              <input type="number" value={autoCount} onChange={(e) => setAutoCount(Number(e.target.value))} min="1" max="500" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)' }} />
                          </div>
                      </div>
                      <div style={{ display: 'flex', gap: '15px', alignItems: 'stretch' }}>
                          <select value={autoMode} onChange={(e) => setAutoMode(e.target.value)} style={{ flex: 2, padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)' }}>
                              <option value="sequential">Sequential (01, 02)</option>
                              <option value="random">Random Characters</option>
                          </select>
                          <button onClick={handleAutoGenerate} style={{ flex: 1, background: 'var(--accent-primary)', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Generate</button>
                      </div>
                  </div>
                </div>
              )}

              {/* TAB 2: STYLE OPTIONS */}
              {activeTab === 'style' && (
                <div className="animation-fade-in">
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '30px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Settings size={20} color="var(--accent-primary)" /> Appearance & Styling
                  </h3>

                  <div style={{ marginBottom: '25px' }}>
                      <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>Barcode Format Encoding</label>
                      <select value={format} onChange={(e) => setFormat(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                         <option value="CODE128">CODE128 (General Alphanumeric)</option>
                         <option value="CODE39">CODE39 (Basic Alpha)</option>
                         <option value="EAN13">EAN13 (Retail 13 Numbers)</option>
                         <option value="UPC">UPC (Retail 12 Numbers)</option>
                         <option value="MSI">MSI</option>
                         <option value="ITF14">ITF14</option>
                      </select>
                  </div>

                  <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                          <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>Line Color</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                             <input type="color" value={lineColor} onChange={(e) => setLineColor(e.target.value)} style={{ width: '48px', height: '48px', padding: 0, border: 'none', borderRadius: '10px', cursor: 'pointer', background: 'transparent' }} />
                             <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{lineColor}</span>
                          </div>
                      </div>
                      <div style={{ flex: 1 }}>
                          <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>Background</label>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                             <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: '48px', height: '48px', padding: 0, border: 'none', borderRadius: '10px', cursor: 'pointer', background: 'transparent' }} />
                             <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{bgColor}</span>
                          </div>
                      </div>
                  </div>

                  <div style={{ display: 'flex', gap: '30px', marginBottom: '30px' }}>
                      <div style={{ flex: 1 }}>
                           <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                              <span>Line Width</span>
                              <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{width}</span>
                          </label>
                          <input type="range" min="1" max="4" step="1" value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent-primary)', height: '6px' }} />
                      </div>
                      <div style={{ flex: 1 }}>
                          <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                              <span>Height</span>
                              <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{height}px</span>
                          </label>
                          <input type="range" min="30" max="250" step="10" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent-primary)', height: '6px' }} />
                      </div>
                  </div>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500, padding: '15px', background: 'var(--bg-900)', borderRadius: '12px', border: '1px solid var(--stroke)' }}>
                     <input type="checkbox" checked={displayValue} onChange={(e) => setDisplayValue(e.target.checked)} style={{ accentColor: 'var(--accent-primary)', width: '20px', height: '20px' }} />
                     Display numerical value below barcode
                  </label>
                </div>
              )}

              {/* TAB 3: ADVANCED EXPORT */}
              {activeTab === 'export' && (
                <div className="animation-fade-in">
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Printer size={20} color="var(--accent-primary)" /> Print-Ready PDF Settings
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '25px', lineHeight: 1.5 }}>
                    Format your barcodes to print perfectly onto standard label sheets. 
                  </p>
                  
                  <div style={{ background: 'var(--bg-900)', padding: '20px', borderRadius: '12px', border: '1px solid var(--stroke)' }}>
                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Page Format</label>
                            <select value={pdfConfig.page.format} onChange={(e) => setPdfConfig({...pdfConfig, page: {...pdfConfig.page, format: e.target.value}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                <option value="A4">A4 (210x297mm)</option>
                                <option value="A3">A3 (297x420mm)</option>
                                <option value="Letter">US Letter</option>
                                <option value="Legal">US Legal</option>
                            </select>
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Orientation</label>
                            <select value={pdfConfig.page.orientation} onChange={(e) => setPdfConfig({...pdfConfig, page: {...pdfConfig.page, orientation: e.target.value}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                <option value="portrait">Portrait</option>
                                <option value="landscape">Landscape</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Labels per Row</label>
                            <input type="number" value={pdfConfig.layout.cols} onChange={(e) => setPdfConfig({...pdfConfig, layout: {...pdfConfig.layout, cols: Number(e.target.value)}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Labels per Col (Rows)</label>
                            <input type="number" value={pdfConfig.layout.rows} onChange={(e) => setPdfConfig({...pdfConfig, layout: {...pdfConfig.layout, rows: Number(e.target.value)}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Gap Between Labels (Gutter mm)</label>
                            <input type="number" value={pdfConfig.layout.gutterMM} onChange={(e) => setPdfConfig({...pdfConfig, layout: {...pdfConfig.layout, gutterMM: Number(e.target.value)}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Page Margin (mm)</label>
                            <input type="number" value={pdfConfig.margins.marginMM} onChange={(e) => setPdfConfig({...pdfConfig, margins: {...pdfConfig.margins, marginMM: Number(e.target.value)}})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-800)', color: 'var(--text-primary)', fontSize: '0.9rem' }} />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                            <input type="checkbox" checked={pdfConfig.options.addCropMarks} onChange={(e) => setPdfConfig({...pdfConfig, options: {...pdfConfig.options, addCropMarks: e.target.checked}})} style={{ accentColor: 'var(--accent-primary)', width: '16px', height: '16px' }} /> Enable Crop Marks
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
                            <input type="checkbox" checked={pdfConfig.options.vectorPreferred} onChange={(e) => setPdfConfig({...pdfConfig, options: {...pdfConfig.options, vectorPreferred: e.target.checked}})} style={{ accentColor: 'var(--accent-primary)', width: '16px', height: '16px' }} /> High Quality Vectors
                        </label>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Right Live Preview Panel */}
            <div style={{ flex: '1 1 500px', display: 'flex', flexDirection: 'column', background: 'var(--bg-700)', position: 'relative' }}>
              
              <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <h4 style={{ margin: '0 0 30px 0', color: 'var(--text-secondary)', fontWeight: 500, alignSelf: 'flex-start' }}>Live Preview</h4>
                
                {lines.length === 0 ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', opacity: 0.5 }}>
                        <BarcodeIcon size={64} style={{ marginBottom: '20px' }} />
                        <p>No valid inputs to display.</p>
                    </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '25px', width: '100%', maxWidth: '400px' }}>
                    {lines.slice(0, 5).map((line, idx) => (
                        <div key={idx} style={{ background: bgColor, borderRadius: '12px', padding: '15px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
                          <div style={{ overflow: 'hidden', maxWidth: '100%', display: 'flex', justifyContent: 'center' }}>
                            <Barcode 
                                value={line} format={format} lineColor={lineColor} background={bgColor}
                                width={width} height={height} displayValue={displayValue} margin={5}
                            />
                          </div>
                          {lines.length === 1 && (
                            <button onClick={() => downloadSingle(idx)} className="btn-secondary" style={{ width: '100%', marginTop: '15px', fontSize: '0.85rem', padding: '8px' }}>
                                Download Single PNG
                            </button>
                          )}
                        </div>
                    ))}
                    {lines.length > 5 && (
                        <div style={{ textAlign: 'center', padding: '20px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                           <p style={{ margin: 0 }}>+ {lines.length - 5} additional barcodes map</p>
                           <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem' }}>(Will be included in exports)</p>
                        </div>
                    )}
                  </div>
                )}
              </div>

              {/* Fixed Bottom Action Bar */}
              <div style={{ padding: '20px 30px', background: 'var(--bg-800)', borderTop: '1px solid var(--stroke)', display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
                 <button onClick={downloadBulk} disabled={lines.length === 0 || isGenerating} className="btn-secondary" style={{ flex: 1, height: '54px', fontSize: '1rem', fontWeight: 600 }}>
                    {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
                    {isGenerating ? "Zipping..." : "Download ZIP"}
                 </button>
                 
                 <div style={{ display: 'flex', flex: 2, gap: '10px' }}>
                    <button onClick={handlePreview} disabled={lines.length === 0} className="btn-secondary" style={{ flex: 1, height: '54px' }}>
                        <Eye size={18} /> Preview PDF
                    </button>
                    <button onClick={handleGeneratePDF} disabled={lines.length === 0 || isGeneratingPdf} className="btn-primary" style={{ flex: 2, height: '54px', fontSize: '1rem', fontWeight: 600 }}>
                        {isGeneratingPdf ? <Loader2 className="animate-spin" size={20} /> : <Printer size={20} />}
                        {isGeneratingPdf ? "Generating..." : "Generate Print PDF"}
                    </button>
                 </div>
              </div>

              {/* Overlay PDF Preview */}
              {pdfPreviewUrl && (
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'var(--bg-700)', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 25px', background: 'var(--bg-800)', borderBottom: '1px solid var(--stroke)' }}>
                          <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Layout Live Preview</span>
                          <button onClick={() => setPdfPreviewUrl(null)} style={{ border: 'none', background: 'var(--error)', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Close</button>
                      </div>
                      <iframe src={pdfPreviewUrl} width="100%" height="100%" title="PDF Preview" frameBorder="0" style={{ flex: 1, background: '#fff' }} />
                  </div>
              )}

            </div>
            
            {/* Hidden DOM renders for the full ZIP extraction */}
            <div ref={hiddenContainerRef} style={{ display: 'none' }}>
                {lines.map((line, idx) => (
                    <Barcode key={idx} value={line} format={format} lineColor={lineColor} background={bgColor} width={width} height={height} displayValue={displayValue} margin={10} />
                ))}
            </div>

          </div>
        </div>
      </div>

      <HowToUse steps={[
        { icon: <FileUp size={24} />, title: 'Import or Type Codes', desc: 'Type your codes directly or upload a CSV/TXT file. Each new line will generate a distinct barcode.' },
        { icon: <Settings size={24} />, title: 'Configure Standards', desc: 'Select the correct industry format (CODE128, EAN13, UPC) and adjust the height, width, and colors to fit your labels.' },
        { icon: <Printer size={24} />, title: 'Export ZIP or PDF', desc: 'Download all barcodes as high-quality PNGs in a ZIP file, or arrange them on a print-ready A4/Letter PDF.' }
      ]} />

      <SeoContent 
        title="Generate Barcodes in Bulk Securely"
        content="BulkWizards provides a robust, offline-first barcode generator built for businesses and individuals who need to process large lists of codes. Whether you need CODE128 for inventory or EAN13 for retail, our tool generates thousands of crisp barcodes instantly inside your browser, guaranteeing zero data leakage."
        sections={[
          {
            title: "Print-Ready PDF Export",
            content: "Don't struggle with misaligned Word documents. Our generator includes a powerful PDF layout engine that automatically arranges your generated barcodes onto standard A4 or Letter sheets. Simply preview the layout, adjust the spacing, and print directly."
          },
          {
            title: "Zero Server Uploads",
            content: "Inventory SKUs, product IDs, and batch numbers are sensitive data. Because our application relies entirely on client-side processing, your CSV files and generated barcodes are never sent over the internet or stored on external databases."
          }
        ]}
      />
    </div>
  );
};

export default BarcodeGenerator;
