import { useState, useRef } from 'react';
import { Upload, Download, RefreshCw, FileImage, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const WebpToPng = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [convertedUrl, setConvertedUrl] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (selectedFile) => {
    if (selectedFile && selectedFile.type === 'image/webp') {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setConvertedUrl('');
    } else {
      alert("Please upload a .webp image.");
    }
  };

  const convertImage = () => {
    if (!previewUrl) return;
    setIsConverting(true);

    const img = new Image();
    img.src = previewUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      // Fill transparent webp with white background for solid PNG visually, or leave transparent
      ctx.drawImage(img, 0, 0);

      // Convert to PNG data URI
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      setConvertedUrl(dataUrl);
      setIsConverting(false);
    };
    
    img.onerror = () => {
      alert("Failed to load image for conversion.");
      setIsConverting(false);
    };
  };

  const resetTool = () => {
    setFile(null);
    setPreviewUrl('');
    setConvertedUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <>
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="WebP to PNG Converter"
        slug="convert-webp-to-png-lossless-free"
        title="Convert WebP to PNG Online Free — Lossless & Secure Converter"
        description="Convert Google WebP images to universal PNG format for free. Lossless quality, instant processing, and 100% private extraction in your browser."
        keywords="convert webp to png online, webp to png free, lossless webp converter, google webp to png, unlimited webp conversion"
        category="Image Tools"
        faqs={[
          { q: 'Why can’t I open WebP images in some apps?', a: 'WebP is a modern format created by Google. Older software and some apps do not support it. Converting to PNG solves this instantly.' },
          { q: 'Does this work for animated WebP?', a: 'This tool converts the first frame of an animated WebP to a static PNG.' },
        ]}
      />

      <ToolHeader 
        title="WebP to PNG Converter Free Online"
        description="Convert modern WebP images to high-quality PNG format instantly. Secure, private, and 100% free tool that runs entirely in your own browser."
        category="image"
        features={[
          { icon: <FileImage size={18} />, title: "Format Swap", desc: "Instant WebP to PNG extraction" },
          { icon: <Zap size={18} />, title: "Crystal Clear", desc: "No loss in image quality or pixels" },
          { icon: <ShieldCheck size={18} />, title: "Free & Private", desc: "Unlimited use without signups" }
        ]}
      />

      <div className="tool-workspace glass-effect">

          {!file ? (
            <div 
              className={`upload-area ${dragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="file-input"
                accept="image/webp"
                onChange={handleChange}
              />
              <FileImage className="upload-icon" size={48} />
              <h3>Drag & Drop your WebP file here</h3>
              <p>or click to browse from your device</p>
            </div>
          ) : (
            <div className="action-area">
              <img src={previewUrl} alt="Preview" className="preview-image" />
              
              <div className="file-info" style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </div>

              <div className="button-group" style={{ display: 'flex', gap: '15px' }}>
                {!convertedUrl ? (
                  <>
                    <button className="btn-secondary" onClick={resetTool}>
                      <RefreshCw size={18} /> Choose Another
                    </button>
                    <button 
                      className="btn-primary" 
                      onClick={convertImage}
                      disabled={isConverting}
                      style={{ minWidth: '180px' }}
                    >
                      <RefreshCw size={18} className={isConverting ? "spin" : ""} />
                      {isConverting ? 'Converting...' : 'Convert to PNG'}
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn-secondary" onClick={resetTool}>
                      <RefreshCw size={18} /> Convert Another
                    </button>
                    <a 
                      href={convertedUrl} 
                      download={file.name.replace(/\.webp$/i, '.png')} 
                      className="btn-primary"
                      style={{ textDecoration: 'none' }}
                    >
                      <Download size={18} /> Download PNG
                    </a>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <HowToUse steps={[
        { icon: <FileImage size={24} />, title: 'Upload Your WebP File', desc: 'Click the upload area or drag your .webp image onto the page. The tool accepts any standard WebP file.' },
        { icon: <RefreshCw size={24} />, title: 'Click Convert to PNG', desc: 'Hit "Convert to PNG" and the conversion happens instantly right in your browser. No files are sent anywhere.' },
        { icon: <Download size={24} />, title: 'Download the PNG', desc: 'Once converted, click the Download button to save your high-quality PNG file to your device.' }
      ]} />

      <SeoContent 
        title="The Need to Convert WebP to PNG Formats"
        content="While Google's WebP format offers excellent compression for websites, it is often unsupported by older desktop software or image editors. BulkWizards provides a fast, free local processor to help you extract WebP images back into the universally compatible PNG format without leaving your browser or sacrificing quality."
        sections={[
          {
            title: "Offline Extraction",
            content: "By executing the conversion offline using the cutting-edge power of your own device, your files are never exposed to remote cloud environments. This offline capability ensures complete file privacy. Additionally, the lack of an upload queue guarantees a lightning-fast process that completely eliminates server lag."
          },
          {
            title: "100% Free & Unlimited",
            content: "Enjoy our premium quality image handling tools without any subscriptions or hidden watermarks. Transform your image workflows safely with a high-end converter built to prioritize your data privacy, speed, and overall user experience."
          }
        ]}
      />

    </>
  );
};

export default WebpToPng;
