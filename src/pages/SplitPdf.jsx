import { useState, useRef, useEffect } from 'react';
import ToolSEO from '../components/ToolSEO';
import { 
  Upload, 
  X, 
  Download, 
  Scissors, 
  FileText, 
  Settings, 
  AlertCircle,
  CheckCircle2,
  Loader2,
  LayoutGrid,
  DivideSquare,
  Copy,
  Plus,
  Sparkles,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { splitFile, getThumbnails, estimateMemoryUsage } from '../utils/pdf/pdfTools';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';

const SplitPdf = () => {
  const [sourceFile, setSourceFile] = useState(null);
  const [thumbnails, setThumbnails] = useState([]);
  const [selectedPages, setSelectedPages] = useState(new Set());
  const [splitMode, setSplitMode] = useState('ranges'); // 'ranges', 'everyN'
  const [rangeInput, setRangeInput] = useState('');
  const [nValue, setNValue] = useState(1);
  const [combineSelected, setCombineSelected] = useState(true);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
       await loadFile(file);
    } else {
       setError("Please upload a valid PDF file.");
    }
    e.target.value = '';
  };

  const loadFile = async (file, password = null) => {
    setIsProcessing(true);
    setError(null);
    setSourceFile(file);
    setSelectedPages(new Set());
    
    try {
      const thumbs = await getThumbnails(file, { maxScale: 0.3, password });
      setThumbnails(thumbs);
    } catch (e) {
      console.error("Split PDF Load Error:", e);
      if (e.name === 'PasswordException' || e.message.includes('password')) {
        const pass = prompt("Password-protected PDF detected — enter password to proceed:");
        if (pass) {
          await loadFile(file, pass);
        } else {
          setSourceFile(null);
          setError("Password required to split this PDF.");
        }
      } else {
        setError(`Failed to load PDF: ${e.message}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const togglePage = (index) => {
    const newSelected = new Set(selectedPages);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedPages(newSelected);
    
    // Update range input text
    const sorted = Array.from(newSelected).sort((a, b) => a - b);
    setRangeInput(generateRangeText(sorted));
  };

  const generateRangeText = (pages) => {
    if (pages.length === 0) return '';
    const ranges = [];
    let start = pages[0];
    let end = start;

    for (let i = 1; i <= pages.length; i++) {
       if (i < pages.length && pages[i] === end + 1) {
         end = pages[i];
       } else {
         ranges.push(start === end ? `${start + 1}` : `${start + 1}-${end + 1}`);
         if (i < pages.length) {
           start = pages[i];
           end = start;
         }
       }
    }
    return ranges.join(', ');
  };

  const parseRanges = (text) => {
    const ranges = [];
    const parts = text.split(',').map(p => p.trim());
    for (const part of parts) {
      const match = part.match(/^(\d+)(?:-(\d+))?$/);
      if (match) {
        const from = parseInt(match[1]);
        const to = match[2] ? parseInt(match[2]) : from;
        if (from > 0 && to >= from && to <= thumbnails.length) {
           ranges.push({ from, to });
        } else {
           throw new Error(`Invalid page range: ${part}`);
        }
      }
    }
    return ranges;
  };

  const handleSplit = async () => {
    if (!sourceFile) return;
    setIsProcessing(true);
    setProgress(0);
    setError(null);

    try {
      let result;
      if (splitMode === 'everyN') {
        result = await splitFile({
          file: sourceFile,
          ranges: 'everyN',
          n: nValue,
          onProgress: setProgress
        });
      } else {
        const ranges = parseRanges(rangeInput);
        if (ranges.length === 0) throw new Error("Please select pages or enter valid ranges.");
        
        result = await splitFile({
          file: sourceFile,
          ranges,
          combineSelected,
          onProgress: setProgress
        });
      }

      if (result.files.length === 1) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(result.files[0].blob);
        a.download = result.files[0].name;
        a.click();
      } else {
        const zip = new JSZip();
        result.files.forEach(f => zip.file(f.name, f.blob));
        const content = await zip.generateAsync({ type: 'blob' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(content);
        a.download = `${sourceFile.name.replace('.pdf', '')}_split.zip`;
        a.click();
      }

      setProgress(100);
      setTimeout(() => setProgress(0), 2000);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="PDF Splitter"
        slug="split-pdf-pages-online-free-tool"
        title="Split PDF Pages Online Free Tool — Extract PDF Pages"
        description="Extract specific pages or split your PDF file into multiple documents for free. Visual page selector, 100% private and secure browser-based tool."
        keywords="split pdf pages online, free pdf splitter, extract pages from pdf free, divide pdf pages online, online pdf extractor"
        category="PDF Tools"
        faqs={[
          { q: 'Can I extract just a few specific pages from a PDF?', a: 'Yes. Type a range like "1-3, 7, 10-12" or click the page thumbnails. Only selected pages will be extracted.' },
          { q: 'Can I split every page into a separate file?', a: 'Yes. Use Fixed Interval mode and set N to 1 to split every page into its own PDF file, which are then downloaded as a ZIP.' },
        ]}
      />

      <ToolHeader 
        title="Split PDF Pages Online Free Tool"
        description="Extract exactly what you need from your PDF documents instantly. High-precision page splitting that runs locally on your machine."
        category="generator"
        features={[
          { icon: <Scissors size={18} />, title: "Precision Split", desc: "Extract exact page ranges" },
          { icon: <LayoutGrid size={18} />, title: "Visual Selector", desc: "Select pages from previews" },
          { icon: <ShieldCheck size={18} />, title: "100% Private", desc: "No file uploads required" }
        ]}
      />

      <div className="tool-workspace glass-effect" style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {!sourceFile ? (
          <div 
            className="drop-zone"
            onClick={() => fileInputRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('active'); }}
            onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('active'); }}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('active');
              const file = e.dataTransfer.files[0];
              if (file && file.type === 'application/pdf') loadFile(file);
            }}
            style={{
              border: '2px dashed var(--stroke)',
              borderRadius: '20px',
              padding: '80px 40px',
              textAlign: 'center',
              background: 'rgba(255,255,255,0.02)',
              cursor: 'pointer',
              marginTop: '40px'
            }}
          >
            <input type="file" accept="application/pdf" ref={fileInputRef} onChange={handleFileSelect} style={{ display: 'none' }} />
            <div style={{ background: 'var(--accent-primary-80)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Scissors size={40} color="var(--accent-primary)" />
            </div>
            <h2>Drag & drop PDF to start splitting</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Files are processed 100% locally for your privacy.</p>
          </div>
        ) : (
          <div className="tool-container-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', marginTop: '30px' }}>
            <main className="tool-main">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.1rem' }}>{sourceFile.name} ({thumbnails.length} pages)</h3>
                <button onClick={() => setSourceFile(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}>Change File</button>
              </div>

              <div className="pages-grid" style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
                gap: '15px',
                maxHeight: '70vh',
                overflowY: 'auto',
                padding: '10px'
              }}>
                {thumbnails.map((thumb, i) => (
                  <div 
                    key={i} 
                    onClick={() => togglePage(i)}
                    className={`page-card ${selectedPages.has(i) ? 'selected' : ''}`}
                    style={{
                      aspectRatio: '1/1.4',
                      background: 'var(--bg-800)',
                      borderRadius: '12px',
                      border: `2px solid ${selectedPages.has(i) ? 'var(--accent-primary)' : 'var(--stroke)'}`,
                      padding: '8px',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'all 0.2s ease',
                      boxShadow: selectedPages.has(i) ? 'var(--shadow-glow)' : 'none'
                    }}
                  >
                    <img src={thumb} alt={`Page ${i+1}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    <div style={{ 
                      position: 'absolute', 
                      bottom: '8px', 
                      right: '8px', 
                      background: selectedPages.has(i) ? 'var(--accent-primary)' : 'var(--bg-900)', 
                      color: selectedPages.has(i) ? 'white' : 'var(--text-secondary)',
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 600
                    }}>
                      {i + 1}
                    </div>
                  </div>
                ))}
              </div>
            </main>

            <aside className="tool-sidebar">
              <div className="sidebar-section glass-effect" style={{ padding: '20px', borderRadius: '20px', background: 'var(--bg-800)', border: '1px solid var(--stroke)' }}>
                <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                  <DivideSquare size={18} color="var(--accent-primary)" /> Split Mode
                </h3>

                <div className="tabs" style={{ display: 'flex', background: 'var(--bg-900)', borderRadius: '10px', padding: '4px', marginBottom: '20px' }}>
                  <button 
                    onClick={() => setSplitMode('ranges')}
                    style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '8px', background: splitMode === 'ranges' ? 'var(--bg-800)' : 'none', color: splitMode === 'ranges' ? 'var(--text-primary)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}
                  >Custom Ranges</button>
                  <button 
                    onClick={() => setSplitMode('everyN')}
                    style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '8px', background: splitMode === 'everyN' ? 'var(--bg-800)' : 'none', color: splitMode === 'everyN' ? 'var(--text-primary)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}
                  >Fixed Interval</button>
                </div>

                {splitMode === 'ranges' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div className="control-group">
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Page Ranges (e.g. 1-4, 7)</label>
                      <input 
                        type="text" 
                        value={rangeInput}
                        onChange={(e) => setRangeInput(e.target.value)}
                        placeholder="e.g. 1-5, 8, 10-12"
                        style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'none' }}
                      />
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={combineSelected} 
                        onChange={(e) => setCombineSelected(e.target.checked)}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}
                      />
                      <span>Merge result into one PDF</span>
                    </label>
                  </div>
                ) : (
                  <div className="control-group">
                    <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Split every N pages</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <input 
                        type="range" 
                        min="1" 
                        max={thumbnails.length} 
                        value={nValue} 
                        onChange={(e) => setNValue(parseInt(e.target.value))}
                        style={{ flex: 1, accentColor: 'var(--accent-primary)' }}
                      />
                      <span style={{ fontWeight: 600, minWidth: '30px' }}>{nValue}</span>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '30px' }}>
                  {isProcessing ? (
                    <div style={{ textAlign: 'center' }}>
                      <Loader2 className="animate-spin" style={{ margin: '0 auto 10px' }} />
                      <p style={{ fontSize: '0.9rem' }}>Processing... {progress}%</p>
                    </div>
                  ) : (
                    <button 
                      className="btn-primary" 
                      onClick={handleSplit}
                      style={{ width: '100%', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 600 }}
                    >
                      <Scissors size={20} /> Split & Download
                    </button>
                  )}
                </div>

                {error && (
                  <div style={{ marginTop: '20px', padding: '12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--error)', display: 'flex', gap: '10px', color: 'var(--error)' }}>
                    <AlertCircle size={18} style={{ flexShrink: 0 }} />
                    <p style={{ fontSize: '0.85rem' }}>{error}</p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>

      <HowToUse steps={[
        { icon: <Scissors size={24} />, title: 'Upload Your PDF', desc: 'Drop or browse your PDF file. You can load any PDF — even large multi-page documents work perfectly.' },
        { icon: <LayoutGrid size={24} />, title: 'Select the Pages You Want', desc: 'Click on page thumbnails to select them, or type a range like "1-3, 7" in the Range field. You can also split every N pages.' },
        { icon: <Download size={24} />, title: 'Split and Download', desc: 'Click "Split & Download" and the selected pages are extracted and saved as a PDF or ZIP — no server upload needed.' }
      ]} />

      <SeoContent 
        title="Extracting PDF Pages Fast and Privately"
        content="Our completely free offline PDF splitter allows you to instantly extract or divide specific PDF pages with total precision. Select exact page ranges or divide the document every N pages. Because the processing occurs strictly natively on your device, there are no server queues and your original document’s privacy is entirely maintained."
        sections={[
          {
            title: "Why Divide Documents Offline",
            content: "Uploading sensitive documents like financial records, contracts, or personal forms to third-party servers poses a significant privacy risk. By using an offline extraction approach, your data is never uploaded remotely. Additionally, the lack of server processing eliminates wait times entirely, providing a lightning-fast experience."
          },
          {
            title: "Free, Batch Capable Splitting",
            content: "Extract exactly what you need with our visual selector. BulkWizards’s PDF utilities are 100% free with no watermarks and no registration required. Try splitting your document today and experience the difference of zero server lag."
          }
        ]}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .drop-zone.active { border-color: var(--accent-primary) !important; background: var(--accent-primary-80) !important; }
        .page-card:hover { transform: translateY(-3px); border-color: var(--accent-primary) !important; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default SplitPdf;
