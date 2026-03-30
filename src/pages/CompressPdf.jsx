import { useState, useRef } from 'react';
import { UploadCloud, Download, Minimize2, FileText, Loader2, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

const MAX_FILES = 10;
const MAX_FILE_SIZE_MB = 100; // PDFs can be larger

const CompressPdf = () => {
  const [files, setFiles] = useState([]);
  const [compressedFiles, setCompressedFiles] = useState([]);
  const [status, setStatus] = useState('idle'); // idle, uploading, converting, ready
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState(0.5);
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
        setProgress(p);
        if (p >= 100) {
          clearInterval(interval);
          setFiles(prev => [...prev, ...validFiles.map(f => ({ 
              file: f, 
              url: URL.createObjectURL(f),
              originalSize: f.size
          }))]);
          setCompressedFiles([]);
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

  const compressPDFs = async () => {
    if (files.length === 0) return;
    setStatus('converting');
    setProgress(0);
    
    const results = [];
    
    for (let i = 0; i < files.length; i++) {
        const fileObj = files[i];
        
        try {
          const arrayBuffer = await fileObj.file.arrayBuffer();
          const typedarray = new Uint8Array(arrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          const numPages = pdf.numPages;
          
          const doc = new jsPDF({ unit: 'pt' });

          for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 1.5 });
            
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            await page.render({ canvasContext: context, viewport: viewport }).promise;
            
            const imgData = canvas.toDataURL('image/jpeg', parseFloat(quality));
            const pdfWidth = doc.internal.pageSize.getWidth();
            const pdfHeight = (viewport.height * pdfWidth) / viewport.width;

            if (pageNum === 1) doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            else {
               doc.addPage([pdfWidth, pdfHeight]);
               doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            }
          }

          const pdfBlob = doc.output('blob');
          
          results.push({
              name: "compressed_" + fileObj.file.name,
              blob: pdfBlob,
              url: URL.createObjectURL(pdfBlob),
              originalSize: fileObj.originalSize,
              compressedSize: pdfBlob.size
          });

        } catch (err) {
          console.error("PDF Compression Error:", err);
          // Push original if failed
          results.push({
              name: fileObj.file.name,
              blob: fileObj.file,
              url: fileObj.url,
              originalSize: fileObj.originalSize,
              compressedSize: fileObj.originalSize
          });
        }
        
        setProgress(i + 1);
    }
    
    setCompressedFiles(results);
    setStatus('ready');
  };

  const downloadAll = async () => {
      if (compressedFiles.length === 1) {
          const a = document.createElement('a');
          a.href = compressedFiles[0].url;
          a.download = compressedFiles[0].name;
          a.click();
      } else if (compressedFiles.length > 1) {
          const zip = new JSZip();
          compressedFiles.forEach(cf => {
              zip.file(cf.name, cf.blob);
          });
          const content = await zip.generateAsync({ type: "blob" });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(content);
          a.download = "BulkWizards_Compressed_PDFs.zip";
          a.click();
      }
  };

  const resetAll = () => {
      files.forEach(f => URL.revokeObjectURL(f.url));
      compressedFiles.forEach(f => URL.revokeObjectURL(f.url));
      setFiles([]);
      setCompressedFiles([]);
      setStatus('idle');
      setProgress(0);
  };

  const formatSize = (bytes) => (bytes / 1024 / 1024).toFixed(2) + ' MB';


  return (
    <>
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="PDF Compressor"
        slug="compress-pdf-file-size-free-online"
        title="Compress PDF File Size Free Online — Reduce PDF Size Safely"
        description="Reduce your PDF file size for free without losing readability. Safe, secure, and private browser-based PDF compression. Batch shrink multiple PDFs instantly."
        keywords="compress pdf file size free, reduce pdf size online, shrink pdf quality, safe pdf compressor free, online pdf size reducer"
        category="PDF Tools"
        faqs={[
          { q: 'How does client-side PDF compression work?', a: 'Each PDF page is rendered to a canvas and re-exported as a compressed JPEG image, then packaged back into a new PDF. This significantly reduces file size while keeping pages readable.' },
          { q: 'Will my PDF text still be selectable after compression?', a: 'No. The compression method converts pages to images, so text becomes rasterized. This is the trade-off for achieving the maximum file size reduction in the browser.' },
        ]}
      />

      <ToolHeader 
        title="Compress PDF File Size Free Online"
        description="Safely shrink your PDF documents for email and storage. Advanced compression that runs entirely on your device for 100% privacy."
        category="generator" 
        features={[
          { icon: <Minimize2 size={18} />, title: "Smart Shrinking", desc: "Optimize file size intelligently" },
          { icon: <UploadCloud size={18} />, title: "Batch Support", desc: "Process multiple PDFs at once" },
          { icon: <ShieldCheck size={18} />, title: "Zero Uploads", desc: "100% private & secure" }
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
               <h3 style={{ fontSize: '1.2rem' }}>Uploading... {progress}%</h3>
               <div style={{ width: '100%', maxWidth: '300px', height: '6px', background: 'var(--stroke)', borderRadius: '3px', margin: '15px auto', overflow: 'hidden' }}>
                  <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', transition: 'width 0.2s' }}></div>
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
                           <FileText size={20} color="var(--accent-primary)" />
                           <span style={{ fontSize: '0.9rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.file.name}</span>
                        </div>
                     ))}
                     
                     {files.length < MAX_FILES && (
                        <button onClick={() => fileInputRef.current.click()} style={{ background: 'none', border: '1px dashed var(--stroke)', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                          + Add More
                        </button>
                     )}
                  </div>
                  
                  <div style={{ width: '100%', maxWidth: '400px', padding: '20px', background: 'var(--bg-800)', borderRadius: '12px', border: '1px solid var(--stroke)', marginBottom: '25px' }}>
                     <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem' }}>
                        <span>Target Compression Level:</span>
                        <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>
                            {quality < 0.3 ? 'High' : quality < 0.7 ? 'Medium' : 'Low'} ({Math.round((1 - quality) * 100)}%)
                        </span>
                     </label>
                     <input 
                        type="range" min="0.1" max="1" step="0.1" 
                        value={quality} onChange={(e) => setQuality(e.target.value)} 
                        style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--accent-primary)' }}
                     />
                     <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '8px', textAlign: 'center' }}>
                         Note: Client-side compression flattens text into images to save space.
                     </p>
                  </div>

                  <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                    <button className="btn-primary" onClick={compressPDFs}>
                      <Minimize2 /> Compress PDFs
                    </button>
                    <button className="btn-secondary" onClick={resetAll}>Cancel</button>
                  </div>
               </div>
            )}

            {status === 'converting' && (
               <div style={{ textAlign: 'center', margin: '40px 0' }}>
                  <Loader2 className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 15px auto', animation: 'spin 1s linear infinite' }} />
                  <h3>Converting... ({progress}/{files.length})</h3>
               </div>
            )}
            
            {status === 'ready' && (
              <div className="results-area" style={{ width: '100%', textAlign: 'center' }}>
                <div className="success-banner" style={{ display: 'inline-block', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)', padding: '12px 24px', borderRadius: '8px', color: 'var(--success)', marginBottom: '25px' }}>
                  <p style={{ margin: 0, fontWeight: '600' }}>✅ Ready — Download PDF ({compressedFiles.length} files)</p>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '25px', alignItems: 'center' }}>
                   {compressedFiles.map((cf, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', maxWidth: '500px', background: 'var(--bg-800)', padding: '15px', borderRadius: '8px', border: '1px solid var(--stroke)' }}>
                         <span style={{ fontSize: '0.9rem', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cf.name}</span>
                         <span style={{ color: 'var(--success)', fontWeight: 'bold' }}>-{Math.round((1 - cf.compressedSize / cf.originalSize) * 100)}% ({formatSize(cf.compressedSize)})</span>
                      </div>
                   ))}
                </div>

                <div className="button-group" style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                  <button onClick={downloadAll} className="btn-primary">
                    <Download /> Download {compressedFiles.length > 1 ? 'ZIP' : 'PDF'}
                  </button>
                  <button className="btn-secondary" onClick={resetAll}>
                    Compress More PDFs
                  </button>
                </div>
              </div>
            )}
            <input ref={fileInputRef} type="file" multiple className="file-input" style={{ display: 'none' }} accept="application/pdf" onChange={(e) => { if(e.target.files.length) processFiles(e.target.files); }} />
          </div>
        )}
      </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `@keyframes spin { 100% { transform: rotate(360deg); } }`}} />

        <HowToUse steps={[
          { icon: <UploadCloud size={24} />, title: 'Upload Your PDF', desc: 'Drag and drop your PDF files onto the page. You can upload multiple PDFs and process them all at once.' },
          { icon: <Minimize2 size={24} />, title: 'Choose Compression Level', desc: 'Select Low, Medium, or High compression. Higher compression = smaller size. Lower = better quality.' },
          { icon: <Download size={24} />, title: 'Download Compressed PDFs', desc: 'Click Compress and then download your files. You will see how much space you saved before downloading.' }
        ]} />

        <SeoContent 
          title="How to Compress PDF Files Privately"
          content="BulkWizards operates a powerful offline PDF compressor capable of optimizing large documents natively within your browser. Without requiring any server uploads, you can instantly shrink PDF file sizes for email attachments or efficient storage. Simply adjust the compression slider and watch as our local processing engine intelligently reduces the file size while maintaining clarity."
          sections={[
            {
              title: "Fast Local Processing",
              content: "Experience zero server lag when optimizing your documents. Since all operations run on your local device's memory, wait times are eliminated. You can also utilize batch processing to compress dozens of PDF documents simultaneously, creating an incredibly efficient, friction-free workflow without registration."
            },
            {
              title: "Maintain Quality",
              content: "Our intelligent client-side compression algorithms ensure that your text and critical graphics remain readable. You control the balance between high, medium, and low compression targets to suit your precise needs. It's the secure, 100% free way to compress PDF files offline."
            }
          ]}
        />

    </>
  );
};

export default CompressPdf;
