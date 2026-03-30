import { useState, useRef } from 'react';
import { UploadCloud, Download, Image as ImageIcon, Loader2, Sparkles, Zap, ShieldCheck, ArrowRightLeft } from 'lucide-react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 25;

const PngToJpg = () => {
  const [files, setFiles] = useState([]);
  const [convertedFiles, setConvertedFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, uploading, converting, ready
  const [progress, setProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFiles = (selectedFiles) => {
    let validFiles = Array.from(selectedFiles).filter(file => file.type === 'image/png');

    if (validFiles.length === 0) {
      alert("Please upload valid PNG images.");
      return;
    }

    // Check sizes
    const oversized = validFiles.filter(f => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      alert(`Some files exceed the ${MAX_FILE_SIZE_MB}MB limit and were removed.`);
      validFiles = validFiles.filter(f => f.size <= MAX_FILE_SIZE_MB * 1024 * 1024);
    }

    // Limit to MAX_FILES
    if (files.length + validFiles.length > MAX_FILES) {
      alert(`You can only batch process up to ${MAX_FILES} files at a time.`);
      validFiles = validFiles.slice(0, Math.max(0, MAX_FILES - files.length));
    }

    if (validFiles.length > 0) {
      setStatus('uploading');
      
      let p = 0;
      const interval = setInterval(() => {
        p += 20;
        setProgress(p);
        if (p >= 100) {
          clearInterval(interval);
          setFiles(prev => [...prev, ...validFiles.map(f => ({ file: f, url: URL.createObjectURL(f) }))]);
          setConvertedFiles([]);
          setStatus('idle');
          setProgress(0);
        }
      }, 100);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) processFiles(e.dataTransfer.files);
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) processFiles(e.target.files);
  };

  const convertToJpg = async () => {
    if (files.length === 0) return;
    setStatus('converting');
    setProgress(0);
    
    const results = [];
    
    for (let i = 0; i < files.length; i++) {
        const fileObj = files[i];
        
        const blob = await new Promise((resolve) => {
            const img = new Image();
            img.src = fileObj.url;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = img.height;
              const ctx = canvas.getContext('2d');
              ctx.fillStyle = "#FFFFFF"; // Fill white background for transparent PNGs
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0);
              canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.95);
            };
        });
        
        results.push({
            name: fileObj.file.name.replace(/\.[^/.]+$/, "") + ".jpg",
            blob: blob,
            url: URL.createObjectURL(blob)
        });
        
        setProgress(i + 1);
    }
    
    setConvertedFiles(results);
    setStatus('ready');
  };

  const downloadAll = async () => {
      if (convertedFiles.length === 1) {
          const a = document.createElement('a');
          a.href = convertedFiles[0].url;
          a.download = convertedFiles[0].name;
          a.click();
      } else if (convertedFiles.length > 1) {
          const zip = new JSZip();
          convertedFiles.forEach(cf => {
              zip.file(cf.name, cf.blob);
          });
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(content);
          a.download = "BulkWizards_JPGs.zip";
          a.click();
      }
  };

  const resetAll = () => {
      files.forEach(f => URL.revokeObjectURL(f.url));
      convertedFiles.forEach(f => URL.revokeObjectURL(f.url));
      setFiles([]);
      setConvertedFiles([]);
      setStatus('idle');
      setProgress(0);
  };


  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="PNG to JPG Converter"
        slug="convert-png-to-jpg-free-online"
        title="Convert PNG to JPG Free Online — Fast Bulk Image Converter"
        description="Convert PNG images to JPG format for free in bulk. Instantly reduce image size for web performance. 100% private, offline-ready, no sign-up required."
        keywords="convert png to jpg online, png to jpg free converter, bulk png to jpg, batch image resize, compress png to jpg online"
        category="Image Tools"
        faqs={[
          { q: 'What happens to transparent PNG areas when converting to JPG?', a: 'Transparent areas are automatically filled with a white background, since JPG does not support transparency.' },
          { q: 'Will converting PNG to JPG reduce quality?', a: 'JPG uses lossy compression so there is a slight quality reduction, but BulkWizards uses 95% quality by default which is indistinguishable to the eye for most images.' },
          { q: 'Can I convert multiple PNG files at once?', a: 'Yes, you can batch-convert up to 10 PNG files per session, all at once.' },
        ]}
      />

      <ToolHeader 
        title="Batch PNG to JPG Converter Free Online"
        description="Instantly convert and optimize multiple PNG files into web-friendly JPGs. Fast, secure, and 100% free browser-based processing."
        category="image"
        features={[
          { icon: <ArrowRightLeft size={18} />, title: "Transparency Fix", desc: "Auto-fills transparent layers with white" },
          { icon: <Zap size={18} />, title: "Batch Convert", desc: "Process multiple PNGs in one go" },
          { icon: <ShieldCheck size={18} />, title: "100% Free", desc: "Private browser processing" }
        ]}
      />
      
      <div className="tool-workspace glass-effect">

        {files.length === 0 && status !== 'uploading' && (
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div 
              className={`upload-area ${dragActive ? "active" : ""}`}
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <UploadCloud className="upload-icon" />
              <h3>Drag & drop PNG or click to browse</h3>
              <p>accepts .png — Max {MAX_FILE_SIZE_MB}MB — Batch up to {MAX_FILES} files</p>
              <input ref={fileInputRef} type="file" multiple className="file-input" accept="image/png" onChange={handleChange} />
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '15px' }}>
              Files are processed securely entirely in your browser. No files are uploaded to our servers. <a href="#" style={{ color: 'var(--accent-primary)' }}>See Privacy Policy.</a>
            </p>
          </div>
        )}

        {status === 'uploading' && (
           <div className="action-area" style={{ textAlign: 'center', margin: '40px 0' }}>
               <Loader2 className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 20px auto', animation: 'spin 1s linear infinite' }} />
               <h3 style={{ fontSize: '1.2rem' }}>Uploading... {progress}%</h3>
               <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: 'var(--stroke)', borderRadius: '3px', margin: '15px auto', overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.2s' }}></div>
               </div>
           </div>
        )}

        {files.length > 0 && status !== 'uploading' && (
          <div className="action-area">
            <div className="files-list" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '25px' }}>
               {files.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-800)', padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--stroke)' }}>
                     <ImageIcon size={20} color="var(--text-secondary)" />
                     <span style={{ fontSize: '0.9rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.file.name}</span>
                  </div>
               ))}
               
               {status === 'idle' && files.length < MAX_FILES && (
                  <button onClick={() => fileInputRef.current.click()} style={{ background: 'none', border: '1px dashed var(--stroke)', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    + Add More
                  </button>
               )}
            </div>
            
            {status === 'idle' && (
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                <button className="btn-primary" onClick={convertToJpg}>
                  <ImageIcon /> Convert to JPG
                </button>
                <button className="btn-secondary" onClick={resetAll}>Cancel</button>
              </div>
            )}

            {status === 'converting' && (
               <div style={{ textAlign: 'center' }}>
                  <Loader2 className="animate-spin" size={32} style={{ color: 'var(--accent-primary)', margin: '0 auto 15px auto', animation: 'spin 1s linear infinite' }} />
                  <h3>Converting... ({progress}/{files.length})</h3>
               </div>
            )}
            
            {status === 'ready' && (
              <div className="results-area" style={{ width: '100%', textAlign: 'center' }}>
                <div className="success-banner" style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', padding: '12px 24px', borderRadius: '8px', color: 'var(--success)', marginBottom: '25px' }}>
                  <p style={{ margin: 0, fontWeight: '600' }}>✅ Ready — Download JPG ({convertedFiles.length} files)</p>
                </div>
                <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button onClick={downloadAll} className="btn-primary">
                    <Download /> Download {convertedFiles.length > 1 ? 'ZIP' : 'JPG'}
                  </button>
                  <button className="btn-secondary" onClick={resetAll}>
                    Convert More Files
                  </button>
                </div>
              </div>
            )}
            <input ref={fileInputRef} type="file" multiple className="file-input" style={{ display: 'none' }} accept="image/png" onChange={handleChange} />
          </div>
        )}
      </div>
      <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 100% { transform: rotate(360deg); } }`}} />

      <HowToUse steps={[
        { icon: <UploadCloud size={24} />, title: 'Upload Your PNG Files', desc: 'Click the upload area or drag and drop your PNG images. You can process up to 10 files in one batch.' },
        { icon: <ArrowRightLeft size={24} />, title: 'Click Convert to JPG', desc: 'Press "Convert to JPG" and watch the conversion happen instantly in your browser — no waiting, no uploads.' },
        { icon: <Download size={24} />, title: 'Download Your JPG Files', desc: 'Download each file individually or grab them all at once in a ZIP archive. That\'s it!' }
      ]} />

      <SeoContent 
        title="Batch Converting PNGs for Web Performance"
        content="Large PNG files can severely slow down your website. BulkWizards provides a lightning-fast bulk PNG to JPG converter that instantly shrinks your image payload while maintaining visual fidelity. Because our tool automatically fills transparent backgrounds with clean white pixels, you get a perfect outcome optimized natively for the web."
        sections={[
          {
            title: "Offline Processing",
            content: "Your privacy is our highest priority. Unlike other batch photo converters, BulkWizards runs entirely within your device's browser. This guarantees offline, secure processing, ensuring your pictures are never uploaded to any remote server. Experience zero server lag and absolutely no queued waiting times."
          },
          {
            title: "Performance & Size",
            content: "While PNGs are excellent for retaining transparency, JPEGs are significantly smaller and faster to load. This makes our 100% free offline format converter the ideal tool for web developers, social media managers, and designers who need fast batch optimization without watermarks or file size constraints."
          }
        ]}
      />

    </div>
  );
};

export default PngToJpg;
