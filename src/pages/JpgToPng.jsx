import { useState, useRef } from 'react';
import { UploadCloud, Download, Image as ImageIcon, Loader2, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 25;

const JpgToPng = () => {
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
    let validFiles = Array.from(selectedFiles).filter(
      file => file.type === 'image/jpeg' || file.type === 'image/jpg'
    );

    if (validFiles.length === 0) {
      alert("Please upload valid JPG/JPEG images.");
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
      
      // Simulate fast client-side upload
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

  const convertToPng = async () => {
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
              ctx.drawImage(img, 0, 0);
              canvas.toBlob((b) => resolve(b), 'image/png', 1.0);
            };
        });
        
        results.push({
            name: fileObj.file.name.replace(/\.[^/.]+$/, "") + ".png",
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
          a.download = "BulkWizards_PNGs.zip";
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
        toolName="JPG to PNG Converter"
        slug="convert-jpg-to-png-free-online"
        title="Convert JPG to PNG Free Online — Bulk & Lossless Converter"
        description="Convert JPG images to PNG format in bulk for free. High-quality lossless conversion entirely in your browser. No upload, 100% private, and unlimited usage."
        keywords="convert jpg to png online, jpg to png free, bulk jpg to png converter, lossless image converter, jpeg to png online"
        category="Image Tools"
        faqs={[
          { q: 'How do I convert JPG to PNG without losing quality?', a: 'Upload your JPG files and click Convert. BulkWizards processes everything in your browser using lossless PNG encoding — no quality is lost and no files are uploaded.' },
          { q: 'Is there a file size or batch limit?', a: 'There is no strict batch limit. You can convert up to 10 files at once per session. Each file can be up to 25 MB.' },
          { q: 'Does the tool work offline?', a: 'Yes. Once the page loads, all conversion happens locally in your browser — no internet connection is needed for processing.' },
        ]}
      />

      <ToolHeader 
        title="Bulk JPG to PNG Converter Free Online"
        description="Batch convert your JPG images to high-quality lossless PNG format instantly. 100% free, private browser-based processing with no server uploads."
        category="image"
        features={[
          { icon: <Zap size={18} />, title: "Instant Conversion", desc: "No queues, zero waiting time" },
          { icon: <ShieldCheck size={18} />, title: "Full Privacy", desc: "Files never leave your browser" },
          { icon: <Sparkles size={18} />, title: "100% Free", desc: "No registration or watermarks" }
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
              <h3>Drag & drop JPG or click to browse</h3>
              <p>accepts .jpg, .jpeg — Max {MAX_FILE_SIZE_MB}MB — Batch up to {MAX_FILES} files</p>
              <input ref={fileInputRef} type="file" multiple className="file-input" accept="image/jpeg, image/jpg" onChange={handleChange} />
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
              <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                <button className="btn-primary" onClick={convertToPng}>
                  <ImageIcon /> Convert to PNG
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
                  <p style={{ margin: 0, fontWeight: '600' }}>✅ Ready — Download PNG ({convertedFiles.length} files)</p>
                </div>
                <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button onClick={downloadAll} className="btn-primary">
                    <Download /> Download {convertedFiles.length > 1 ? 'ZIP' : 'PNG'}
                  </button>
                  <button className="btn-secondary" onClick={resetAll}>
                    Convert More Files
                  </button>
                </div>
              </div>
            )}
            
            {/* Hidden input for add more */}
            <input ref={fileInputRef} type="file" multiple className="file-input" style={{ display: 'none' }} accept="image/jpeg, image/jpg" onChange={handleChange} />
          </div>
        )}
      </div>
      <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 100% { transform: rotate(360deg); } }`}} />

      <HowToUse steps={[
        { icon: <UploadCloud size={24} />, title: 'Upload Your JPG Files', desc: 'Click the upload area or drag and drop your JPG images. You can add up to 10 files at once — no signup or account needed.' },
        { icon: <Zap size={24} />, title: 'Click Convert to PNG', desc: 'Hit the big "Convert to PNG" button. Your files are converted instantly right in your browser — nothing is sent to any server.' },
        { icon: <Download size={24} />, title: 'Download Your PNG Files', desc: 'Once done, click Download. If you converted multiple files, they are packed into a ZIP for easy saving.' }
      ]} />

      <SeoContent 
        title="Why Convert JPG to PNG Locally?"
        content="Converting your images locally means ultimate privacy. Most online image converters force you to upload your sensitive photos to their cloud servers, posing severe security risks. BulkWizards process everything natively in your browser. Whether you are converting personal photos or confidential documents from JPG to PNG, your files remain strictly on your own device."
        sections={[
          {
            title: "The Speed Advantage of Batch Image Conversion",
            content: "Why convert images one by one? Our lightning-fast bulk processor allows you to convert multiple JPG files to high-quality PNG simultaneously. Because the processing uses your device's own CPU resources instead of relying on slow internet uploads, you experience zero server lag and absolutely no queues. You can comfortably batch edit dozens of photos in seconds."
          },
          {
            title: "Ensuring Privacy with Zero Server Uploads",
            content: "Transparency and alpha-channel preservation make PNG the ideal format for logos and graphics. By using our secure, offline, and 100% free converter, you get pristine, lossless image conversions with zero hidden fees and no watermarks added."
          }
        ]}
      />

    </div>
  );
};

export default JpgToPng;
