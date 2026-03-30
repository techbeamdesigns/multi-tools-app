import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Upload, 
  Trash2, 
  Download, 
  ShieldCheck, 
  Sparkles, 
  Grid, 
  Square, 
  Droplet,
  Settings,
  Image as ImageIcon,
  Zap,
  Check,
  RefreshCw,
  Share2,
  FileArchive
} from 'lucide-react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';
import { Pencil } from 'lucide-react';
// Lazy loaded heavy dependencies
let tf = null;
let faceDetection = null;
import './FaceBlurTool.css';

const FaceBlurTool = () => {
  const [files, setFiles] = useState([]);
  const [processingIndex, setProcessingIndex] = useState(-1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detector, setDetector] = useState(null);
  
  // Settings
  const [effectType, setEffectType] = useState('blur'); // blur, pixelate, bar, mask
  const [strength, setStrength] = useState(50);
  const [maskColor, setMaskColor] = useState('#000000');
  const [autoDetect, setAutoDetect] = useState(true);
  const [selectedFileId, setSelectedFileId] = useState(null);
  const [selectionMode, setSelectionMode] = useState('rect'); // rect, free
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentBox, setCurrentBox] = useState(null);
  const [currentPath, setCurrentPath] = useState([]);

  const canvasRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const dropzoneRef = useRef(null);
  const containerRef = useRef(null);

  // Initialize Face Detector
  useEffect(() => {
    const initializeDetector = async () => {
      if (detector) return detector;
      
      try {
        if (!tf || !faceDetection) {
          setIsProcessing(true);
          const [tfModule, fdModule] = await Promise.all([
            import('@tensorflow/tfjs'),
            import('@tensorflow-models/face-detection')
          ]);
          tf = tfModule;
          faceDetection = fdModule;
          await tf.ready();
        }

        const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
        const detectorConfig = {
          runtime: 'tfjs',
          maxFaces: 10,
          modelType: 'full',
        };
        const newDetector = await faceDetection.createDetector(model, detectorConfig);
        setDetector(newDetector);
        setIsProcessing(false);
        return newDetector;
      } catch (err) {
        console.error("Failed to initialize face detector:", err);
        setIsProcessing(false);
        // Fallback
        try {
          if (faceDetection) {
            const model = faceDetection.SupportedModels.BlazeFace;
            const newDetector = await faceDetection.createDetector(model, { runtime: 'tfjs' });
            setDetector(newDetector);
            return newDetector;
          }
        } catch (e) {
          console.error("Secondary fallback failed:", e);
        }
        return null;
      }
    };

    if (autoDetect && files.length > 0) {
      initializeDetector();
    }
  }, [autoDetect, files.length, detector]);

  const handleFiles = (newFiles) => {
    const validFiles = Array.from(newFiles).filter(file => 
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    );
    
    const fileObjects = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      preview: URL.createObjectURL(file),
      processed: null,
      faces: [],
      manualAreas: [],
      status: 'queued'
    }));

    setFiles(prev => {
      const updated = [...prev, ...fileObjects];
      if (updated.length > 0 && !selectedFileId) {
        setSelectedFileId(updated[0].id);
      }
      return updated;
    });
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (id) => {
    setFiles(prev => {
      const filtered = prev.filter(f => f.id !== id);
      const removed = prev.find(f => f.id === id);
      if (removed) URL.revokeObjectURL(removed.preview);
      return filtered;
    });
  };

  const processImage = async (fileObj, index) => {
    if (!detector && autoDetect) return;
    
    setIsProcessing(true);
    setProcessingIndex(index);

    const img = new Image();
    img.src = fileObj.preview;
    await img.decode();

    const canvas = document.createElement('canvas'); // Use offscreen canvas for final export
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);

    let faces = [];
    if (autoDetect && detector) {
      faces = await detector.estimateFaces(img);
    }
    
    // Apply privacy effects to auto-detected faces
    faces.forEach(face => {
      const { xMin, yMin, width: w, height: h } = face.box;
      // Handle potential normalized vs pixel coordinates
      const actualX = xMin <= 1.1 && w <= 1.1 ? xMin * img.width : xMin;
      const actualY = yMin <= 1.1 && h <= 1.1 ? yMin * img.height : yMin;
      const actualW = w <= 1.1 ? w * img.width : w;
      const actualH = h <= 1.1 ? h * img.height : h;
      applyEffect(ctx, actualX, actualY, actualW, actualH, null, img);
    });

    // Apply privacy effects to manual areas
    (fileObj.manualAreas || []).forEach(area => {
      if (area.type === 'path') {
        applyEffect(ctx, 0, 0, 0, 0, area, img);
      } else {
        applyEffect(ctx, area.x, area.y, area.width, area.height, null, img);
      }
    });

    const processedData = canvas.toDataURL('image/jpeg', 0.9);
    
    setFiles(prev => {
      const newFiles = [...prev];
      newFiles[index] = { 
        ...newFiles[index], 
        processed: processedData, 
        status: 'done',
        faces: faces
      };
      return newFiles;
    });

    setIsProcessing(false);
    setProcessingIndex(-1);
    
    // If it was the selected image, redraw on main canvas
    if (fileObj.id === selectedFileId) {
      renderPreview();
    }
  };

  const autoScanImage = useCallback(async (fileId) => {
    if (!detector) return;
    
    setIsProcessing(true);
    try {
      setFiles(prev => {
        const fileObj = prev.find(f => f.id === fileId);
        if (!fileObj || fileObj.scanned) return prev;
        return prev; // Just to make sure we don't return early if already scanned, though handled below
      });

      const fileObj = files.find(f => f.id === fileId);
      if (!fileObj) return;

      const img = new Image();
      img.src = fileObj.preview;
      await img.decode();

      const faces = await detector.estimateFaces(img);
      
      setFiles(prev => prev.map(f => f.id === fileId ? {
        ...f,
        faces: faces,
        scanned: true,
        status: faces.length > 0 ? 'queued' : f.status
      } : f));
    } catch (err) {
      console.error("Auto-scan failed:", err);
    } finally {
      setIsProcessing(false);
    }
  }, [detector]); // Remove files from dependency

  useEffect(() => {
    if (autoDetect && selectedFileId && detector) {
      const fileObj = files.find(f => f.id === selectedFileId);
      if (fileObj && !fileObj.scanned) {
        autoScanImage(selectedFileId);
      }
    }
  }, [selectedFileId, autoDetect, detector, autoScanImage, files]);

  const getCanvasMousePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const startManualSelection = (e) => {
    if (!selectedFileId || isProcessing) return;
    const pos = getCanvasMousePos(e);
    setIsDrawing(true);
    setStartPos(pos);
    if (selectionMode === 'rect') {
      setCurrentBox({ x: pos.x, y: pos.y, width: 0, height: 0 });
    } else {
      setCurrentPath([pos]);
    }
  };

  const drawManualSelection = (e) => {
    if (!isDrawing) return;
    const pos = getCanvasMousePos(e);
    if (selectionMode === 'rect') {
      const box = {
        x: Math.min(startPos.x, pos.x),
        y: Math.min(startPos.y, pos.y),
        width: Math.abs(pos.x - startPos.x),
        height: Math.abs(pos.y - startPos.y)
      };
      setCurrentBox(box);
    } else {
      setCurrentPath(prev => [...prev, pos]);
    }
  };

  const finishManualSelection = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    if (selectionMode === 'rect') {
      if (currentBox && currentBox.width > 5 && currentBox.height > 5) {
        setFiles(prev => prev.map(f => f.id === selectedFileId ? {
          ...f,
          manualAreas: [...(f.manualAreas || []), { ...currentBox, type: 'rect' }],
          status: 'queued'
        } : f));
      }
    } else {
      if (currentPath.length > 2) {
        setFiles(prev => prev.map(f => f.id === selectedFileId ? {
          ...f,
          manualAreas: [...(f.manualAreas || []), { type: 'path', points: currentPath }],
          status: 'queued'
        } : f));
      }
    }
    
    setCurrentBox(null);
    setCurrentPath([]);
  };

  const renderPreview = useCallback(async () => {
    if (!selectedFileId) return;
    const fileObj = files.find(f => f.id === selectedFileId);
    if (!fileObj) return;

    const img = new Image();
    img.src = fileObj.preview;
    await img.decode();

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    // Draw existing manual overlays
    (fileObj.manualAreas || []).forEach(area => {
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 4;
      ctx.setLineDash([5, 5]);
      
      if (area.type === 'path') {
        ctx.beginPath();
        ctx.moveTo(area.points[0].x, area.points[0].y);
        area.points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.stroke();
        ctx.fillStyle = 'rgba(79, 70, 229, 0.2)';
        ctx.fill();
      } else {
        ctx.strokeRect(area.x, area.y, area.width, area.height);
        ctx.fillStyle = 'rgba(79, 70, 229, 0.2)';
        ctx.fillRect(area.x, area.y, area.width, area.height);
      }
    });

    // Draw current dragging box or path
    if (currentBox) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.strokeRect(currentBox.x, currentBox.y, currentBox.width, currentBox.height);
    } else if (currentPath.length > 0) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(currentPath[0].x, currentPath[0].y);
      currentPath.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
    
    // Update live preview
    updateLivePreview(fileObj);
  }, [selectedFileId, files, currentBox, currentPath, effectType, strength, maskColor]);

  useEffect(() => {
    renderPreview();
  }, [selectedFileId, renderPreview]);

  const clearSelections = () => {
    setFiles(prev => prev.map(f => f.id === selectedFileId ? {
      ...f,
      manualAreas: [],
      faces: [],
      processed: null,
      status: 'queued'
    } : f));
  };

  const updateLivePreview = async (fileObj) => {
    if (!previewCanvasRef.current) return;
    
    const img = new Image();
    img.src = fileObj.preview;
    await img.decode();
    
    const canvas = previewCanvasRef.current;
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    
    // Apply auto faces
    (fileObj.faces || []).forEach(face => {
      const { xMin, yMin, width: w, height: h } = face.box;
      // Handle potential normalized vs pixel coordinates
      const actualX = xMin <= 1.1 && w <= 1.1 ? xMin * img.width : xMin;
      const actualY = yMin <= 1.1 && h <= 1.1 ? yMin * img.height : yMin;
      const actualW = w <= 1.1 ? w * img.width : w;
      const actualH = h <= 1.1 ? h * img.height : h;
      applyEffect(ctx, actualX, actualY, actualW, actualH, null, img);
    });
    
    // Apply manual
    (fileObj.manualAreas || []).forEach(area => {
      if (area.type === 'path') {
        applyEffect(ctx, 0, 0, 0, 0, area, img);
      } else {
        applyEffect(ctx, area.x, area.y, area.width, area.height, null, img);
      }
    });
  };

  const applyEffect = (ctx, x, y, w, h, shape = null, sourceImg = null) => {
    ctx.save();
    
    if (shape && shape.type === 'path') {
      ctx.beginPath();
      ctx.moveTo(shape.points[0].x, shape.points[0].y);
      shape.points.forEach(p => ctx.lineTo(p.x, p.y));
      ctx.closePath();
      ctx.clip();
      
      const minX = Math.min(...shape.points.map(p => p.x));
      const minY = Math.min(...shape.points.map(p => p.y));
      const maxX = Math.max(...shape.points.map(p => p.x));
      const maxY = Math.max(...shape.points.map(p => p.y));
      x = minX;
      y = minY;
      w = maxX - minX;
      h = maxY - minY;
    }

    // Safety bounds check
    if (w <= 0 || h <= 0) {
      ctx.restore();
      return;
    }

    switch(effectType) {
      case 'blur':
        ctx.filter = `blur(${strength / 5}px)`;
        // Using sourceImg is more reliable than ctx.canvas to avoid self-referencing artifacts
        const source = sourceImg || ctx.canvas;
        ctx.drawImage(source, x, y, w, h, x, y, w, h);
        ctx.filter = 'none';
        break;
      case 'pixelate':
        const size = Math.max(5, Math.floor(strength / 2));
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = Math.max(1, w / size);
        tempCanvas.height = Math.max(1, h / size);
        const tempCtx = tempCanvas.getContext('2d');
        tempCtx.imageSmoothingEnabled = false;
        const pSource = sourceImg || ctx.canvas;
        tempCtx.drawImage(pSource, x, y, w, h, 0, 0, tempCanvas.width, tempCanvas.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tempCanvas, 0, 0, tempCanvas.width, tempCanvas.height, x, y, w, h);
        ctx.imageSmoothingEnabled = true;
        break;
      case 'bar':
        const barHeight = h * 0.25;
        const barY = y + (h * 0.25);
        ctx.fillStyle = '#000000';
        ctx.fillRect(x, barY, w, barHeight);
        break;
      case 'mask':
        ctx.fillStyle = maskColor;
        ctx.fillRect(x, y, w, h);
        break;
      default:
        break;
    }
    ctx.restore();
  };

  const downloadSingle = (processedData, name) => {
    const link = document.createElement('a');
    link.href = processedData;
    link.download = `privacy-${name}`;
    link.click();
  };

  const downloadAll = async () => {
    const zip = new JSZip();
    files.forEach((f, i) => {
      if (f.processed) {
        const base64Data = f.processed.split(',')[1];
        zip.file(`blur-${f.file.name}`, base64Data, { base64: true });
      }
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = 'privacy-protected-images.zip';
    link.click();
  };

  const hasProcessed = files.some(f => f.processed);

  return (
    <div className="face-blur-premium">
      <ToolSEO
        toolName="AI Face Blur & Privacy"
        slug="face-blur-privacy-tool-online"
        title="AI Face Blur & Privacy Tool Online — Free Auto-Detector"
        description="Automatically detect and blur faces in photos for free. Protect individual privacy instantly with our AI-powered browser-based tool. 100% secure and private."
        keywords="ai face blur online, auto face detection blur, protect photo privacy free, blur faces in images, ai privacy tool online, photo privacy tool"
        category="Privacy Tools"
        faqs={[
          { q: 'How does the auto-detection work?', a: 'We use MediaPipe AI models directly in your browser to identify faces. It works in real-time and even supports multiple faces in a single shot.' },
          { q: 'Are my photos private?', a: 'Absolutely. All processing happens locally on your device. We never upload your images to any server.' },
        ]}
      />

      <div className="tool-container">
        <ToolHeader 
          title="AI Face Blur & Privacy Tool"
          description="Automatically detect and blur faces in images to protect privacy. Upload photos and hide faces using AI-powered filters."
          icon={<div className="zap-badge"><Droplet size={28} fill="white" /></div>}
        />

        <div className="privacy-badge">
          <ShieldCheck size={18} />
          <span>Local Browser Processing — Images never leave your device</span>
        </div>

        {files.length === 0 ? (
          <div 
            className="upload-dropzone animate-reveal"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
            onClick={() => dropzoneRef.current.click()}
          >
            <input 
              type="file" 
              ref={dropzoneRef}
              onChange={(e) => handleFiles(e.target.files)}
              multiple
              accept="image/*"
              hidden 
            />
            <div className="upload-icon-wrapper">
              <Upload size={32} />
            </div>
            <h3>Drag & Drop images here</h3>
            <p>Support for JPG, PNG, and WEBP. High-resolution supported.</p>
          </div>
        ) : (
          <div className="blur-workspace animate-fade-in">
            <div className="preview-stage-container">
              {/* Main Stage */}
              <div className="preview-stage" ref={containerRef}>
                <div className="stage-label">Original Image / Selection Area</div>
                {isProcessing && (
                  <div className="processing-overlay">
                    <div className="spinner"></div>
                    <p>AI Detecting Faces & Applying Effects...</p>
                  </div>
                )}
                <canvas 
                  ref={canvasRef} 
                  onMouseDown={startManualSelection}
                  onMouseMove={drawManualSelection}
                  onMouseUp={finishManualSelection}
                  onMouseLeave={finishManualSelection}
                  style={{ cursor: isProcessing ? 'wait' : 'crosshair', maxWidth: '100%', height: 'auto' }}
                />
                {!isProcessing && !selectedFileId && (
                  <div className="stage-placeholder">
                    <ImageIcon size={48} opacity={0.2} />
                    <p>Select a thumbnail below to process</p>
                  </div>
                )}
                {selectedFileId && !isProcessing && (
                  <div className="canvas-instruction">
                    <Zap size={14} />
                    {selectionMode === 'rect' ? 'Click and drag to select area' : 'Draw freely on the image to blur'}
                  </div>
                )}
              </div>

              {/* Live Preview Stage */}
              <div className="preview-stage preview-result">
                <div className="stage-label">Live Result Preview</div>
                <canvas 
                  ref={previewCanvasRef}
                  style={{ maxWidth: '100%', height: 'auto' }}
                />
                {!selectedFileId && (
                  <div className="stage-placeholder">
                    <ShieldCheck size={48} opacity={0.2} />
                    <p>Processed preview will appear here</p>
                  </div>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="controls-card">
              <div className="control-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>AI Privacy Assistant</h4>
                  <label className="switch">
                    <input 
                      type="checkbox" 
                      checked={autoDetect}
                      onChange={(e) => setAutoDetect(e.target.checked)}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
                <button 
                  className="mode-tab" 
                  onClick={() => autoScanImage(selectedFileId)}
                  disabled={isProcessing || !detector}
                  style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', border: '1px solid var(--accent-primary)', marginTop: '8px' }}
                >
                  <Sparkles size={16} /> {isProcessing ? 'AI Scanning...' : 'Auto-Scan This Image'}
                </button>
                {files.find(f => f.id === selectedFileId)?.faces?.length > 0 && (
                  <p style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Check size={12} /> {files.find(f => f.id === selectedFileId).faces.length} faces detected by AI
                  </p>
                )}
              </div>

              <div className="control-group">
                <h4>Selection Tool</h4>
                <div className="effect-grid">
                  <button 
                    className={`effect-btn ${selectionMode === 'rect' ? 'active' : ''}`}
                    onClick={() => setSelectionMode('rect')}
                  >
                    <Square size={20} />
                    <span>Rectangle</span>
                  </button>
                  <button 
                    className={`effect-btn ${selectionMode === 'free' ? 'active' : ''}`}
                    onClick={() => setSelectionMode('free')}
                  >
                    <Pencil size={20} />
                    <span>Freehand</span>
                  </button>
                </div>
              </div>

              <div className="control-group">
                <h4>Privacy Effect</h4>
                <div className="effect-grid">
                  <button 
                    className={`effect-btn ${effectType === 'blur' ? 'active' : ''}`}
                    onClick={() => setEffectType('blur')}
                  >
                    <Droplet size={20} />
                    <span>Blur</span>
                  </button>
                  <button 
                    className={`effect-btn ${effectType === 'pixelate' ? 'active' : ''}`}
                    onClick={() => setEffectType('pixelate')}
                  >
                    <Grid size={20} />
                    <span>Pixelate</span>
                  </button>
                  <button 
                    className={`effect-btn ${effectType === 'bar' ? 'active' : ''}`}
                    onClick={() => setEffectType('bar')}
                  >
                    <Square size={20} />
                    <span>Bar</span>
                  </button>
                  <button 
                    className={`effect-btn ${effectType === 'mask' ? 'active' : ''}`}
                    onClick={() => setEffectType('mask')}
                  >
                    <Check size={20} />
                    <span>Mask</span>
                  </button>
                </div>
              </div>

              <div className="control-group">
                <div className="slider-header">
                  <h4>Effect Intensity</h4>
                  <span className="slider-value">{strength}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  value={strength}
                  onChange={(e) => setStrength(e.target.value)}
                />
              </div>

              {effectType === 'mask' && (
                <div className="control-group">
                  <h4>Mask Color</h4>
                  <div className="color-picker-row">
                    {['#000000', '#ffffff', '#4f46e5', '#ef4444', '#10b981'].map(color => (
                      <div 
                        key={color}
                        className={`color-swatch ${maskColor === color ? 'active' : ''}`}
                        style={{ background: color }}
                        onClick={() => setMaskColor(color)}
                      />
                    ))}
                    <input 
                      type="color" 
                      value={maskColor}
                      onChange={(e) => setMaskColor(e.target.value)}
                      style={{ width: '28px', height: '28px', border: 'none', background: 'none' }}
                    />
                  </div>
                </div>
              )}

              <div className="action-btns">
                <button 
                  className="btn-primary-gradient"
                  onClick={() => files.forEach((f, i) => processImage(f, i))}
                  disabled={isProcessing}
                >
                  <Sparkles size={18} />
                  Process All Images
                </button>

                {hasProcessed && (
                  <button 
                    className="btn-primary-gradient" 
                    style={{ background: '#10b981', boxShadow: '0 4px 15px rgba(16, 185, 129, 0.2)' }}
                    onClick={downloadAll}
                  >
                    <FileArchive size={18} />
                    Download All (ZIP)
                  </button>
                )}

                <button 
                  className="mode-tab" 
                  onClick={clearSelections}
                  style={{ marginTop: '10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
                >
                  <Trash2 size={16} /> Clear Selections
                </button>

                <button 
                  className="mode-tab" 
                  onClick={() => {
                    files.forEach(f => URL.revokeObjectURL(f.preview));
                    setFiles([]);
                    setSelectedFileId(null);
                  }}
                  style={{ marginTop: '5px' }}
                >
                  <RefreshCw size={16} /> Reset All
                </button>
              </div>
              
              <div className="share-tool" style={{ textAlign: 'center', marginTop: '20px' }}>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Share this free tool</p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="icon-action-btn"><Share2 size={16} /></button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* File List */}
        {files.length > 0 && (
          <div className="bulk-files-grid animate-reveal">
            {files.map((fileObj, index) => (
              <div 
                key={fileObj.id} 
                className={`file-card ${selectedFileId === fileObj.id ? 'active-file' : ''}`}
                onClick={() => setSelectedFileId(fileObj.id)}
              >
                <img src={fileObj.processed || fileObj.preview} alt="thumb" className="file-thumb" />
                <div className="file-info">
                  <span className="file-name">{fileObj.file.name}</span>
                  <span className="file-status">
                    {fileObj.status === 'done' ? (
                      <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={12} /> Protected
                      </span>
                    ) : (
                      processingIndex === index ? 'Processing...' : 'Queued'
                    )}
                  </span>
                </div>
                <div className="file-actions" style={{ marginTop: '5px', display: 'flex', gap: '8px' }}>
                  <button 
                    className="icon-action-btn"
                    onClick={() => processImage(fileObj, index)}
                    title="Process"
                  >
                    <Zap size={14} />
                  </button>
                  {fileObj.processed && (
                    <button 
                      className="icon-action-btn"
                      onClick={() => downloadSingle(fileObj.processed, fileObj.file.name)}
                    >
                      <Download size={14} />
                    </button>
                  )}
                </div>
                <div className="remove-file" onClick={() => removeFile(fileObj.id)}>
                  <Trash2 size={14} />
                </div>
              </div>
            ))}
            
            <label className="file-card" style={{ borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' }}>
               <Upload size={24} opacity={0.3} />
               <span style={{ fontSize: '0.8rem', marginTop: '8px', opacity: 0.5 }}>Add More</span>
               <input type="file" multiple onChange={(e) => handleFiles(e.target.files)} hidden />
            </label>
          </div>
        )}

        <HowToUse 
          steps={[
            {
              title: "Upload Photos",
              desc: "Drag and drop your images or click to upload. We support JPG, PNG, and WEBP formats.",
              icon: <Upload size={24} />
            },
            {
              title: "AI Detection",
              desc: "Our AI automatically scans for faces. Choose your protection: Blur, Pixelate, Black Bar, or Mask.",
              icon: <Zap size={24} />
            },
            {
              title: "Download Safely",
              desc: "Export individual protected images or download them all at once as a convenient ZIP file.",
              icon: <Download size={24} />
            }
          ]}
        />

        <SeoContent 
          title="Protect Your Privacy with AI Face Blurring"
          content="In an age of digital sharing, protecting personal privacy is more important than ever. Our AI Face Blur tool helps you anonymize people in your photos instantly, without needing expensive software or technical skills."
          sections={[
            {
              title: "100% Client-Side Processing",
              icon: <ShieldCheck size={20} />,
              content: "Your security is our priority. Unlike other online tools, all image processing and face detection happens directly in your browser. Your private photos never leave your device."
            },
            {
              title: "Advanced AI Detection",
              icon: <Sparkles size={20} />,
              content: "We use state-of-the-art machine learning models like MediaPipe to identify faces with high accuracy, even in busy backgrounds or multi-person shots."
            },
            {
              title: "Versatile Protection Options",
              icon: <Settings size={20} />,
              content: "Choose the look that fits your needs. Use Gaussian blur for a subtle look, pixelation for classic censorship, or black bars for a professional editorial style."
            },
            {
              title: "Batch Image Processing",
              icon: <Grid size={20} />,
              content: "Need to protect dozens of photos from an event? Our bulk mode processes multiple images simultaneously, saving you hours of manual editing."
            }
          ]}
        />
      </div>
    </div>
  );
};

export default FaceBlurTool;
