import { useState, useRef, useEffect } from 'react';
import ToolSEO from '../components/ToolSEO';
import { 
  Upload, 
  X, 
  Download, 
  Plus, 
  FileText, 
  MoveUp, 
  MoveDown, 
  GripVertical, 
  Settings, 
  AlertCircle,
  CheckCircle2,
  Loader2,
  Eye,
  Trash2,
  Sparkles,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { mergeFiles, getThumbnails, estimateMemoryUsage } from '../utils/pdf/pdfTools';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';

const MergePdf = () => {
  const [files, setFiles] = useState([]); // Array of { id, file, thumbnail, pageCount }
  const [options, setOptions] = useState({
    addPageNumbers: false,
    includeBookmarks: true,
    imageResolutionDPI: 300
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    await addFiles(selectedFiles);
    e.target.value = ''; // Reset input
  };

  const addFiles = async (newFiles) => {
    setError(null);
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const filtered = newFiles.filter(f => validTypes.includes(f.type));

    if (filtered.length < newFiles.length) {
      setError("Some files were ignored. Please upload PDF, JPG, PNG, or WebP.");
    }

    const fileObjects = await Promise.all(filtered.map(async (file) => {
      const id = Math.random().toString(36).substr(2, 9);
      let thumbnail = null;
      let pageCount = 1;

      const processPdf = async (pdfFile, password = null) => {
        try {
          const thumbs = await getThumbnails(pdfFile, { maxScale: 0.3, pages: [1], password });
          return thumbs[0];
        } catch (e) {
          if (e.name === 'PasswordException' || e.message.includes('password')) {
            const pass = prompt(`"${pdfFile.name}" is password protected. Enter password:`);
            if (pass) return await processPdf(pdfFile, pass);
          }
          throw e; // Re-throw if not a password issue or if password entry was cancelled
        }
      };

      if (file.type === 'application/pdf') {
        try {
          thumbnail = await processPdf(file);
        } catch (e) {
          console.error("Thumbnail failed", e);
          setError(`Failed to generate preview for ${file.name}: ${e.message}`);
        }
      } else {
        thumbnail = URL.createObjectURL(file);
      }

      return { id, file, thumbnail, pageCount };
    }));

    setFiles(prev => [...prev, ...fileObjects]);
  };

  const removeFile = (id) => {
    setFiles(prev => {
      const target = prev.find(f => f.id === id);
      if (target && target.file.type.startsWith('image/')) {
        URL.revokeObjectURL(target.thumbnail);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const moveFile = (index, direction) => {
    const newFiles = [...files];
    const newIndex = index + direction;
    if (newIndex >= 0 && newIndex < newFiles.length) {
      [newFiles[index], newFiles[newIndex]] = [newFiles[newIndex], newFiles[index]];
      setFiles(newFiles);
    }
  };

  const handleMerge = async () => {
    if (files.length < 1) return;
    setIsProcessing(true);
    setProgress(0);
    setError(null);

    const abortController = new AbortController();

    try {
      const { estimatedMB } = estimateMemoryUsage(files.map(f => f.file));
      if (estimatedMB > 500) {
        if (!confirm("Large export: generating a very large PDF may be slow or fail in browser. Proceed anyway?")) {
           setIsProcessing(false);
           return;
        }
      }

      const mergedBlob = await mergeFiles({
        files: files.map(f => f.file),
        options,
        onProgress: (p) => setProgress(p),
        signal: abortController.signal
      });

      const url = URL.createObjectURL(mergedBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `merged_${new Date().getTime()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      
      setProgress(100);
      setTimeout(() => setProgress(0), 2000);
    } catch (e) {
      if (e.name !== 'AbortError') {
        setError(e.message || "An error occurred during merging.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="PDF Merger"
        slug="merge-multiple-pdf-files-online-free"
        title="Merge Multiple PDF Files Online Free — Combine PDF Fast"
        description="Combine multiple PDF files and images into one document for free. Fast, secure, and private browser-based PDF merger with page sorting. No uploads required."
        keywords="merge multiple pdf files free, combine pdf online, join pdf files fast, free pdf merger online, merge documents safely"
        category="PDF Tools"
        faqs={[
          { q: 'Can I merge images and PDFs together?', a: 'Yes. You can mix PDF files with JPG, PNG and WebP images in any order. The tool converts everything into a single, unified PDF.' },
          { q: 'Is there a limit on how many files I can merge?', a: 'There is no hard limit. However, very large batches (500+ MB total) may be slow depending on your device. The tool will warn you if memory usage is very high.' },
        ]}
      />

      <ToolHeader 
        title="Merge Multiple PDF Files Online Free"
        description="Combine hundreds of pages and images into a single professional PDF instantly. High-speed local processing for 100% document privacy."
        category="generator"
        features={[
          { icon: <Plus size={18} />, title: "Batch Merge", desc: "Combine unlimited PDF & Images" },
          { icon: <FileText size={18} />, title: "Smart Sorting", desc: "Drag & drop to order pages" },
          { icon: <ShieldCheck size={18} />, title: "100% Secure", desc: "Files never leave your device" }
        ]}
      />

      <div className="tool-workspace glass-effect" style={{ maxWidth: '1200px', margin: '0 auto' }}>

        <div className="tool-container-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '30px', marginTop: '30px' }}>
          <main className="tool-main">
            <div 
              className="drop-zone"
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('active'); }}
              onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('active'); }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.classList.remove('active');
                addFiles(Array.from(e.dataTransfer.files));
              }}
              style={{
                border: '2px dashed var(--stroke)',
                borderRadius: '20px',
                padding: '40px',
                textAlign: 'center',
                background: 'rgba(255,255,255,0.02)',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              <input 
                type="file" 
                multiple 
                accept="application/pdf,image/*" 
                ref={fileInputRef} 
                onChange={handleFileSelect} 
                className="file-input"
                style={{ display: 'none' }}
              />
              <div style={{ background: 'var(--accent-primary-80)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px' }}>
                <Plus size={32} color="var(--accent-primary)" />
              </div>
              <h3>Drag & drop files or click to add</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Supports PDF, JPG, PNG, and WebP</p>
            </div>

            {files.length > 0 && (
              <div style={{ marginTop: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Selected Files ({files.length})</h3>
                  <button onClick={() => setFiles([])} style={{ background: 'none', border: 'none', color: 'var(--error)', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Trash2 size={14} /> Clear All
                  </button>
                </div>
                
                <div className="files-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '20px' }}>
                  {files.map((file, index) => (
                    <div key={file.id} className="file-card glass-effect" style={{ 
                      background: 'var(--bg-800)', 
                      borderRadius: '16px', 
                      padding: '12px', 
                      border: '1px solid var(--stroke)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}>
                      <div style={{ 
                        height: '140px', 
                        background: 'var(--bg-900)', 
                        borderRadius: '10px', 
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {file.thumbnail ? (
                          <img src={file.thumbnail} alt="Thumbnail" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                        ) : (
                          <FileText size={48} color="var(--text-muted)" />
                        )}
                      </div>
                      <div style={{ overflow: 'hidden' }}>
                        <p style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: 500, 
                          whiteSpace: 'nowrap', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis' 
                        }}>{file.file.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {(file.file.size / (1024 * 1024)).toFixed(1)} MB • {file.file.type.split('/')[1].toUpperCase()}
                        </p>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '5px' }}>
                        <button 
                          className="btn-icon" 
                          onClick={() => moveFile(index, -1)} 
                          disabled={index === 0}
                          style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'none', cursor: 'pointer' }}
                        ><MoveUp size={14} /></button>
                        <button 
                          className="btn-icon" 
                          onClick={() => moveFile(index, 1)} 
                          disabled={index === files.length - 1}
                          style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'none', cursor: 'pointer' }}
                        ><MoveDown size={14} /></button>
                        <button 
                          className="btn-icon" 
                          onClick={() => removeFile(file.id)}
                          style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'none', color: 'var(--error)', cursor: 'pointer' }}
                        ><X size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>

          <aside className="tool-sidebar">
            <div className="sidebar-section glass-effect" style={{ padding: '20px', borderRadius: '20px', background: 'var(--bg-800)', border: '1px solid var(--stroke)' }}>
              <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Settings size={18} color="var(--accent-primary)" /> Merge Options
              </h3>

              <div className="option-list" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={options.addPageNumbers} 
                    onChange={(e) => setOptions({...options, addPageNumbers: e.target.checked})}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}
                  />
                  <span>Add Page Numbers</span>
                </label>
                
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem', cursor: 'pointer', opacity: 0.6 }}>
                  <input 
                    type="checkbox" 
                    checked={options.includeBookmarks} 
                    onChange={(e) => setOptions({...options, includeBookmarks: e.target.checked})}
                    style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}
                  />
                  <span>Preserve Bookmarks</span>
                </label>

                <div className="control-group">
                  <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>Image DPI</label>
                  <select 
                    value={options.imageResolutionDPI}
                    onChange={(e) => setOptions({...options, imageResolutionDPI: Number(e.target.value)})}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'none' }}
                  >
                    <option value={72}>Standard (72 DPI)</option>
                    <option value={150}>Print (150 DPI)</option>
                    <option value={300}>High Res (300 DPI)</option>
                  </select>
                </div>
              </div>

              <div style={{ marginTop: '30px' }}>
                {isProcessing ? (
                  <div style={{ textAlign: 'center' }}>
                    <Loader2 className="animate-spin" style={{ margin: '0 auto 10px' }} />
                    <p style={{ fontSize: '0.9rem' }}>Merging... {progress}%</p>
                    <div style={{ width: '100%', height: '6px', background: 'var(--bg-900)', borderRadius: '3px', marginTop: '10px', overflow: 'hidden' }}>
                      <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.3s' }}></div>
                    </div>
                  </div>
                ) : (
                  <button 
                    className="btn-primary" 
                    disabled={files.length < 1} 
                    onClick={handleMerge}
                    style={{ width: '100%', padding: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: 600 }}
                  >
                    <Download size={20} /> Merge & Download
                  </button>
                )}
              </div>

              {error && (
                <div style={{ marginTop: '20px', padding: '12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--error)', display: 'flex', gap: '10px', color: 'var(--error)' }}>
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <p style={{ fontSize: '0.85rem' }}>{error}</p>
                </div>
              )}

              <p style={{ marginTop: '30px', fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px' }}>
                <CheckCircle2 size={14} color="var(--success)" style={{ flexShrink: 0 }} />
                <span>Processing runs locally in your browser. Your files never leave your computer.</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
      <SeoContent 
        title="How to Safely Merge PDF Documents Locally"
        content="Combining personal files, financial reports, or private documents requires total security. BulkWizards's free offline PDF merger ensures your files remain strictly on your device. By leveraging local browser capabilities, our application seamlessly combines multiple PDFs into one document without ever uploading a single byte to an external server."
        sections={[
          {
            title: "Zero Server Lag",
            content: "Experience true lightning-fast performance. Traditional online PDF combiners force you to wait in queues while servers process your files. Because our batch combiner operates offline, there is zero server lag. You can drag and drop dozens of documents and merge them instantly using your own device's computing power."
          },
          {
            title: "Mixed Media Formats",
            content: "Not only can you merge PDF files, but you can also batch merge standard image formats like JPG and PNG directly into your compiled document. The tool is 100% free, requiring no sign-ups or subscription fees. Enjoy unlimited document merging with total privacy and no watermarks."
          }
        ]}
      />

      <HowToUse steps={[
        { icon: <span style={{fontSize:'22px'}}>📄</span>, title: 'Upload Your PDF Files', desc: 'Click Add PDFs or drag your files onto the page. You can upload multiple PDFs in any order.' },
        { icon: <span style={{fontSize:'22px'}}>↕️</span>, title: 'Arrange the Order', desc: 'Reorder the files by dragging them up or down. The PDFs will be merged in the order shown.' },
        { icon: <span style={{fontSize:'22px'}}>⬇️</span>, title: 'Merge and Download', desc: 'Click Merge PDFs and your combined document is instantly ready to download — no server upload.' }
      ]} />

      <style dangerouslySetInnerHTML={{ __html: `
        .drop-zone.active { border-color: var(--accent-primary) !important; background: var(--accent-primary-80) !important; }
        .btn-icon:disabled { opacity: 0.3; cursor: not-allowed; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default MergePdf;
