import { useState, useRef } from 'react';
import { UploadCloud, Download, Loader2, FileImage, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 100;

const PdfToJpg = () => {
  const [files, setFiles] = useState([]);
  const [extractedJpgs, setExtractedJpgs] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, uploading, converting, ready
  const [progressText, setProgressText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const processFiles = (selectedFiles) => {
    let validFiles = Array.from(selectedFiles).filter(file => file.type === 'application/pdf');

    if (validFiles.length === 0) {
      alert("Please upload valid PDF files.");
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
        setProgressText(`Uploading... ${p}%`);
        if (p >= 100) {
          clearInterval(interval);
          setFiles(prev => [...prev, ...validFiles.map(f => ({ file: f, url: URL.createObjectURL(f) }))]);
          setExtractedJpgs([]);
          setStatus('idle');
          setProgressText('');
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

  const extractJPGs = async () => {
    if (files.length === 0) return;
    setStatus('converting');
    
    const results = [];
    
    for (let i = 0; i < files.length; i++) {
        const fileObj = files[i];
        
        try {
          setProgressText(`Converting File ${i+1}/${files.length}...`);
            
          const arrayBuffer = await fileObj.file.arrayBuffer();
          const typedarray = new Uint8Array(arrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          const numPages = pdf.numPages;

          for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            setProgressText(`Converting... (${pageNum}/${numPages}) for File ${i+1}`);
              
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 2.0 }); // High res
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            // Fill white background just in case
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({ canvasContext: context, viewport: viewport }).promise;
            
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
            const baseFileName = fileObj.file.name.replace(/\.[^/.]+$/, "");
            
            results.push({
                name: files.length > 1 ? `${baseFileName}_page_${pageNum}.jpg` : `page_${pageNum}.jpg`,
                blob: blob,
                url: URL.createObjectURL(blob),
                fromFile: baseFileName
            });
          }

        } catch (err) {
          console.error("PDF Extraction Error:", err);
        }
    }
    
    setExtractedJpgs(results);
    setStatus('ready');
  };

  const downloadAll = async () => {
      if (extractedJpgs.length === 1) {
          const a = document.createElement('a');
          a.href = extractedJpgs[0].url;
          a.download = extractedJpgs[0].name;
          a.click();
      } else if (extractedJpgs.length > 1) {
          const zip = new JSZip();
          extractedJpgs.forEach(cf => {
              zip.file(cf.name, cf.blob);
          });
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(content);
          a.download = "BulkWizards_Extracted_JPGs.zip";
          a.click();
      }
  };

  const resetAll = () => {
      files.forEach(f => URL.revokeObjectURL(f.url));
      extractedJpgs.forEach(f => URL.revokeObjectURL(f.url));
      setFiles([]);
      setExtractedJpgs([]);
      setStatus('idle');
      setProgressText('');
  };


  return (
    <>
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="PDF to JPG Converter"
        slug="convert-pdf-to-jpg-images-online-free"
        title="Convert PDF to JPG Images Online Free — High Quality Extract"
        description="Extract high-resolution JPG images from any PDF document for free. Batch convert multiple PDFs, 100% private and secure browser-based tool. No data leaves your device."
        keywords="convert pdf to jpg online free, extract images from pdf, pdf to image converter, high quality pdf to jpg, batch pdf to jpg converter"
        category="PDF Tools"
        faqs={[
          { q: 'How many pages will be extracted?', a: 'All pages. Each page of your PDF becomes a separate numbered JPG file. If you converted multiple PDFs, all pages from all files are packaged in a single ZIP.' },
          { q: 'What quality are the extracted images?', a: 'Pages are rendered at 2x scale (200% zoom) and exported at 95% JPG quality, giving you clear, high-resolution images suitable for printing or editing.' },
        ]}
      />

      <ToolHeader 
        title="Convert PDF to JPG Images Online Free"
        description="Extract crystal-clear JPG images from your PDF files instantly. 100% free batch processing done entirely in your browser for absolute data privacy."
        category="generator"
        features={[
          { icon: <FileImage size={18} />, title: "High-Res Extraction", desc: "Crystal clear JPG images" },
          { icon: <Download size={18} />, title: "Batch ZIP", desc: "Download all images at once" },
          { icon: <ShieldCheck size={18} />, title: "Zero Uploads", desc: "Total privacy and security" }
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
              <h3>Drag & drop PDF or click to browse</h3>
              <p>accepts .pdf — Max {MAX_FILE_SIZE_MB}MB — Batch up to {MAX_FILES} files</p>
              <input ref={fileInputRef} type="file" multiple className="file-input" accept="application/pdf" onChange={(e) => { if(e.target.files.length) processFiles(e.target.files); }} />
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '15px' }}>
              Files are processed securely entirely in your browser. No files are uploaded to our servers. <a href="#" style={{ color: 'var(--accent-primary)' }}>See Privacy Policy.</a>
            </p>
          </div>
        )}

        {status === 'uploading' && (
           <div className="action-area" style={{ textAlign: 'center', margin: '40px 0' }}>
               <Loader2 className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 20px auto', animation: 'spin 1s linear infinite' }} />
               <h3 style={{ fontSize: '1.2rem' }}>{progressText}</h3>
               <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: 'var(--stroke)', borderRadius: '3px', margin: '15px auto', overflow: 'hidden' }}>
                  <div style={{ width: `100%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.2s' }}></div>
               </div>
           </div>
        )}

        {files.length > 0 && status !== 'uploading' && (
          <div className="action-area">
            
            {status === 'idle' && (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                  <div className="files-list" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '25px' }}>
                     {files.map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--bg-800)', padding: '10px 15px', borderRadius: '8px', border: '1px solid var(--stroke)' }}>
                           <FileImage size={20} color="var(--accent-primary)" />
                           <span style={{ fontSize: '0.9rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.file.name}</span>
                        </div>
                     ))}
                     
                     {files.length < MAX_FILES && (
                        <button onClick={() => fileInputRef.current.click()} style={{ background: 'none', border: '1px dashed var(--stroke)', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                          + Add More
                        </button>
                     )}
                  </div>

                  <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                    <button className="btn-primary" onClick={extractJPGs}>
                      <FileImage /> Extract JPGs
                    </button>
                    <button className="btn-secondary" onClick={resetAll}>Cancel</button>
                  </div>
               </div>
            )}

            {status === 'converting' && (
               <div style={{ textAlign: 'center', margin: '40px 0' }}>
                  <Loader2 className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 15px auto', animation: 'spin 1s linear infinite' }} />
                  <h3>{progressText}</h3>
               </div>
            )}
            
            {status === 'ready' && (
              <div className="results-area" style={{ width: '100%', textAlign: 'center' }}>
                <div className="success-banner" style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', padding: '12px 24px', borderRadius: '8px', color: 'var(--success)', marginBottom: '25px' }}>
                  <p style={{ margin: 0, fontWeight: '600' }}>✅ Ready — Download JPG ({extractedJpgs.length} files)</p>
                </div>

                <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button onClick={downloadAll} className="btn-primary">
                    <Download /> Download ZIP
                  </button>
                  <button className="btn-secondary" onClick={resetAll}>
                    Extract More PDFs
                  </button>
                </div>
              </div>
            )}
            <input ref={fileInputRef} type="file" multiple className="file-input" style={{ display: 'none' }} accept="application/pdf" onChange={(e) => { if(e.target.files.length) processFiles(e.target.files); }} />
          </div>
        )}
      </div>
      <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 100% { transform: rotate(360deg); } }`}} />

      <HowToUse steps={[
        { icon: <UploadCloud size={24} />, title: 'Upload Your PDF File', desc: 'Drag and drop your PDF onto the page, or click to browse. You can upload up to 10 PDFs at once.' },
        { icon: <FileImage size={24} />, title: 'Click Extract JPGs', desc: 'Press the "Extract JPGs" button. Each page of your PDF is converted to a high-resolution JPG image right in your browser.' },
        { icon: <Download size={24} />, title: 'Download as ZIP', desc: 'Once done, click Download ZIP and get all your extracted JPG images neatly packaged in a single file.' }
      ]} />

      <SeoContent 
        title="How to Extract PDF Images Securely Offline"
        content="BulkWizards provides a lightning-fast offline PDF to JPG converter that runs entirely within your browser. There are no server uploads involved, meaning your sensitive PDF documents never leave your device. Simply drag and drop your files into the workspace, and our secure extraction engine will instantly convert each page into a high-resolution JPG image."
        sections={[
          {
            title: "Local Batch Processing",
            content: "Why do it once when you can extract from multiple files in the same click? Our batch processing capability allows you to handle dozens of PDF pages simultaneously. Because the conversion happens locally, there is zero server lag and absolutely no queues. Experience instant document processing using the computing power of your own device."
          },
          {
            title: "High Quality JPGs",
            content: "Our completely free offline tool utilizes advanced rendering algorithms to ensure every extracted JPG image is crystal clear. Whether you're extracting charts, text documents, or high-definition photos from a PDF, the output quality remains pristine. 100% free, forever—with no watermarks and no subscriptions required."
          }
        ]}
      />

    </div>
    </>
  );
};

export default PdfToJpg;
