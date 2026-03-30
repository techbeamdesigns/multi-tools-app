import { useState, useRef, useEffect } from 'react';
import ToolSEO from '../components/ToolSEO';
import HowToUse from '../components/HowToUse';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { 
  UploadCloud, 
  Download, 
  Crop as CropIcon, 
  RotateCw, 
  ZoomIn, 
  RefreshCcw, 
  Maximize2, 
  Layout, 
  ShieldCheck, 
  Loader2,
  Trash2,
  Settings2
} from 'lucide-react';
import ToolHeader from '../components/ToolHeader';
import SeoContent from '../components/SeoContent';

const ASPECT_RATIOS = [
  { label: 'Free', value: undefined },
  { label: '1:1', value: 1 / 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '9:16', value: 9 / 16 },
  { label: '2:3', value: 2 / 3 }
];

const ImageCropper = () => {
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState();
  const [aspect, setAspect] = useState(undefined);
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const imgRef = useRef(null);
  const fileInputRef = useRef(null);

  function onSelectFile(e) {
    if (e.target.files && e.target.files.length > 0) {
      setImgSrc('');
      const reader = new FileReader();
      reader.addEventListener('load', () =>
        setImgSrc(reader.result?.toString() || ''),
      );
      reader.readAsDataURL(e.target.files[0]);
    }
  }

  function onImageLoad(e) {
    if (aspect) {
      const { width, height } = e.currentTarget;
      setCrop(centerCrop(
        makeAspectCrop(
          {
            unit: '%',
            width: 90,
          },
          aspect,
          width,
          height,
        ),
        width,
        height,
      ));
    }
  }

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        setImgSrc('');
        const reader = new FileReader();
        reader.addEventListener('load', () =>
            setImgSrc(reader.result?.toString() || ''),
        );
        reader.readAsDataURL(e.dataTransfer.files[0]);
    }
  };

  const getCroppedImg = async (image, crop, rotation = 0, scale = 1) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('No 2d context');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    // devicePixelRatio slightly increases sharpness on retina screens
    // at the expense of slightly slower render times and memory usage.
    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(crop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(crop.height * scaleY * pixelRatio);

    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';

    const centerX = image.naturalWidth / 2;
    const centerY = image.naturalHeight / 2;

    ctx.save();

    // 5) Move the crop origin to the canvas origin (0,0)
    ctx.translate(-crop.x * scaleX, -crop.y * scaleY);
    // 4) Move the origin to the center of the original image
    ctx.translate(centerX, centerY);
    // 3) Rotate around the origin
    ctx.rotate(rotation * Math.PI / 180);
    // 2) Scale the image
    ctx.scale(scale, scale);
    // 1) Move the center of the image to the origin (0,0)
    ctx.translate(-centerX, -centerY);
    
    ctx.drawImage(
      image,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
    );

    ctx.restore();

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/png');
    });
  };

  const handleDownload = async () => {
    if (!imgRef.current || !completedCrop) return;
    setIsProcessing(true);
    try {
      const blob = await getCroppedImg(imgRef.current, completedCrop, rotation, scale);
      if (!blob) return;
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cropped-image-${Date.now()}.png`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      alert('Failed to crop image');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetAll = () => {
    setImgSrc('');
    setCrop(undefined);
    setCompletedCrop(undefined);
    setRotation(0);
    setScale(1);
    setAspect(undefined);
  };

  useEffect(() => {
    if (imgRef.current && aspect) {
        const { width, height } = imgRef.current;
        const newCrop = centerCrop(
            makeAspectCrop(
                {
                    unit: '%',
                    width: 90,
                },
                aspect,
                width,
                height,
            ),
            width,
            height,
        );
        setCrop(newCrop);
        // Delay setting completed crop to ensure size is calculated
        setCompletedCrop(newCrop);
    }
  }, [aspect]);

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Image Cropper"
        slug="precision-image-cropper-online-free"
        title="Precision Image Cropper Online — Free Aspect Ratio Cropper"
        description="Crop your images with pixel-perfect precision for free. Use social media presets, rotate, and zoom. 100% private, browser-based, and easy to use."
        keywords="image cropper online, free photo cropper, aspect ratio cropper, online image crop tool, precision cropper free"
        category="Image Tools"
        faqs={[
          { q: 'What aspect ratios are available?', a: 'Free crop (any shape), 1:1 (square), 4:3, 16:9 (landscape), 9:16 (portrait), and 2:3 portrait.' },
          { q: 'Can I rotate the image before cropping?', a: 'Yes. Use the Rotation slider in the Adjustments panel to rotate from 0 to 360 degrees before downloading.' },
        ]}
      />

      <ToolHeader 
        title="Precision Image Cropper Free Online"
        description="Crop and frame your photos with professional draggable handles. High-precision tool that runs entirely in your browser for maximum privacy."
        category="image"
        features={[
          { icon: <CropIcon size={18} />, title: "Precision Handles", desc: "Drag corners to adjust crop area" },
          { icon: <Layout size={18} />, title: "Aspect Ratios", desc: "Presets for social media & print" },
          { icon: <ShieldCheck size={18} />, title: "No Uploads", desc: "Secure browser-only processing" }
        ]}
      />

      <div className="tool-workspace glass-effect" style={{ minHeight: '600px', display: 'flex', flexDirection: 'column' }}>
        {!imgSrc ? (
          <div 
            className={`upload-area ${dragActive ? "active" : ""}`}
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            style={{ flex: 1 }}
          >
            <UploadCloud className="upload-icon" />
            <h3>Drag & drop an image or click to browse</h3>
            <p>Supports JPG, PNG, WebP — Draggable selection area</p>
            <input ref={fileInputRef} type="file" className="file-input" accept="image/*" onChange={onSelectFile} />
          </div>
        ) : (
          <div className="cropper-container" style={{ display: 'flex', gap: '30px', flex: 1, height: '100%' }}>
            
            {/* Left: Editor View */}
            <div className="editor-main" style={{ 
                flex: 2, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                background: 'var(--bg-900)', 
                borderRadius: '16px', 
                padding: '20px',
                minHeight: '400px',
                overflow: 'auto'
            }}>
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={aspect}
                circularCrop={false}
              >
                <img
                  ref={imgRef}
                  alt="Crop me"
                  src={imgSrc}
                  style={{ 
                    maxHeight: '70vh', 
                    transform: `scale(${scale}) rotate(${rotation}deg)`,
                    transition: 'transform 0.2s ease-out'
                  }}
                  onLoad={onImageLoad}
                />
              </ReactCrop>
            </div>

            {/* Right: Controls Side */}
            <div className="editor-controls-sidebar" style={{ flex: 1, minWidth: '320px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              <div className="control-card glass-effect" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--stroke)', background: 'var(--bg-800)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                  <Layout size={18} color="var(--accent-primary)" /> Aspect Ratio
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {ASPECT_RATIOS.map((ratio) => (
                    <button 
                      key={ratio.label}
                      className={aspect === ratio.value ? "btn-primary" : "btn-secondary"}
                      onClick={() => setAspect(ratio.value)}
                      style={{ padding: '8px', fontSize: '0.85rem' }}
                    >
                      {ratio.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="control-card glass-effect" style={{ padding: '20px', borderRadius: '16px', border: '1px solid var(--stroke)', background: 'var(--bg-800)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                  <Settings2 size={18} color="var(--accent-primary)" /> Adjustments
                </h3>
                
                <div style={{ marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span>Zoom</span>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{scale.toFixed(1)}x</span>
                  </div>
                  <input 
                    type="range" min="0.1" max="3" step="0.1" 
                    value={scale} onChange={(e) => setScale(Number(e.target.value))} 
                    style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.85rem' }}>
                    <span>Rotation</span>
                    <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{rotation}°</span>
                  </div>
                  <input 
                    type="range" min="0" max="360" step="1" 
                    value={rotation} onChange={(e) => setRotation(Number(e.target.value))} 
                    style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                <button className="btn-secondary" onClick={resetAll} style={{ flex: 1 }}>
                  <Trash2 size={18} /> Clear
                </button>
                <button 
                  className="btn-primary" 
                  onClick={handleDownload} 
                  disabled={isProcessing || !completedCrop}
                  style={{ flex: 2, background: 'var(--accent-primary)', color: '#fff' }}
                >
                  {isProcessing ? <Loader2 className="animate-spin" size={18} /> : <Download size={18} />}
                  {isProcessing ? "Processing..." : "Crop & Download"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <HowToUse steps={[
        { icon: <span style={{fontSize:'22px'}}>📁</span>, title: 'Upload Your Image', desc: 'Click the upload area or drag your image onto the page. Supports JPG, PNG, and WebP.' },
        { icon: <span style={{fontSize:'22px'}}>✂️</span>, title: 'Adjust the Crop Area', desc: 'Drag the corners and edges of the crop box to crop exactly what you want. Pick a preset ratio like 1:1, 16:9, or go Free for custom shapes.' },
        { icon: <span style={{fontSize:'22px'}}>💾</span>, title: 'Download the Cropped Image', desc: 'Click "Download Cropped Image" to save your perfectly cropped image as a high-quality PNG.' }
      ]} />

      <SeoContent 
        title="Why Draggable Handles Matter"
        content="Standard croppers often force you to move the image *behind* a static window. Our advanced tool flips that logic, allowing you to drag selection handles directly over your photo. This is especially helpful for 'Free' mode where you need to precisely frame unique compositions without restricted movement."
        sections={[
          {
            title: "Full Rotation",
            content: "Adjusting the horizon or creating artistic tilts is easy with our rotation slider. Rotate the image exactly to the degree you need to perfectly align subjects or fix crooked photos before cropping."
          },
          {
            title: "High Quality Export",
            content: "Combined with high-quality canvas rendering, your final cropped image maintains maximum clarity. The internal processing utilizes your device's native capabilities, exporting directly to a crisp PNG format with zero compression artifacts from remote servers."
          }
        ]}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        .ReactCrop__crop-selection { border: 2px solid var(--accent-primary) !important; box-shadow: 0 0 10px rgba(0, 230, 184, 0.5) !important; }
        .ReactCrop__handle { background-color: var(--accent-primary) !important; width: 10px !important; height: 10px !important; }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default ImageCropper;
