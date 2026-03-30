import { useState, useRef } from 'react';
import { UploadCloud, Download, Minimize2, Loader2, Image as ImageIcon, Info, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const MAX_FILES = 12;
const MAX_FILE_SIZE_MB = 50; // Increased limit

const ImageCompressor = () => {
  const [files, setFiles] = useState([]);
  const [compressedFiles, setCompressedFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, processing, ready
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState(0.7);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFiles = (selectedFiles) => {
    setError(null);
    const validFiles = Array.from(selectedFiles).filter(file => file.type.startsWith('image/'));

    if (validFiles.length === 0) {
      setError("Please upload valid image files (JPG, PNG, WebP).");
      return;
    }

    const oversized = validFiles.filter(f => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      setError(`Some files were too large. Max limit is ${MAX_FILE_SIZE_MB}MB.`);
    }

    const eligible = validFiles.filter(f => f.size <= MAX_FILE_SIZE_MB * 1024 * 1024);
    
    if (files.length + eligible.length > MAX_FILES) {
      setError(`Batch limit reached. Maximim ${MAX_FILES} files allowed.`);
    }

    const finalBatch = eligible.slice(0, Math.max(0, MAX_FILES - files.length));

    if (finalBatch.length > 0) {
      setFiles(prev => [...prev, ...finalBatch.map(f => ({ 
          file: f, 
          url: URL.createObjectURL(f),
          originalSize: f.size,
          name: f.name
      }))]);
      setCompressedFiles([]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
  };

  // Manual Canvas Compression
  const compressImage = (fileObj, qualityValue) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Quality-based scaling (optional, here we keep dimensions unless huge)
        let width = img.width;
        let height = img.height;
        const maxDim = 4096;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        // Export to Blob
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error("Canvas blob creation failed"));
            return;
          }
          resolve({
            name: "compressed_" + (fileObj.name.split('.')[0]) + ".jpg",
            blob: blob,
            url: URL.createObjectURL(blob),
            originalSize: fileObj.originalSize,
            compressedSize: blob.size
          });
        }, 'image/jpeg', qualityValue);
      };
      img.onerror = () => reject(new Error("Failed to load image for compression"));
      img.src = fileObj.url;
    });
  };

  const handleCompressAll = async () => {
    if (files.length === 0) return;
    setStatus('processing');
    setProgress(0);
    setError(null);
    
    const results = [];
    try {
      for (let i = 0; i < files.length; i++) {
        try {
          const result = await compressImage(files[i], quality);
          results.push(result);
        } catch (err) {
          console.error(`Error compressing ${files[i].name}:`, err);
          // Fallback to original
          results.push({
            name: files[i].name,
            blob: files[i].file,
            url: files[i].url,
            originalSize: files[i].originalSize,
            compressedSize: files[i].originalSize
          });
        }
        setProgress(Math.round(((i + 1) / files.length) * 100));
      }
      setCompressedFiles(results);
      setStatus('ready');
    } catch (err) {
      setError("An unexpected error occurred during processing.");
      setStatus('idle');
    }
  };

  const downloadAll = async () => {
      if (compressedFiles.length === 1) {
          const a = document.createElement('a');
          a.href = compressedFiles[0].url;
          a.download = compressedFiles[0].name;
          a.click();
      } else {
          const zip = new JSZip();
          compressedFiles.forEach(cf => zip.file(cf.name, cf.blob));
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(content);
          a.download = "BulkWizards_Optimized_Images.zip";
          a.click();
      }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 MB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const reset = () => {
    files.forEach(f => URL.revokeObjectURL(f.url));
    compressedFiles.forEach(f => URL.revokeObjectURL(f.url));
    setFiles([]);
    setCompressedFiles([]);
    setStatus('idle');
    setError(null);
  };

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Bulk Image Compressor"
        slug="compress-image-size-bulk-online-free"
        title="Bulk Image Compressor Online Free — Reduce Size without Quality Loss"
        description="Compress JPG, PNG, and WebP images in bulk by up to 90% without losing quality. 100% free, private browser-based tool. Save storage and speed up your website instantly."
        keywords="bulk image compressor free, reduce image size online, compress photos without losing quality, image optimizer online, batch image compressor"
        category="Image Tools"
        faqs={[
          { q: 'How much can this tool reduce file sizes?', a: 'Typically 50–90%, depending on the original image and quality setting chosen. The tool shows exact before/after sizes for each file.' },
          { q: 'Will compressed images look blurry?', a: 'At 70% quality and above, compression artifacts are barely noticeable. Use the quality slider to find the right balance for your use case.' },
        ]}
      />

      <ToolHeader 
        title="Bulk Image Compressor Free Online"
        description="Drastically reduce image file sizes in bulk without sacrificing quality. Fast, secure, and 100% free tool that runs entirely on your device."
        category="image"
        features={[
          { icon: <Minimize2 size={18} />, title: "Bulk Compression", desc: "Process up to 12 images at once" },
          { icon: <Zap size={18} />, title: "Instant Quality", desc: "Live quality-to-size adjustments" },
          { icon: <ShieldCheck size={18} />, title: "100% Private", desc: "No uploads, always secure" }
        ]}
      />

      <div className="tool-workspace glass-effect">

        {status === 'idle' && files.length === 0 && (
          <div 
            className={`upload-area ${dragActive ? 'active' : ''}`}
            onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            style={{ margin: '40px 0', padding: '60px 20px' }}
          >
            <UploadCloud size={48} style={{ color: 'var(--accent-primary)', marginBottom: '15px' }} />
            <h3>Drop images here or click to upload</h3>
            <p>Supports JPG, PNG, WebP — Up to {MAX_FILE_SIZE_MB}MB per file</p>
            <input ref={fileInputRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={(e) => processFiles(e.target.files)} />
          </div>
        )}

        {files.length > 0 && status === 'idle' && (
          <div className="process-config" style={{ marginTop: '30px' }}>
            <div className="files-grid-simple" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px', justifyContent: 'center' }}>
               {files.map((f, i) => (
                 <div key={i} className="mini-file-tag" style={{ background: 'var(--bg-900)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', display: 'flex', gap: '8px', border: '1px solid var(--stroke)' }}>
                   <ImageIcon size={14} /> {f.name}
                 </div>
               ))}
               <button onClick={() => fileInputRef.current.click()} className="add-more-btn" style={{ background: 'none', border: '1px dashed var(--stroke)', padding: '6px 12px', borderRadius: '20px', cursor: 'pointer', fontSize: '0.85rem' }}>+ Add More</button>
            </div>

            <div className="quality-control glass-effect" style={{ maxWidth: '400px', margin: '0 auto 30px', padding: '20px', borderRadius: '15px', background: 'var(--bg-900)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Compression Quality</span>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{Math.round(quality * 100)}%</span>
              </div>
              <input type="range" min="0.1" max="1" step="0.05" value={quality} onChange={(e) => setQuality(parseFloat(e.target.value))} style={{ width: '100%', accentColor: 'var(--accent-primary)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <span>Smallest File</span>
                <span>Best Quality</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
               <button className="btn-primary" onClick={handleCompressAll} style={{ padding: '12px 30px' }}>
                 <Minimize2 size={18} /> Compress {files.length} Images
               </button>
               <button className="btn-secondary" onClick={reset}>Cancel</button>
            </div>
          </div>
        )}

        {status === 'processing' && (
          <div style={{ textAlign: 'center', margin: '60px 0' }}>
            <Loader2 className="animate-spin" size={40} style={{ color: 'var(--accent-primary)', margin: '0 auto 20px' }} />
            <h3>Processing Images... {progress}%</h3>
            <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: 'var(--bg-900)', borderRadius: '3px', margin: '20px auto', overflow: 'hidden' }}>
               <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.3s' }}></div>
            </div>
          </div>
        )}

        {status === 'ready' && (
          <div className="results-container" style={{ marginTop: '40px' }}>
            <div className="results-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '30px' }}>
               {compressedFiles.map((cf, i) => (
                 <div key={i} className="result-item glass-effect" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px 20px', borderRadius: '12px', background: 'var(--bg-900)' }}>
                    <div style={{ textAlign: 'left' }}>
                      <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>{cf.name}</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {formatSize(cf.originalSize)} → <span style={{ color: 'var(--success)' }}>{formatSize(cf.compressedSize)}</span>
                      </p>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>
                      -{Math.round((1 - cf.compressedSize / cf.originalSize) * 100)}%
                    </div>
                 </div>
               ))}
            </div>
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
               <button className="btn-primary" onClick={downloadAll} style={{ padding: '12px 30px' }}>
                 <Download size={18} /> Download All ({compressedFiles.length})
               </button>
               <button className="btn-secondary" onClick={reset}>Optimize More</button>
            </div>
          </div>
        )}

        {error && (
          <div style={{ marginTop: '25px', padding: '15px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--error)', borderRadius: '10px', color: 'var(--error)', display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center' }}>
             <p style={{ margin: 0, fontWeight: 600 }}>⚠️ {error}</p>
             <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', textDecoration: 'underline' }}>Dismiss</button>
          </div>
        )}

        <HowToUse steps={[
          { icon: <UploadCloud size={24} />, title: 'Upload Your Images', desc: 'Drag and drop your JPG, PNG, or WebP images onto the page. You can add up to 12 files at a time.' },
          { icon: <Minimize2 size={24} />, title: 'Choose Quality and Compress', desc: 'Use the Quality slider to balance file size vs. visual quality. Then hit "Compress Images" to start — it runs entirely in your browser.' },
          { icon: <Download size={24} />, title: 'Download Your Compressed Files', desc: 'You will see the before/after file size for each image. Download them all at once as a ZIP file.' }
        ]} />

        {/* SEO Content Section */}
        <SeoContent 
          title="How Offline Batch Image Compression Saves Time"
          content="Sending heavy, unoptimized images can significantly degrade website performance and clutter your device storage. BulkWizards’s bulk image compressor lets you process dozens of high-resolution pictures at once, executing lightning-fast compression completely offline without relying on slow internet speeds to upload and download your files."
          sections={[
            {
              title: "Secure Reductions",
              content: "We prioritize your privacy. By running our advanced compression algorithms entirely natively in your browser, your personal memories and confidential documents are never uploaded to our servers. You benefit from immediate results and total data security."
            },
            {
              title: "High Quality Retained",
              content: "Using the power of your device's Canvas API, you retain complete control over the optimal balance between visual quality and file size. Adjust the slider and instantly get dramatically smaller JPEGs or WebPs without noticeable visual degradation. 100% free forever."
            }
          ]}
        />
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .upload-area.active { border-color: var(--accent-primary) !important; background: var(--accent-primary-80) !important; }
      ` }} />
    </div>
  );
};

export default ImageCompressor;
