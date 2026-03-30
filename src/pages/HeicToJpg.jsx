import { useState, useRef } from 'react';
import { Download, RefreshCw, FileImage, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import heic2any from 'heic2any';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const HeicToJpg = () => {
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
    // Some browsers misidentify HEIC as octet-stream empty type, so we check extension too
    const isHeic = selectedFile.type === 'image/heic' || selectedFile.name.toLowerCase().endsWith('.heic');
    if (isHeic) {
      setFile(selectedFile);
      setConvertedUrl('');
      // We cannot preview HEIC natively in most browsers until converted
      setPreviewUrl(''); 
    } else {
      alert("Please upload a .heic image.");
    }
  };

  const convertImage = async () => {
    if (!file) return;
    setIsConverting(true);

    try {
      // heic2any converts the HEIC Blob to a JPEG Blob
      const convertedBlob = await heic2any({
        blob: file,
        toType: "image/jpeg",
        quality: 0.9
      });

      // It might return an array of blobs if sequence, take first
      const outBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
      
      const fileUrl = URL.createObjectURL(outBlob);
      setConvertedUrl(fileUrl);
      setPreviewUrl(fileUrl); // Show preview *after* conversion
      
    } catch (err) {
      console.error(err);
      alert("Failed to convert HEIC image. The file might be corrupted or unsupported.");
    } finally {
      setIsConverting(false);
    }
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
        toolName="HEIC to JPG Converter"
        slug="convert-heic-to-jpg-iphone-free"
        title="Convert HEIC to JPG Free Online — Secure iPhone Photo Converter"
        description="Easily convert Apple iPhone HEIC photos to standard JPG format for free. 100% private, runs in your browser, and preserves your photo quality without uploading."
        keywords="convert heic to jpg online, heic to jpg free, iphone photo converter, apple heic to jpeg, heic to jpg converter offline"
        category="Image Tools"
        faqs={[
          { q: 'Why does my iPhone save photos as HEIC?', a: 'Apple introduced HEIC (High Efficiency Image Codec) to save storage space. HEIC photos are about half the size of JPG with the same quality, but are not compatible with all devices.' },
          { q: 'Are my iPhone photos safe when I upload them?', a: 'Absolutely. This tool runs entirely in your browser. Your photos are never sent to any server — they stay on your device the entire time.' },
        ]}
      />

      <ToolHeader 
        title="HEIC to JPG Converter Free Online"
        description="Convert your Apple iPhone HEIC photos to universal JPG format instantly. Secure, private, and 100% free browser-based conversion with no server uploads."
        category="image"
        features={[
          { icon: <FileImage size={18} />, title: "Apple to Standard", desc: "Convert .HEIC to universal .JPG" },
          { icon: <Zap size={18} />, title: "Fast Extract", desc: "Extract high-quality JPEGs instantly" },
          { icon: <ShieldCheck size={18} />, title: "Free & Private", desc: "No cloud uploads, always secure" }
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
                accept=".heic,image/heic"
                onChange={handleChange}
              />
              <FileImage className="upload-icon" size={48} />
              <h3>Drop your HEIC file here</h3>
              <p>or click to browse from your device</p>
            </div>
          ) : (
            <div className="action-area">
              
              {previewUrl ? (
                 <img src={previewUrl} alt="Converted preview" className="preview-image" />
              ) : (
                 <div style={{ height: '300px', width: '300px', background: 'var(--bg-800)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '16px', border: '1px solid var(--stroke)', color: '#94a3b8', marginBottom: '20px' }}>
                    <FileImage size={48} opacity={0.5} />
                    <p style={{ position: 'absolute', marginTop: '70px', fontSize: '0.9rem' }}>HEIC Preview Unavailable</p>
                 </div>
              )}
              
              <div className="file-info" style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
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
                      {isConverting ? 'Extacting JPG...' : 'Convert to JPG'}
                    </button>
                  </>
                ) : (
                  <>
                    <button className="btn-secondary" onClick={resetTool}>
                      <RefreshCw size={18} /> Convert Another
                    </button>
                    <a 
                      href={convertedUrl} 
                      download={file.name.replace(/\.heic$/i, '.jpg')} 
                      className="btn-primary"
                      style={{ textDecoration: 'none' }}
                    >
                      <Download size={18} /> Download JPG
                    </a>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <HowToUse steps={[
        { icon: <FileImage size={24} />, title: 'Upload Your HEIC Photo', desc: 'Click the upload area or drop your iPhone .heic photo onto the page. This is the format Apple uses for your camera photos.' },
        { icon: <RefreshCw size={24} />, title: 'Convert to JPG', desc: 'Press "Convert to JPG" and wait a moment. The tool uses your device\'s power to convert the file — no internet required.' },
        { icon: <Download size={24} />, title: 'Download the JPG', desc: 'Once done, a preview appears and a Download button lets you save your converted JPG image.' }
      ]} />

      <SeoContent 
        title="Convert HEIC to JPG Offline and Maintain Privacy"
        content="Your Apple iPhone automatically saves high-resolution pictures in the HEIC format, but this file type often struggles with compatibility on non-Apple systems. Using our completely free offline converter, you can effortlessly extract your HEIC photos securely into standard JPEGs. Because everything happens natively on your own machine, your photos never hit a cloud server."
        sections={[
          {
            title: "Fast Batch Extraction",
            content: "By relying entirely on your computer's built-in processing power instead of external infrastructure, you experience zero server lag. Enjoy lightning-fast extraction that dramatically speeds up your workflow without forcing you to wait in upload queues."
          },
          {
            title: "100% Free Forever",
            content: "BulkWizards eliminates completely the need for expensive offline photo software packages. Quickly execute a local HEIC to JPG document extraction that’s secure, completely private, and 100% free forever."
          }
        ]}
      />

    </>
  );
};

export default HeicToJpg;
