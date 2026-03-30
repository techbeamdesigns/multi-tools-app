import { useState, useRef } from 'react';
import { UploadCloud, Download, Frame, Loader2, Image as ImageIcon, Zap, ShieldCheck, Sparkles } from 'lucide-react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 25;

const ResizeImage = () => {
  const [files, setFiles] = useState([]);
  const [resizedFiles, setResizedFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, uploading, converting, ready
  const [progress, setProgress] = useState(0);
  const [originalDims, setOriginalDims] = useState({ w: 0, h: 0 }); // Derived from first image
  const [newDims, setNewDims] = useState({ w: 0, h: 0 });
  const [maintainRatio, setMaintainRatio] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFiles = (selectedFiles) => {
    let validFiles = Array.from(selectedFiles).filter(file => file.type.startsWith('image/'));

    if (validFiles.length === 0) {
      alert("Please upload valid image files.");
      return;
    }

    const oversized = validFiles.filter(f => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized.length > 0) {
      alert(`Some files exceed the ${MAX_FILE_SIZE_MB}MB limit and were removed.`);
      validFiles = validFiles.filter(f => f.size <= MAX_FILE_SIZE_MB * 1024 * 1024);
    }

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
          
          const newFiles = validFiles.map(f => ({ file: f, url: URL.createObjectURL(f) }));
          setFiles(prev => [...prev, ...newFiles]);
          
          // Set initial dimensions based on the very first file
          if (files.length === 0 && newFiles.length > 0) {
            const img = new Image();
            img.src = newFiles[0].url;
            img.onload = () => {
               setOriginalDims({ w: img.width, h: img.height });
               setNewDims({ w: img.width, h: img.height });
            };
          }
          
          setResizedFiles([]);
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

  const resizeImages = async () => {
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
              const targetW = parseInt(newDims.w) || img.width;
              const targetH = parseInt(newDims.h) || img.height;
              
              canvas.width = targetW;
              canvas.height = targetH;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0, targetW, targetH);
              
              canvas.toBlob((b) => resolve(b), fileObj.file.type, 0.95);
            };
        });
        
        results.push({
            name: "resized_" + fileObj.file.name,
            blob: blob,
            url: URL.createObjectURL(blob),
            dimensions: `${newDims.w}x${newDims.h}`
        });
        
        setProgress(i + 1);
    }
    
    setResizedFiles(results);
    setStatus('ready');
  };

  const handleWidthChange = (val) => {
    const w = val;
    let h = newDims.h;
    if (maintainRatio && originalDims.w > 0) {
      h = Math.round((w / originalDims.w) * originalDims.h);
    }
    setNewDims({ w, h });
  };

  const handleHeightChange = (val) => {
    const h = val;
    let w = newDims.w;
    if (maintainRatio && originalDims.h > 0) {
      w = Math.round((h / originalDims.h) * originalDims.w);
    }
    setNewDims({ w, h });
  };

  const downloadAll = async () => {
      if (resizedFiles.length === 1) {
          const a = document.createElement('a');
          a.href = resizedFiles[0].url;
          a.download = resizedFiles[0].name;
          a.click();
      } else if (resizedFiles.length > 1) {
          const zip = new JSZip();
          resizedFiles.forEach(cf => {
              zip.file(cf.name, cf.blob);
          });
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(content);
          a.download = "BulkWizards_Resized_Images.zip";
          a.click();
      }
  };

  const resetAll = () => {
      files.forEach(f => URL.revokeObjectURL(f.url));
      resizedFiles.forEach(f => URL.revokeObjectURL(f.url));
      setFiles([]);
      setResizedFiles([]);
      setStatus('idle');
      setProgress(0);
  };


  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Bulk Image Resizer"
        slug="resize-image-bulk-online-free-tool"
        title="Resize Image Online Free — Batch Photo Resizer Tool"
        description="Resize images in bulk to any pixel dimensions for free. Maintain aspect ratio, batch process multiple photos at once. 100% private and secure browser-based tool."
        keywords="resize image online free, bulk image resizer, batch photo resizer, change image pixels online, free image dimensions tool"
        category="Image Tools"
        faqs={[
          { q: 'How do I resize multiple images to the same size at once?', a: 'Upload all images, set your target width and height, optionally lock the aspect ratio, then click Resize All Images. All files are resized to the same dimensions in one step.' },
          { q: 'Does resizing images lower their quality?', a: 'Resizing to similar dimensions preserves most quality. Extreme downscaling reduces detail, but the tool outputs at 95% JPEG quality to retain maximum visual fidelity.' },
        ]}
      />

      <ToolHeader 
        title="Batch Image Resizer Free Online"
        description="Instantly resize multiple images for social media or web. Fast, secure, and 100% free browser-based processing with no server uploads."
        category="image"
        features={[
          { icon: <Frame size={18} />, title: "Precision Resizing", desc: "Set exact Width and Height in px" },
          { icon: <Zap size={18} />, title: "Ratio Lock", desc: "Maintain perfect image proportions" },
          { icon: <ShieldCheck size={18} />, title: "Private & Free", desc: "No uploads, unlimited batch use" }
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
              <h3>Drag & drop Image or click to browse</h3>
              <p>accepts .jpg, .png, .webp — Max {MAX_FILE_SIZE_MB}MB — Batch up to {MAX_FILES} files</p>
              <input ref={fileInputRef} type="file" multiple className="file-input" accept="image/*" onChange={(e) => { if(e.target.files.length) processFiles(e.target.files); }} />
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
          <div className="action-area" style={{ display: 'flex', flexDirection: 'row', gap: '30px', alignItems: 'flex-start', flexWrap: 'wrap', width: '100%' }}>
            
            {status === 'idle' && (
              <>
                {/* Visual List of queued files */}
                <div style={{ flex: 1, minWidth: '300px' }}>
                   <h3 style={{ marginBottom: '15px', fontSize: '1.1rem' }}>Queued Images</h3>
                   <div className="files-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }}>
                     {files.map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-800)', padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--stroke)' }}>
                           <ImageIcon size={20} color="var(--text-secondary)" />
                           <span style={{ fontSize: '0.9rem', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.file.name}</span>
                        </div>
                     ))}
                     {files.length < MAX_FILES && (
                        <button onClick={() => fileInputRef.current.click()} style={{ background: 'none', border: '1px dashed var(--stroke)', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)', textAlign: 'center' }}>
                          + Add More Images
                        </button>
                     )}
                   </div>
                </div>

                <div className="control-panel glass-effect" style={{ flex: 1, padding: '25px', borderRadius: '12px', minWidth: '300px', background: 'var(--bg-800)', border: '1px solid var(--stroke)' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Batch Resize Settings</h3>
                  
                  <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>Width (px)</label>
                      <input type="number" value={newDims.w} onChange={(e) => handleWidthChange(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--stroke)' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '5px', color: 'var(--text-secondary)' }}>Height (px)</label>
                      <input type="number" value={newDims.h} onChange={(e) => handleHeightChange(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--stroke)' }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '25px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <input type="checkbox" checked={maintainRatio} onChange={(e) => setMaintainRatio(e.target.checked)} style={{ accentColor: 'var(--accent-primary)', width: '16px', height: '16px' }} />
                      Maintain aspect ratio (based on 1st image)
                    </label>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button className="btn-primary" onClick={resizeImages} style={{ width: '100%' }}>
                      <Frame /> Resize All Images
                    </button>
                    <button className="btn-secondary" onClick={resetAll} style={{ width: '100%' }}>Cancel</button>
                  </div>
                </div>
              </>
            )}

            {status === 'converting' && (
               <div style={{ textAlign: 'center', width: '100%', margin: '40px 0' }}>
                  <Loader2 className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 15px auto', animation: 'spin 1s linear infinite' }} />
                  <h3>Converting... ({progress}/{files.length})</h3>
               </div>
            )}
            
            {status === 'ready' && (
              <div className="results-area" style={{ width: '100%', textAlign: 'center' }}>
                <div className="success-banner" style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', padding: '12px 24px', borderRadius: '8px', color: 'var(--success)', marginBottom: '25px' }}>
                  <p style={{ margin: 0, fontWeight: '600' }}>✅ Ready — Download Resized ({resizedFiles.length} files)</p>
                </div>
                <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button onClick={downloadAll} className="btn-primary">
                    <Download /> Download {resizedFiles.length > 1 ? 'ZIP' : 'Image'}
                  </button>
                  <button className="btn-secondary" onClick={resetAll}>
                    Resize More Files
                  </button>
                </div>
              </div>
            )}
            
            {/* Hidden input for add more */}
            <input ref={fileInputRef} type="file" multiple className="file-input" style={{ display: 'none' }} accept="image/*" onChange={(e) => { if(e.target.files.length) processFiles(e.target.files); }} />
          </div>
        )}
      </div>
      <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 100% { transform: rotate(360deg); } }`}} />

      <HowToUse steps={[
        { icon: <UploadCloud size={24} />, title: 'Upload Your Images', desc: 'Drag and drop your photos onto the upload area, or click to browse. You can upload up to 10 images at once.' },
        { icon: <Frame size={24} />, title: 'Set Your Dimensions', desc: 'Enter a width and height in pixels, or pick a preset (like 1080x1080 for Instagram). Toggle "Keep Ratio" so your images don\'t get stretched.' },
        { icon: <Download size={24} />, title: 'Resize and Download', desc: 'Click "Resize Images" to process everything. Download as a single file or a ZIP with all resized images inside.' }
      ]} />

      <SeoContent 
        title="Resizing Multiple Images Quickly and Privately"
        content="BulkWizards offers a lightning-fast bulk image resizer tailored for professionals, marketers, and developers. Changing the dimensions of multiple images can be a tedious task natively on your computer, but our tool lets you batch process dozens of pictures securely within your browser. There are no server uploads involved, guaranteeing 100% data privacy."
        sections={[
          {
            title: "Offline Batch Processing",
            content: "Skip the upload queue and avoid slow server processing times. Because our resizing tool executes entirely in your browser using local device memory, you experience zero server lag. You can lock in aspect ratios or set custom exact dimensions for maximum precision, all without paying a dime."
          },
          {
            title: "Perfecting Dimensions",
            content: "Every social media network requires specific image dimensions. Whether you are generating uniform thumbnails for YouTube, resizing profile pictures, or fitting content into an Instagram canvas, our bulk processor handles it instantly and seamlessly without degrading pixel quality."
          }
        ]}
      />

    </div>
  );
};

export default ResizeImage;
