import React, { useState, useCallback, useRef } from 'react';
import { Upload, X, Shield, Zap, Info, Download, CheckCircle2, AlertCircle, Play, Sliders, Image as ImageIcon, XCircle } from 'lucide-react';
import { useBackgroundRemoval } from '../context/BackgroundRemovalContext';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';
import './BulkBackgroundRemoval.css';

const BulkBackgroundRemoval = () => {
  const {
    startJob,
    status,
    files,
    previews,
    progress,
    results,
    processedBlobs,
    currentFile,
    currentFileIndex,
    processBatch,
    resetJob
  } = useBackgroundRemoval();

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFiles = useCallback((selectedFiles) => {
    const imageFiles = Array.from(selectedFiles).filter(f =>
      f.type.startsWith('image/') || f.name.match(/\.(jpg|jpeg|png|webp|heic|tiff)$/i)
    );
    if (imageFiles.length > 0) {
      startJob(imageFiles);
    }
  }, [startJob]);

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDownload = async () => {
    if (!processedBlobs || processedBlobs.length === 0) return;

    const zip = new JSZip();
    const folder = zip.folder('bulkwizards_results');

    for (const item of processedBlobs) {
      if (item.blob) {
        folder.file(item.name, item.blob);
      }
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const url = window.URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bulkwizards_results_${new Date().getTime()}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const renderUploadState = () => (
    <>
      <div className="tool-workspace">
        <div
          className={`upload-area ${isDragging ? 'active' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="upload-icon-pulse">
            <Upload size={48} className="upload-icon" />
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => handleFiles(e.target.files)}
            multiple
            accept="image/*"
            style={{ display: 'none' }}
          />
          <h3>Drop images here</h3>
          <p>Supports JPG, PNG, WebP, HEIC. Max 25 MB per file.</p>
          <button className="btn-primary" style={{ marginTop: '1rem' }}>
            Select Files
          </button>
        </div>

        <div className="feature-info-grid">
          <div className="info-card">
            <Zap size={20} className="info-icon zap" />
            <h4>AI Powered</h4>
            <p>Real AI model runs fully in your browser — no uploads to servers.</p>
          </div>
          <div className="info-card">
            <Shield size={20} className="info-icon shield" />
            <h4>100% Private</h4>
            <p>Files never leave your device. Processing is completely local.</p>
          </div>
          <div className="info-card">
            <Info size={20} className="info-icon info" />
            <h4>Batch Processing</h4>
            <p>Process multiple images in one go and download all as a ZIP.</p>
          </div>
        </div>
      </div>
    </>
  );

  const renderPreviewState = () => (
    <div className="tool-workspace preview-workspace">
      <div className="preview-header">
        <div className="preview-info">
          <h2>Preview & Settings</h2>
          <p>{files.length} image{files.length !== 1 ? 's' : ''} ready. Showing first {Math.min(previews.length, 5)}.</p>
        </div>
        <div className="preview-actions">
          <button className="btn-secondary" onClick={resetJob}>Cancel</button>
          <button className="btn-primary" onClick={processBatch}>
            <Play size={18} /> Start Processing
          </button>
        </div>
      </div>

      <div className="preview-grid">
        {previews.map((preview, idx) => (
          <div key={idx} className="preview-card-item">
            <div className="image-comparison">
              <img src={preview.original} alt="Original" className="preview-thumb" />
              <div className="preview-badge">Preview {idx + 1}</div>
            </div>
            <span className="file-name-short">{preview.name}</span>
          </div>
        ))}
      </div>

      <div className="batch-settings-panel">
        <h3><Sliders size={20} /> Batch Global Settings</h3>
        <div className="settings-grid">
          <div className="setting-item">
            <label>Output Format</label>
            <div className="select-wrapper">
              <select className="input-field">
                <option>Transparent PNG</option>
              </select>
            </div>
          </div>
          <div className="setting-item">
            <label>Processing Note</label>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              The AI model will download (~50 MB) on first use and cache in your browser.
              Subsequent runs are instant.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderProcessingState = () => (
    <div className="tool-workspace processing-workspace">
      <div className="processing-hero">
        <div className="spinner-large"></div>
        <h2>Processing Batch...</h2>

        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '15px' }}>
          AI Bulk Background Remover Free Online
        </h1>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '800px', margin: '0 auto' }}>
          Process 100+ images at once with our elite AI engine. Remove backgrounds instantly while keeping your data 100% private.
        </p>

        {/* File counter */}
        <p style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent-primary)', margin: '4px 0' }}>
          File {currentFileIndex} of {files.length}
        </p>
        {currentFile && (
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 16px' }}>
            {currentFile}
          </p>
        )}

        <div className="progress-section">
          <div className="progress-container-large">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="progress-text">{progress}%</span>
        </div>

        <div className="node-status">
          <div className="status-dot pulsing"></div>
          <span>In-browser AI model active</span>
        </div>

        {currentFileIndex <= 1 && progress === 0 && (
          <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            ⚠️ Loading AI model on first use (~50 MB). This is cached after first run.
          </p>
        )}
      </div>
    </div>
  );

  const renderCompletedState = () => {
    const succeeded = results?.summary?.succeeded ?? 0;
    const failed = results?.summary?.failed ?? 0;
    const total = results?.summary?.processed ?? 0;

    return (
      <div className="tool-workspace completed-workspace">
        <div className="completed-hero">
          <div className="icon-success">
            <CheckCircle2 size={64} />
          </div>
          <h2>Batch Complete!</h2>
          <p>Successfully processed <strong>{succeeded}</strong> of <strong>{total}</strong> images.{failed > 0 ? ` ${failed} failed.` : ''}</p>

          <div className="completed-actions">
            <button className="btn-primary btn-lg" onClick={handleDownload} disabled={succeeded === 0}>
              <Download size={20} /> Download Results (.zip)
            </button>
            <button className="btn-ghost" onClick={resetJob}>Start New Batch</button>
          </div>
        </div>

        <div className="results-summary-table">
          <div className="table-row header">
            <span>File Name</span>
            <span>Status</span>
            <span>Output</span>
          </div>
          {processedBlobs.map((item, idx) => (
            <div key={idx} className="table-row">
              <span className="file-name">{item.name}</span>
              {item.blob ? (
                <>
                  <span className="status-success"><CheckCircle2 size={14} /> Success</span>
                  <span>
                    <a
                      href={URL.createObjectURL(item.blob)}
                      download={item.name}
                      style={{ color: 'var(--accent-primary)', fontSize: '0.85rem' }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      Download
                    </a>
                  </span>
                </>
              ) : (
                <>
                  <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <XCircle size={14} /> Failed
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.error}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="tool-page bulk-bg-removal">
      <ToolSEO
        toolName="Background Removal"
        slug="bulk-background-remover-ai-free"
        title="Free Bulk Background Remover AI Online — Instant BG Removal"
        description="Remove backgrounds from multiple images at once for free. AI-powered bulk background removal entirely in your browser. 100% private, no server uploads."
        keywords="remove background from image free, ai background remover online, bulk bg removal free, transparent background maker, instant bg remover"
        category="AI Tools"
        faqs={[
          { q: 'Is background removal truly offline?', a: 'Yes. Our AI models download to your browser once and then run locally. Your images never leave your computer.' },
          { q: 'How many images can I process at once?', a: 'You can upload dozens of images. Processing speed depends on your device, as it runs locally using your CPU/GPU.' },
        ]}
      />
      <div className="tool-header-section th-image">
        <div className="th-mesh-blob blob-1"></div>
        <div className="th-mesh-blob blob-2"></div>
        <div className="tool-header-content">
          <div className="tool-badge-free">AI POWERED • 100% LOCAL</div>
          <h1>Bulk Background Removal</h1>
          <p className="tool-lead-text">
            Remove backgrounds from images instantly using real AI — all in your browser.
            No uploads, no API keys, completely private.
          </p>
        </div>
      </div>

      {status === 'idle' && renderUploadState()}
      {status === 'previewing' && renderPreviewState()}
      {status === 'processing' && renderProcessingState()}
      {status === 'completed' && renderCompletedState()}

      <div className="legal-notice-bar">
        <AlertCircle size={16} />
        <span>All processing happens locally in your browser. Your files never leave your device.</span>
      </div>

      <HowToUse steps={[
        { icon: <Upload size={24} />, title: 'Upload Images', desc: 'Select or drag and drop multiple images. We support JPG, PNG, WebP, and HEIC formats.' },
        { icon: <Zap size={24} />, title: 'Automated Removal', desc: 'Click "Start Processing" to let our on-device AI model automatically identify and remove backgrounds from your photos.' },
        { icon: <Download size={24} />, title: 'Batch Export', desc: 'Preview your transparent images instantly and download the entire batch as a single ZIP archive.' }
      ]} />

      <SeoContent 
        title="Bulk Background Removal Powered by On-Device AI"
        content="Effortlessly remove backgrounds from multiple images at once without ever uploading your data to a server. Our advanced AI model runs directly in your browser, ensuring maximum privacy and lightning-fast processing for all your photo editing needs."
        sections={[
          {
            title: "Complete Privacy with Local Processing",
            content: "Unlike cloud-based tools, BulkWizards processes your images entirely on your local machine. Your sensitive photos never leave your device, making it the safest solution for professional and personal use cases alike."
          },
          {
            title: "Unmatched Batch Efficiency",
            content: "Stop wasting time editing photos one by one. Our bulk tool allows you to queue hundreds of images for background removal. Once the AI is finished, you can export all your transparent PNGs in a single organized ZIP archive."
          }
        ]}
      />
    </div>
  );
};

export default BulkBackgroundRemoval;
