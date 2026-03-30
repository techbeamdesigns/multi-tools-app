import { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { Upload, FileText, Image as ImageIcon, X, ArrowUp, ArrowDown, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const ImageToPdf = () => {
  const [images, setImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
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
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    const newImages = imageFiles.map(file => ({
      id: Math.random().toString(36).substring(7),
      file: file,
      preview: URL.createObjectURL(file),
      name: file.name
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (idToRemove) => {
    setImages(prev => prev.filter(img => img.id !== idToRemove));
  };

  const moveImage = (index, direction) => {
    const newImages = [...images];
    if (direction === 'up' && index > 0) {
      [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
    } else if (direction === 'down' && index < newImages.length - 1) {
      [newImages[index + 1], newImages[index]] = [newImages[index], newImages[index + 1]];
    }
    setImages(newImages);
  };

  const convertToPdf = async () => {
    if (images.length === 0) return;
    setIsProcessing(true);

    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 10;

      for (let i = 0; i < images.length; i++) {
        const imgObj = images[i];
        
        // Add new page after first image
        if (i > 0) doc.addPage();

        const img = new Image();
        img.src = imgObj.preview;
        await new Promise((resolve) => (img.onload = resolve));

        // Calculate aspect ratio
        const imgRatio = img.width / img.height;
        const pageRatio = (pageWidth - margin * 2) / (pageHeight - margin * 2);

        let finalWidth, finalHeight;

        if (imgRatio > pageRatio) {
          finalWidth = pageWidth - margin * 2;
          finalHeight = finalWidth / imgRatio;
        } else {
          finalHeight = pageHeight - margin * 2;
          finalWidth = finalHeight * imgRatio;
        }

        const x = (pageWidth - finalWidth) / 2;
        const y = (pageHeight - finalHeight) / 2;

        try {
          doc.addImage(img, 'JPEG', x, y, finalWidth, finalHeight);
        } catch (e) {
          // Fallback if not JPEG
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = canvas.toDataURL('image/jpeg', 1.0);
          doc.addImage(dataUrl, 'JPEG', x, y, finalWidth, finalHeight);
        }
      }

      doc.save('converted-images.pdf');
    } catch (err) {
      console.error(err);
      alert("Error converting to PDF");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Image to PDF Converter"
        slug="convert-images-to-pdf-bulk-online-free"
        title="Convert Images to PDF Bulk Online Free — Combine Photos"
        description="Merge multiple JPG, PNG, or WebP images into one PDF document for free. Professional bulk image to PDF converter with page reordering. 100% private and secure."
        keywords="convert images to pdf bulk, jpg to pdf online free, merge photos to pdf, bulk image to pdf converter, combine images into pdf"
        category="PDF Tools"
        faqs={[
          { q: 'How do I add multiple images on different pages?', a: 'Simply upload multiple images. Each image becomes its own page. Reorder pages using the up/down arrows before converting.' },
          { q: 'What image formats are supported?', a: 'Any image format your browser supports — typically JPG, PNG, WebP, and GIF.' },
        ]}
      />

      <ToolHeader 
        title="Convert Images to PDF Bulk Online"
        description="Instantly combine high-quality images into a single professional PDF. 100% free tool that processes your files locally for maximum security."
        category="generator"
        features={[
          { icon: <ImageIcon size={18} />, title: "Multi-Image", desc: "Add unlimited JPG/PNG files" },
          { icon: <FileText size={18} />, title: "Page Ordering", desc: "Drag & drop to rearrange" },
          { icon: <ShieldCheck size={18} />, title: "100% Secure", desc: "Works entirely in your browser" }
        ]}
      />

      <div className="tool-workspace glass-effect">

          <div 
            className={`upload-area ${dragActive ? 'active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{ marginBottom: '20px' }}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="file-input"
              accept="image/*"
              multiple
              onChange={handleChange}
            />
            <ImageIcon className="upload-icon" size={48} />
            <h3>Drop images here to add pages</h3>
            <p>Or click to browse your files (JPG, PNG)</p>
          </div>

          {images.length > 0 && (
            <div className="pdf-builder-area" style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                 <h3>Pages ({images.length})</h3>
                 <button 
                  className="btn-primary" 
                  onClick={convertToPdf}
                  disabled={isProcessing}
                 >
                   <FileText size={18} />
                   {isProcessing ? 'Generating PDF...' : 'Download PDF'}
                 </button>
              </div>

              <div className="image-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {images.map((img, index) => (
                  <div key={img.id} style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-800)', padding: '10px', borderRadius: '12px', border: '1px solid var(--stroke)', gap: '15px' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <button 
                        onClick={() => moveImage(index, 'up')} 
                        disabled={index === 0}
                        style={{ background: 'none', border: 'none', cursor: index === 0 ? 'default' : 'pointer', opacity: index === 0 ? 0.3 : 1 }}
                      >
                        <ArrowUp size={16} />
                      </button>
                      <button 
                        onClick={() => moveImage(index, 'down')} 
                        disabled={index === images.length - 1}
                        style={{ background: 'none', border: 'none', cursor: index === images.length - 1 ? 'default' : 'pointer', opacity: index === images.length - 1 ? 0.3 : 1 }}
                      >
                        <ArrowDown size={16} />
                      </button>
                    </div>

                    <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, background: 'var(--stroke)' }}>
                      <img src={img.preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <p style={{ fontWeight: 500, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Page {index + 1}</p>
                    </div>

                    <button 
                      onClick={() => removeImage(img.id)}
                      style={{ background: '#fee2e2', color: 'var(--error)', border: 'none', width: '30px', height: '30px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <HowToUse steps={[
        { icon: <ImageIcon size={24} />, title: 'Upload Your Images', desc: 'Click the upload area or drag and drop your JPG or PNG images. Each image will become one page in the PDF.' },
        { icon: <ArrowUp size={24} />, title: 'Arrange the Page Order', desc: 'Use the up/down arrows next to each image to reorder the pages exactly how you want them to appear in the PDF.' },
        { icon: <FileText size={24} />, title: 'Download the PDF', desc: 'Click "Download PDF" and your images are compiled into a single beautiful PDF — instantly, no upload needed.' }
      ]} />

      <SeoContent 
        title="Compiling Images to PDF Securely and Offline"
        content="Use our free Image to PDF application to batch combine multiple images into a single PDF instantly. We support both JPG and PNG formats, allowing you to create comprehensive documents. Because the compilation process runs natively in your browser, your local files remain entirely secure with zero external uploads."
        sections={[
          {
            title: "Local Document Privacy",
            content: "Combining personal photos, invoices, or secure identification documents requires utmost privacy. Unlike remote converters, our localized bulk image-to-PDF compiler guarantees that your data is never sent to a cloud server. Your resulting PDF document is generated safely right on your own device."
          },
          {
            title: "Fast Batch Compilation",
            content: "Our lightning-fast compiler is capable of ingesting dozens of images in a single batch, automatically ordering them into a pristine PDF document format. It's the most efficient method available online for handling bulk image conversions securely without watermarks or file size constraints."
          }
        ]}
      />
    </>
  );
};

export default ImageToPdf;
