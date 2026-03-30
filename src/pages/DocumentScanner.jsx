import { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Download, ScanLine, Copy, RefreshCw, Sparkles, Zap, ShieldCheck, Languages, SlidersHorizontal } from 'lucide-react';
// Lazy loaded heavy dependencies
let Tesseract = null;
let pdfjsLib = null;
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

// Note: Ensure tesseract.js is installed: npm install tesseract.jsx
// pdfjsLib worker script will be set dynamically

const DocumentScanner = () => {
  const [image, setImage] = useState(null); // File object
  const [preview, setPreview] = useState('');
  const [textRaw, setTextRaw] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ status: '', progress: 0 });
  const [dragActive, setDragActive] = useState(false);
  
  // New options state
  const [selectedLanguage, setSelectedLanguage] = useState('eng');
  const [enhanceImage, setEnhanceImage] = useState(true);

  const fileInputRef = useRef(null);

  // Clean-up object URLs
  useEffect(() => {
    return () => {
      // preview might be a data URL or blob URL. 
      // blob urls should be revoked, data urls are safe.
      if (preview && preview.startsWith('blob:')) URL.revokeObjectURL(preview);
    };
  }, [preview]);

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

  const handleFile = async (selectedFile) => {
    if (selectedFile.type.startsWith('image/') || selectedFile.type === 'application/pdf') {
      setImage(selectedFile);
      setTextRaw('');
      setScanProgress({ status: '', progress: 0 });

      if (selectedFile.type === 'application/pdf') {
        try {
          // Show quick preview of first page
          const arrayBuffer = await selectedFile.arrayBuffer();
          const typedArray = new Uint8Array(arrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedArray).promise;
          const page = await pdf.getPage(1);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: context, viewport: viewport }).promise;
          
          // Data URL is used here
          setPreview(canvas.toDataURL('image/jpeg', 0.8));
        } catch (err) {
          console.error("PDF Preview Error:", err);
          alert("Error loading PDF preview.");
        }
      } else {
        setPreview(URL.createObjectURL(selectedFile));
      }
    } else {
      alert("Please upload a valid image or PDF file.");
    }
  };

  // Process an image URL (data or blob) through a canvas to apply CSS filters
  const getProcessedCanvasUrl = async (sourceUrl) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        
        if (enhanceImage) {
          // Basic enhancement for OCR: boost contrast, convert to grayscale
          ctx.filter = 'contrast(150%) grayscale(100%)';
        }
        
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.95));
      };
      img.onerror = reject;
      img.src = sourceUrl;
    });
  };

  const scanDocument = async () => {
    if (!image) return;
    setIsScanning(true);
    setTextRaw('');

    try {
      // Lazy load dependencies
      if (!Tesseract || (image.type === 'application/pdf' && !pdfjsLib)) {
        setScanProgress({ status: 'Initializing processing engine...', progress: 0 });
        const [tessModule, pdfModule] = await Promise.all([
          import('tesseract.js'),
          image.type === 'application/pdf' ? import('pdfjs-dist') : Promise.resolve({ default: null })
        ]);
        Tesseract = tessModule.default || tessModule;
        if (pdfModule.default || pdfModule) {
          pdfjsLib = pdfModule.default || pdfModule;
          pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
        }
      }

      if (image.type === 'application/pdf') {
        const arrayBuffer = await image.arrayBuffer();
        const typedArray = new Uint8Array(arrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedArray).promise;
        const numPages = pdf.numPages;
        let cumulativeText = '';

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          setScanProgress({ status: `Processing page ${pageNum} of ${numPages}...`, progress: 0 });
          
          const page = await pdf.getPage(pageNum);
          // Render to canvas
          const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better OCR
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: context, viewport: viewport }).promise;
          
          const pageDataUrl = canvas.toDataURL('image/jpeg', 0.95);
          
          // Apply enhancement if requested
          const finalUrl = enhanceImage ? await getProcessedCanvasUrl(pageDataUrl) : pageDataUrl;

          // Process with Tesseract
          const result = await Tesseract.recognize(
            finalUrl,
            selectedLanguage,
            { 
              logger: m => {
                 if (m.status === 'recognizing text') {
                     setScanProgress({ status: `Scanning page ${pageNum}/${numPages}`, progress: Math.round(m.progress * 100) });
                 }
              }
            }
          );
          
          cumulativeText += (result.data.text + '\n\n');
          setTextRaw(cumulativeText);
        }
      } else {
        // Image processing
        const finalUrl = enhanceImage ? await getProcessedCanvasUrl(preview) : preview;
        
        const result = await Tesseract.recognize(
          finalUrl,
          selectedLanguage,
          { 
            logger: m => {
               if (m.status === 'recognizing text') {
                   setScanProgress({ status: m.status, progress: Math.round(m.progress * 100) });
               } else {
                   setScanProgress({ status: 'Loading OCR Engine...', progress: 0 });
               }
            }
          }
        );
        setTextRaw(result.data.text);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to scan document.");
    } finally {
      setIsScanning(false);
      setScanProgress({ status: '', progress: 0 });
    }
  };

  const downloadText = () => {
    if (!textRaw) return;
    const blob = new Blob([textRaw], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scanned-document.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = () => {
    if (!textRaw) return;
    const doc = new jsPDF();
    const splitText = doc.splitTextToSize(textRaw, 180);
    // Rough pagination handling
    let pageHeight = doc.internal.pageSize.height;
    let y = 20;
    
    for (let i = 0; i < splitText.length; i++) {
        if (y > pageHeight - 20) {
            doc.addPage();
            y = 20;
        }
        doc.text(splitText[i], 15, y);
        y += 7; // line height
    }
    
    doc.save('scanned-document.pdf');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(textRaw);
    alert("Text copied to clipboard!");
  };

  const resetTool = () => {
    setImage(null);
    setPreview('');
    setTextRaw('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="OCR Document Scanner"
        slug="free-ocr-document-scanner-online-ai"
        title="Free OCR Document Scanner Online AI — Extract Text Securely"
        description="Extract text from images and PDF instantly with local AI. 100% free, batch support, and entirely offline for total privacy. No data leaves your device."
        keywords="free ocr document scanner online, extract text from image ai, image to text converter free, secure pdf ocr online, local document scanner"
        category="OCR Tools"
        faqs={[
          { q: 'Is my document text handled securely?', a: 'Yes. Our OCR engine runs entirely in your browser using Tesseract.js. No images or extracted text are ever uploaded to a server.' },
          { q: 'What file formats are supported for text extraction?', a: 'You can upload JPG, PNG, WebP images, or multi-page PDF documents for instant scanning.' },
        ]}
      />

      <ToolHeader 
        title="Free OCR Document Scanner Online AI"
        description="Extract text from any Image or PDF instantly using professional local AI technology. 100% free, private, and secure text extraction."
        category="generator"
        features={[
          { icon: <ScanLine size={18} />, title: "Instant OCR", desc: "Extract text from Images & PDFs" },
          { icon: <FileText size={18} />, title: "Multiple Formats", desc: "Export as TXT or PDF" },
          { icon: <ShieldCheck size={18} />, title: "100% Private", desc: "No data leaves your device" }
        ]}
      />

      <div className="tool-workspace glass-effect">
        <div className="tool-internal-header" style={{ marginBottom: '20px' }}>
            {/* Options bar, visible even before upload but more useful after */}
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', background: 'var(--bg-800)', padding: '15px', borderRadius: '12px', border: '1px solid var(--stroke)' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Languages size={18} color="var(--accent-primary)" />
                  <label style={{ fontSize: '0.9rem', fontWeight: '500' }}>Document Language:</label>
                  <select 
                     className="app-select"
                     value={selectedLanguage}
                     onChange={(e) => setSelectedLanguage(e.target.value)}
                     disabled={isScanning}
                     style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }}
                  >
                     <option value="eng">English</option>
                     <option value="spa">Spanish</option>
                     <option value="fra">French</option>
                     <option value="deu">German</option>
                     <option value="ita">Italian</option>
                     <option value="por">Portuguese</option>
                     <option value="rus">Russian</option>
                  </select>
               </div>
               
               <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <SlidersHorizontal size={18} color="var(--accent-primary)" />
                  <label style={{ fontSize: '0.9rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                     <input 
                        type="checkbox" 
                        checked={enhanceImage} 
                        onChange={(e) => setEnhanceImage(e.target.checked)}
                        disabled={isScanning}
                        style={{ accentColor: 'var(--accent-primary)', width: '16px', height: '16px' }}
                     />
                     Enhance Image (Contrast Boost)
                  </label>
               </div>
            </div>
        </div>

          {!image ? (
            <div 
              className={`upload-area ${dragActive ? 'active' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{ marginTop: '20px' }}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="file-input"
                accept="image/*,application/pdf"
                onChange={handleChange}
              />
              <ScanLine className="upload-icon" size={48} />
              <h3>Drop document image or PDF here</h3>
              <p>Supports Image (JPG, PNG) and PDF files</p>
            </div>
          ) : (
            <div className="workspace-split" style={{ display: 'flex', gap: '40px', marginTop: '30px', flexWrap: 'wrap' }}>
               
               {/* Left: Image Preview & Scan Controls */}
               <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <img src={preview} alt="Document preview" style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '12px', border: '1px solid var(--stroke)', background: 'white' }} />
                  
                  {!textRaw && !isScanning ? (
                     <button className="btn-primary" onClick={scanDocument} style={{ width: '100%' }}>
                        <ScanLine size={18} /> Extract Text (OCR)
                     </button>
                  ) : isScanning ? (
                     <div style={{ background: 'var(--bg-800)', padding: '20px', borderRadius: '12px', textAlign: 'center', border: '1px solid var(--stroke)' }}>
                        <div style={{ marginBottom: '10px', fontWeight: '500', color: 'var(--accent-primary)' }}>{scanProgress.status}</div>
                        <div style={{ width: '100%', height: '8px', background: 'var(--stroke)', borderRadius: '4px', overflow: 'hidden' }}>
                           <div style={{ width: `${scanProgress.progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.2s' }} />
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '10px' }}>This may take a few seconds...</div>
                     </div>
                  ) : (
                     <button className="btn-secondary" onClick={resetTool} style={{ width: '100%' }}>
                        <RefreshCw size={18} /> Scan Another Document
                     </button>
                  )}
               </div>

               {/* Right: Text Extraction Area */}
               <div style={{ flex: '2 1 400px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                     <h3 style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-primary)' }}>Extracted Text</h3>
                     {textRaw && (
                        <div style={{ display: 'flex', gap: '10px' }}>
                           <button onClick={copyToClipboard} style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '500' }}>
                              <Copy size={16} /> Copy
                           </button>
                        </div>
                     )}
                  </div>
                  
                  <textarea 
                     value={textRaw} 
                     onChange={(e) => setTextRaw(e.target.value)}
                     placeholder="Extracted text will appear here..."
                     style={{ 
                        flex: 1, 
                        minHeight: '300px', 
                        padding: '20px', 
                        borderRadius: '12px', 
                        border: '1px solid var(--stroke)',
                        fontSize: '0.95rem',
                        lineHeight: '1.6',
                        resize: 'vertical',
                        fontFamily: 'Inter, sans-serif'
                     }}
                     disabled={isScanning}
                  />

                  {textRaw && (
                     <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                        <button className="btn-secondary" onClick={downloadText} style={{ flex: 1 }}>
                           <FileText size={18} /> Save as .TXT
                        </button>
                        <button className="btn-primary" onClick={downloadPdf} style={{ flex: 1 }}>
                           <Download size={18} /> Export as PDF
                        </button>
                     </div>
                  )}
               </div>
            </div>
          )}
        </div>

        <HowToUse steps={[
          { icon: <ScanLine size={24} />, title: 'Upload an Image or PDF', desc: 'Drop or select any image or PDF that contains printed or handwritten text — like a photo of a document, receipt, book page, or screenshot.' },
          { icon: <Zap size={24} />, title: 'Adjust Options & Extract', desc: 'Select the correct document language and enable contrast enhancement for better results. Press the "Extract Text" button to process using AI directly in your browser.' },
          { icon: <FileText size={24} />, title: 'Edit, Copy or Download', desc: 'Once the text appears, you can edit it directly, copy it to your clipboard, or export it securely as a .TXT file or PDF document.' }
        ]} />

        <SeoContent 
          title="Secure Local Text Extraction with In-Browser AI"
          content="Extracting text from sensitive documents shouldn't require compromising your data privacy. BulkWizards’s OCR document scanner utilizes an advanced, purely client-side AI engine that reads and extracts English, Spanish, French, and other language texts immediately. No confidential paperwork is ever uploaded to a remote server—everything operates safely within your own browser."
          sections={[
            {
              title: "Batch Processing",
              content: "Instead of manually typing out printed documents, upload your images or multi-page PDFs and let our OCR technology do the work in seconds. Whether it’s an invoice, a scanned book page, or a photographed contract, you can capture the information directly into an editable text format and save it as a TXT or PDF file instantly."
            },
            {
              title: "Offline Privacy",
              content: "Modern data security demands complete control over your files. By operating 100% offline, our text extraction tool completely eliminates the risk of data interception or accidental cloud storage. Extract, edit, and retain your text confidently, knowing the process remains completely free and completely yours."
            }
          ]}
        />

      </div>
    );
  };

export default DocumentScanner;
