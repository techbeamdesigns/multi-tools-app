import { useState, useRef, useEffect, useCallback } from 'react';
import ToolSEO from '../components/ToolSEO';
import Papa from 'papaparse';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import QRCodeLib from 'qrcode';
import JsBarcode from 'jsbarcode';
import { UploadCloud, Image as ImageIcon, FileText, Download, Plus, Trash2, Settings, Loader2, Play, Square, Eye, ImageMinus, Bold, Italic, Minus, AlignLeft, AlignCenter, AlignRight, Type, QrCode, Layers, Shapes, Undo2, Redo2, CaseUpper, CaseLower, CheckCircle, Sparkles, Zap, ShieldCheck, Layout as LayoutIcon, Barcode } from 'lucide-react';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import './CertificateGenerator.css';

const BUILT_IN_TEMPLATES = [
  {
    id: 't1', name: 'Blue Wave Diploma', url: '/templates/template1.svg', dim: {width: 1056, height: 816},
    fields: [
       { id: '1', text: 'CERTIFICATE OF ACHIEVEMENT', x: 528, y: 150, font: 'Montserrat', fontSize: 36, color: '#0f172a', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '2', text: 'This certificate is proudly presented to', x: 528, y: 250, font: 'Lora', fontSize: 24, color: '#475569', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '3', text: '[recipient.name]', x: 528, y: 340, font: 'Playfair Display', fontSize: 64, color: '#1e40af', align: 'center', isDynamic: true, dynamicKey: 'Name' },
       { id: '4', text: 'For outstanding performance and dedication.', x: 528, y: 460, font: 'Lora', fontSize: 20, color: '#475569', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '5', text: 'Alex Johnson', x: 300, y: 620, font: 'Great Vibes', fontSize: 42, color: '#000000', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '6', text: 'Director', x: 300, y: 680, font: 'Montserrat', fontSize: 16, color: '#475569', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '7', text: 'Date: 2026-03-07', x: 756, y: 680, font: 'Montserrat', fontSize: 16, color: '#475569', align: 'center', isDynamic: false, dynamicKey: '' },
    ]
  },
  {
    id: 't2', name: 'Gold Corporate Award', url: '/templates/template2.svg', dim: {width: 1056, height: 816},
    fields: [
       { id: '11', text: 'Certificate of Completion', x: 528, y: 140, font: 'Montserrat', fontSize: 48, color: '#424242', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '12', text: 'This certificate is granted to', x: 528, y: 240, font: 'Inter', fontSize: 20, color: '#616161', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '13', text: '[recipient.name]', x: 528, y: 310, font: 'Playfair Display', fontSize: 60, color: '#212121', align: 'center', isDynamic: true, dynamicKey: 'Name' },
       { id: '14', text: 'for completing the Introduction to Python course', x: 528, y: 420, font: 'Inter', fontSize: 18, color: '#616161', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '15', text: 'John Smith', x: 260, y: 620, font: 'Great Vibes', fontSize: 36, color: '#b8860b', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '16', text: 'Lead Instructor', x: 260, y: 680, font: 'Inter', fontSize: 14, color: '#757575', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '17', text: 'Jane Doe', x: 796, y: 620, font: 'Great Vibes', fontSize: 36, color: '#b8860b', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '18', text: 'Program Director', x: 796, y: 680, font: 'Inter', fontSize: 14, color: '#757575', align: 'center', isDynamic: false, dynamicKey: '' },
    ]
  },
  {
    id: 't3', name: 'Green Geometric', url: '/templates/template3.svg', dim: {width: 1056, height: 816},
    fields: [
       { id: '21', text: 'TRAINING COURSE CERTIFICATE', x: 528, y: 120, font: 'Montserrat', fontSize: 44, color: '#2e3d31', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '22', text: 'IS PROUDLY PRESENTED TO', x: 528, y: 220, font: 'Inter', fontSize: 16, color: '#6e8071', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '23', text: '[recipient.name]', x: 528, y: 300, font: 'Montserrat', fontSize: 52, color: '#1f2922', align: 'center', isDynamic: true, dynamicKey: 'Name' },
       { id: '24', text: 'HAS SUCCESSFULLY COMPLETED ADVANCED BUSINESS COURSE', x: 528, y: 420, font: 'Montserrat', fontSize: 18, color: '#2e3d31', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '25', text: 'Dr. Kimberly King', x: 528, y: 620, font: 'Great Vibes', fontSize: 36, color: '#3f6244', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '26', text: 'PRESIDENT OF THE INSTITUTION', x: 528, y: 680, font: 'Inter', fontSize: 14, color: '#6e8071', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '27', text: '12-Aug-2026', x: 40, y: 20, font: 'Inter', fontSize: 14, color: '#3f6244', align: 'left', isDynamic: false, dynamicKey: '' },
    ]
  },
  {
    id: 't4', name: 'Brown Modern Arts', url: '/templates/template4.svg', dim: {width: 1056, height: 816},
    fields: [
       { id: '31', text: 'Your Company', x: 528, y: 60, font: 'Montserrat', fontSize: 24, color: '#503525', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '32', text: 'This is to certify that', x: 528, y: 160, font: 'Lora', fontSize: 22, color: '#a88159', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '33', text: '[recipient.name]', x: 528, y: 250, font: 'Playfair Display', fontSize: 64, color: '#2d1c15', align: 'center', isDynamic: true, dynamicKey: 'Name' },
       { id: '34', text: 'For the successful completion of courses in', x: 528, y: 360, font: 'Inter', fontSize: 18, color: '#a88159', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '35', text: 'Communication Arts', x: 528, y: 450, font: 'Playfair Display', fontSize: 44, color: '#503525', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '36', text: 'Professor Koal\nProfessor', x: 250, y: 680, font: 'Inter', fontSize: 16, color: '#a88159', align: 'left', isDynamic: false, dynamicKey: '' },
    ]
  },
  {
    id: 't5', name: 'Purple Elegant Badge', url: '/templates/template5.svg', dim: {width: 1056, height: 816},
    fields: [
       { id: '41', text: 'SKILLS DEVELOPMENT CERTIFICATE', x: 528, y: 150, font: 'Playfair Display', fontSize: 40, color: '#2e1065', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '42', text: 'This is to certify that', x: 528, y: 250, font: 'Inter', fontSize: 18, color: '#8b5cf6', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '43', text: '[recipient.name]', x: 528, y: 330, font: 'Montserrat', fontSize: 58, color: '#1e1b4b', align: 'center', isDynamic: true, dynamicKey: 'Name' },
       { id: '44', text: 'For active participation in the business seminar', x: 528, y: 460, font: 'Inter', fontSize: 18, color: '#4c1d95', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '45', text: 'Derick Bradford', x: 300, y: 640, font: 'Great Vibes', fontSize: 36, color: '#000000', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '46', text: 'Company Owner', x: 300, y: 700, font: 'Inter', fontSize: 16, color: '#6b7280', align: 'center', isDynamic: false, dynamicKey: '' },
       { id: '47', text: '2026-03-07', x: 756, y: 700, font: 'Inter', fontSize: 16, color: '#6b7280', align: 'center', isDynamic: false, dynamicKey: '' },
    ]
  }
];

const GOOGLE_FONTS = [
  // Serif
  { name: 'Playfair Display', category: 'Serif' },
  { name: 'Lora', category: 'Serif' },
  { name: 'Cinzel', category: 'Serif' },
  { name: 'Libre Baskerville', category: 'Serif' },
  { name: 'EB Garamond', category: 'Serif' },
  { name: 'Cormorant Garamond', category: 'Serif' },
  { name: 'Spectral', category: 'Serif' },
  { name: 'Old Standard TT', category: 'Serif' },
  
  // Sans-Serif
  { name: 'Montserrat', category: 'Sans' },
  { name: 'Inter', category: 'Sans' },
  { name: 'Roboto', category: 'Sans' },
  { name: 'Open Sans', category: 'Sans' },
  { name: 'Raleway', category: 'Sans' },
  { name: 'Poppins', category: 'Sans' },
  { name: 'Quicksand', category: 'Sans' },
  { name: 'Work Sans', category: 'Sans' },
  { name: 'Oswald', category: 'Sans' },
  
  // Scripts / Handwriting
  { name: 'Great Vibes', category: 'Script' },
  { name: 'Alex Brush', category: 'Script' },
  { name: 'Dancing Script', category: 'Script' },
  { name: 'Parisienne', category: 'Script' },
  { name: 'Allura', category: 'Script' },
  { name: 'Pinyon Script', category: 'Script' },
  { name: 'Homemade Apple', category: 'Script' },
  { name: 'Satisfy', category: 'Script' },
  
  // Decorative / Display
  { name: 'Marcellus', category: 'Display' },
  { name: 'Bebas Neue', category: 'Display' },
  { name: 'Abril Fatface', category: 'Display' },
  { name: 'Righteous', category: 'Display' },
  { name: 'Comfortaa', category: 'Display' },
  { name: 'Fredoka One', category: 'Display' },
];

const CodePreview = ({ field, getCodeContent, generateQRDataURL, generateBarcodeDataURL }) => {
  const [dataUrl, setDataUrl] = useState(null);
  useEffect(() => {
    let active = true;
    const content = getCodeContent(field);
    if (field.type === 'qr') {
      generateQRDataURL(content, Math.max(field.width, field.height), field.color).then(url => {
        if (active) setDataUrl(url);
      });
    } else if (field.type === 'barcode') {
      const url = generateBarcodeDataURL(content, field.width, field.height, field.color);
      setDataUrl(url);
    }
    return () => { active = false; };
  }, [field, getCodeContent, generateQRDataURL, generateBarcodeDataURL]);

  if (!dataUrl) return <div style={{ width: '100%', height: '100%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader2 className="spinning" size={20} /></div>;
  return <img src={dataUrl} alt="Code" style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable={false} />;
};

const CertificateGenerator = () => {
  // Setup & Assets
  const [templateImg, setTemplateImg] = useState(null);
  const [templateImgDim, setTemplateImgDim] = useState({ width: 800, height: 600 });
  const [csvData, setCsvData] = useState([]);
  const [csvHeaders, setCsvHeaders] = useState([]);
  const [previewRowIndex, setPreviewRowIndex] = useState(0);

  // Fields (Text nodes overlaying the template)
  const [fields, setFields] = useState([
    { id: '1', type: 'text', text: 'Sample Text', x: 400, y: 300, font: 'helvetica', fontSize: 40, color: '#000000', align: 'center', isDynamic: false, dynamicKey: '', bold: false, italic: false, textTransform: 'none' }
  ]);
  
  // Sidebar State
  const [sidebarMode, setSidebarMode] = useState('templates'); // templates, elements, text, attributes, images
  
  // Load default template on mount
  useEffect(() => {
    // t1 is the 'Blue Wave Diploma'
    loadBuiltInTemplate('t1');
  }, []);

  // FONT ENGINE: Dynamically load Google Fonts when selected
  useEffect(() => {
    const usedFonts = new Set();
    
    // 1. Add fonts from all current fields
    fields.forEach(f => {
      if (f.font && !['helvetica', 'times', 'courier'].includes(f.font.toLowerCase())) {
        usedFonts.add(f.font);
      }
    });

    // 2. Add fonts from templates for smooth switching
    BUILT_IN_TEMPLATES.forEach(t => {
      t.fields.forEach(f => {
        if (f.font && !['helvetica', 'times', 'courier'].includes(f.font.toLowerCase())) {
          usedFonts.add(f.font);
        }
      });
    });

    if (usedFonts.size === 0) return;

    // Create the Google Fonts URL
    const fontFamilies = Array.from(usedFonts)
      .map(font => `family=${font.replace(/\s+/g, '+')}:ital,wght@0,400;0,700;1,400;1,700`)
      .join('&');
    
    const fontLinkUrl = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`;
    
    let link = document.getElementById('google-fonts-cg');
    if (!link) {
      link = document.createElement('link');
      link.id = 'google-fonts-cg';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = fontLinkUrl;

    console.log("Certificate Studio: Loading Fonts", Array.from(usedFonts));
  }, [fields]);
  // Job Queue State
  const [jobStatus, setJobStatus] = useState('idle'); // idle, running, paused, complete
  const [progress, setProgress] = useState(0);

  // Multiple Images / Signatures
  const [extraImages, setExtraImages] = useState([]);
  const [activeDragType, setActiveDragType] = useState(null); // 'field' | 'image'
  const [activeDragId, setActiveDragId] = useState(null);
  const [activeFieldId, setActiveFieldId] = useState(null);
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [isSnappedCenter, setIsSnappedCenter] = useState(false);
  const [generatedFiles, setGeneratedFiles] = useState([]);
  const [exportFormat, setExportFormat] = useState('pdf'); // pdf or jpg
  // History State
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const saveToHistory = () => {
    const snapshot = {
      fields: JSON.parse(JSON.stringify(fields)),
      extraImages: JSON.parse(JSON.stringify(extraImages)),
      templateImgDim: { ...templateImgDim },
      templateImg
    };
    setUndoStack(prev => [...prev.slice(-49), snapshot]); // Keep last 50 steps
    setRedoStack([]);
  };

  const undo = () => {
    if (undoStack.length === 0) return;
    const current = {
       fields: JSON.parse(JSON.stringify(fields)),
       extraImages: JSON.parse(JSON.stringify(extraImages)),
       templateImgDim: { ...templateImgDim },
       templateImg
    };
    const previous = undoStack[undoStack.length - 1];
    setRedoStack(prev => [...prev, current]);
    setUndoStack(prev => prev.slice(0, -1));
    
    setFields(previous.fields);
    setExtraImages(previous.extraImages || []);
    setTemplateImgDim(previous.templateImgDim);
    setTemplateImg(previous.templateImg);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const current = {
       fields: JSON.parse(JSON.stringify(fields)),
       extraImages: JSON.parse(JSON.stringify(extraImages)),
       templateImgDim: { ...templateImgDim },
       templateImg
    };
    const next = redoStack[redoStack.length - 1];
    setUndoStack(prev => [...prev, current]);
    setRedoStack(prev => prev.slice(0, -1));
    
    setFields(next.fields);
    setExtraImages(next.extraImages || []);
    setTemplateImgDim(next.templateImgDim);
    setTemplateImg(next.templateImg);
  };

   const [containerScale, setContainerScale] = useState(1);
   const deskRef = useRef(null);
   const containerRef = useRef(null);
   const jobRef = useRef({ isRunning: false, currentIdx: 0, files: [] });

   // Mobile Fitting Logic: Scale the certificate preview to fit the workspace
   useEffect(() => {
     if (!deskRef.current || !containerRef.current) return;

     const handleFit = () => {
       const isMobile = window.innerWidth <= 768;
       if (!isMobile) {
         setContainerScale(1);
         return;
       }

       // Calculate available space (desk minus padding)
       const padding = 32; 
       const availableWidth = deskRef.current.offsetWidth - padding;
       const desiredWidth = containerRef.current.offsetWidth;
       
       if (desiredWidth > availableWidth && availableWidth > 0) {
         setContainerScale(availableWidth / desiredWidth);
       } else {
         setContainerScale(1);
       }
     };

     const ro = new ResizeObserver(handleFit);
     ro.observe(deskRef.current);
     window.addEventListener('resize', handleFit);
     handleFit();
     return () => {
       ro.disconnect();
       window.removeEventListener('resize', handleFit);
     };
   }, [templateImg, templateImgDim, sidebarMode]);

  // Dragging logic
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handlePointerDown = (e, id, type) => {
    e.stopPropagation();
    e.preventDefault();
    saveToHistory(); // Save before move
    setActiveDragType(type);
    setActiveDragId(id);
    if(type === 'field') setActiveFieldId(id);
    setIsDragging(true);

    const rect = e.target.getBoundingClientRect();
    const containerRect = containerRef.current.getBoundingClientRect();
    
    // Calculate the scale factor (actual CSS size vs logical template size)
    const scaleX = templateImgDim.width / containerRect.width;
    const scaleY = templateImgDim.height / containerRect.height;

    // e.clientX - containerRect.left gives mouse relative to container CSS
    const mouseLogicX = (e.clientX - containerRect.left) * scaleX;
    const mouseLogicY = (e.clientY - containerRect.top) * scaleY;

    if (type === 'field') {
      const field = fields.find(f => f.id === id);
      if(field) setDragOffset({ clientX: e.clientX, clientY: e.clientY, x: mouseLogicX - field.x, y: mouseLogicY - field.y, initialElement: { ...field } });
    } else {
      const img = extraImages.find(i => i.id === id);
      if(img) setDragOffset({ clientX: e.clientX, clientY: e.clientY, x: mouseLogicX - img.x, y: mouseLogicY - img.y, initialElement: { ...img } });
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !activeDragId || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const scaleX = templateImgDim.width / containerRect.width;
    const scaleY = templateImgDim.height / containerRect.height;

    const mouseLogicX = (e.clientX - containerRect.left) * scaleX;
    const mouseLogicY = (e.clientY - containerRect.top) * scaleY;

    if (activeDragType === 'field') {
      let x = mouseLogicX - dragOffset.x;
      let y = mouseLogicY - dragOffset.y;
      
      const centerX = templateImgDim.width / 2;
      if (Math.abs(x - centerX) < 15) {
         x = centerX;
         setIsSnappedCenter(true);
      } else {
         setIsSnappedCenter(false);
      }

      x = Math.max(0, Math.min(x, templateImgDim.width));
      y = Math.max(0, Math.min(y, templateImgDim.height));
      setFields(prev => prev.map(f => f.id === activeDragId ? { ...f, x, y } : f));
    } else if (activeDragType === 'image' || activeDragType === 'dynamic-image') {
      let x = mouseLogicX - dragOffset.x;
      let y = mouseLogicY - dragOffset.y;
      if (activeDragType === 'image') {
        setExtraImages(prev => prev.map(img => img.id === activeDragId ? { ...img, x, y } : img));
      } else {
        setFields(prev => prev.map(f => f.id === activeDragId ? { ...f, x, y } : f));
      }
    } else if (activeDragType.startsWith('resize-')) {
      const direction = activeDragType.replace(/resize-(field|image)-/, '');
      const isField = activeDragType.includes('field');
      const target = dragOffset.initialElement;
      if (!target) return;

      const deltaX = (e.clientX - dragOffset.clientX) * scaleX;
      const deltaY = (e.clientY - dragOffset.clientY) * scaleY;

      if (isField) {
        setFields(prev => prev.map(f => {
          if (f.id === activeDragId) {
            let updates = {};
            
            // 1. Handle Corners (Proportional Scaling of FontSize and textBoxWidth)
            if (['nw', 'ne', 'sw', 'se'].includes(direction)) {
              // Use the larger delta to drive scaling for a smoother experience
              const scaleDelta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
              const multiplier = (direction.includes('s') || direction.includes('e')) ? 1 : -1;
              const scaleFactor = 1 + (scaleDelta * multiplier / 100); // 100px move = 100% scale change
              
              updates.fontSize = Math.max(8, Math.round(target.fontSize * scaleFactor));
              if (target.textBoxWidth) {
                updates.textBoxWidth = Math.max(50, Math.round(target.textBoxWidth * scaleFactor));
              }
              
              // If it's a "W" or "N" corner, we also need to adjust position to keep opposite corner fixed
              if (direction.includes('w') && f.align !== 'center' && f.align !== 'right') {
                 // For left aligned text, dragging left handles moves the anchor
                 // Actually for font scaling, usually we want the anchor to stay put if possible
                 // But for professional tools, NW drags usually move the box
              }
            }
            
            // 2. Handle Sides (E/W - Adjust Width)
            else if (['e', 'w'].includes(direction)) {
              let widthDelta = direction === 'e' ? deltaX : -deltaX;
              if (f.align === 'center') widthDelta *= 2;
              
              const newWidth = Math.max(50, (target.textBoxWidth || 300) + widthDelta);
              updates.textBoxWidth = newWidth;

              // If dragging 'w' handle on a left-aligned box, move the box too
              if (direction === 'w' && f.align === 'left') {
                updates.x = target.x + deltaX;
              }
            }
            
            // 3. Handle Sides (N/S - Move for now, as text height is dynamic)
            else if (['n', 's'].includes(direction)) {
              updates.y = target.y + deltaY;
            }

            return { ...f, ...updates };
          }
          return f;
        }));
      } else {
        // Image Resizing (Robust proportional and free-form)
        setExtraImages(prev => prev.map(img => {
          if (img.id === activeDragId) {
            let newWidth = target.width;
            let newHeight = target.height;
            let newX = target.x;
            let newY = target.y;

            const ratio = target.width / target.height;

            // Horizontal
            if (direction.includes('e')) newWidth = Math.max(20, target.width + deltaX);
            if (direction.includes('w')) {
              newWidth = Math.max(20, target.width - deltaX);
              if (newWidth > 20) newX = target.x + deltaX;
            }
            // Vertical
            if (direction.includes('s')) newHeight = Math.max(20, target.height + deltaY);
            if (direction.includes('n')) {
              newHeight = Math.max(20, target.height - deltaY);
              if (newHeight > 20) newY = target.y + deltaY;
            }

            // Maintain aspect ratio if dragging corners
            if (['nw', 'ne', 'sw', 'se'].includes(direction)) {
              if (Math.abs(deltaX) > Math.abs(deltaY)) {
                newHeight = newWidth / ratio;
                if (direction.includes('n')) newY = target.y + (target.height - newHeight);
              } else {
                newWidth = newHeight * ratio;
                if (direction.includes('w')) newX = target.x + (target.width - newWidth);
              }
            }

            return { ...img, width: newWidth, height: newHeight, x: newX, y: newY };
          }
          return img;
        }));
      }
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setIsSnappedCenter(false);
  };

  // Upload Logic
  const loadBuiltInTemplate = (templateId) => {
    if (!templateId) return;
    const tmpl = BUILT_IN_TEMPLATES.find(t => t.id === templateId);
    if (!tmpl) return;
    
    setTemplateImgDim(tmpl.dim);
    setTemplateImg(tmpl.url);
    
    // Attempt auto-mapping with CSV headers if they exist already
    const mappedFields = tmpl.fields.map(f => {
       let dKey = f.dynamicKey;
       if (f.isDynamic && csvHeaders.length > 0) {
           // Try to find a header matching "name" for the name field
           const bestHeader = csvHeaders.find(h => h.toLowerCase().includes('name')) || csvHeaders[0];
           dKey = bestHeader;
       }
       return { 
           ...f, 
           id: f.id + Date.now(), 
           dynamicKey: dKey,
           type: f.type || 'text',
           bold: f.bold || false,
           italic: f.italic || false,
           textTransform: f.textTransform || 'none'
       };
    });
    
    setFields(mappedFields);
    setExtraImages([]);
  };

  const handleTemplateUpload = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setTemplateImgDim({ width: img.width, height: img.height });
        setTemplateImg(url);
        // Clear all text fields, extra images, and selection state
        // so the user starts with a clean canvas on their custom template
        setFields([]);
        setExtraImages([]);
        setActiveFieldId(null);
        setEditingFieldId(null);
      };
      img.src = url;
    }
  };

  const handleExtraImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          const ratio = img.width / img.height;
          // default size for logos
          const displayWidth = 200;
          const displayHeight = 200 / ratio;

          setExtraImages(prev => [...prev, {
            id: Date.now().toString() + Math.random(),
            name: file.name, // Store original name for mapping
            url: url,
            x: templateImgDim.width / 2 - displayWidth / 2,
            y: templateImgDim.height / 2 - displayHeight / 2,
            width: displayWidth,
            height: displayHeight
          }]);
        };
        img.src = url;
      }
    });
  };

  const removeExtraImage = (id) => {
    setExtraImages(prev => prev.filter(img => img.id !== id));
  };

  const handleCSVUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.replace(/^\uFEFF/g, '').trim(),
      transform: (val) => typeof val === 'string' ? val.trim() : val,
      complete: (results) => {
        if (results.data.length > 0) {
          const headers = Object.keys(results.data[0]);
          setCsvHeaders(headers);
          setCsvData(results.data);
          setPreviewRowIndex(0);
          
          // Auto-map existing dynamic fields if they are missing a key
          setFields(prev => prev.map(f => {
              if (f.isDynamic && (!f.dynamicKey || !headers.includes(f.dynamicKey))) {
                  return { ...f, dynamicKey: headers[0] || '' };
              }
              return f;
          }));
        } else {
          alert('CSV file is empty or invalid.');
        }
      },
      error: (err) => {
        console.error('CSV Parsing Error:', err);
        alert('Failed to parse CSV file.');
      }
    });
  };

  // Field Management
  const addField = () => {
    const newField = {
      id: Date.now().toString(),
      type: 'text',
      text: 'New Text',
      x: templateImgDim.width / 2,
      y: templateImgDim.height / 2,
      font: 'helvetica',
      fontSize: 40,
      color: '#000000',
      align: 'center',
      isDynamic: csvHeaders.length > 0,
      dynamicKey: csvHeaders.length > 0 ? csvHeaders[0] : '',
      bold: false,
      italic: false,
      textTransform: 'none'
    };
    setFields([...fields, newField]);
    setActiveFieldId(newField.id);
  };

  const addLine = () => {
    const newLine = {
      id: Date.now().toString(),
      type: 'line',
      x: templateImgDim.width / 2,
      y: templateImgDim.height / 2,
      fontSize: 300, // Used as width for lines
      thickness: 2, // Used as height for lines
      borderStyle: 'solid',
      color: '#000000',
      align: 'center',
      isDynamic: false,
      dynamicKey: ''
    };
    setFields([...fields, newLine]);
    setActiveFieldId(newLine.id);
  };

  const addQRField = () => {
    const f = {
      id: Date.now().toString(),
      type: 'qr',
      x: templateImgDim.width / 2 - 80,
      y: templateImgDim.height / 2 - 80,
      width: 160,
      height: 160,
      codeContent: 'https://bulkwizards.com',
      color: '#000000',
      isDynamic: csvHeaders.length > 0,
      dynamicKey: csvHeaders[0] || '',
      align: 'left',
    };
    setFields(prev => [...prev, f]);
    setActiveFieldId(f.id);
  };

  const addBarcodeField = () => {
    const f = {
      id: Date.now().toString(),
      type: 'barcode',
      x: templateImgDim.width / 2 - 120,
      y: templateImgDim.height / 2 - 40,
      width: 240,
      height: 80,
      codeContent: '123456789',
      color: '#000000',
      isDynamic: csvHeaders.length > 0,
      dynamicKey: csvHeaders[0] || '',
      align: 'left',
    };
    setFields(prev => [...prev, f]);
    setActiveFieldId(f.id);
  };



  const removeField = (id) => {
    setFields(fields.filter(f => f.id !== id));
    if (activeFieldId === id) setActiveFieldId(null);
  };

  const updateField = (id, key, value) => {
    saveToHistory();
    setFields(prev => prev.map(f => {
       if (f.id === id) {
          const updates = { [key]: value };
          if (key === 'align') {
              if (value === 'center') updates.x = templateImgDim.width / 2;
              else if (value === 'left') updates.x = 50; 
              else if (value === 'right') updates.x = templateImgDim.width - 50;
              // Reset width to natural when snapping alignment
              if (f.type !== 'line') updates.textBoxWidth = null; 
          }
          return { ...f, ...updates };
       }
       return f;
    }));
  };
  const getPreviewText = (field) => {
    if (!field.isDynamic) return field.text || 'Text';
    if (csvData.length === 0 || !field.dynamicKey) return `[CSV: ${field.dynamicKey || 'Unmapped'}]`;
    const row = csvData[previewRowIndex];
    return row ? row[field.dynamicKey] || `[Empty: ${field.dynamicKey}]` : `[Invalid]`;
  };

  // ─── QR / BARCODE HELPERS ────────────────────────────────────────────────
  // Generate a QR code data URL from a string
  const generateQRDataURL = async (text, size = 200, color = '#000000') => {
    try {
      return await QRCodeLib.toDataURL(text || 'https://bulkwizards.com', {
        width: size,
        margin: 1,
        color: { dark: color, light: '#ffffff' },
      });
    } catch { return null; }
  };

  // Generate a Barcode data URL from a string using an offscreen canvas
  const generateBarcodeDataURL = (text, width = 300, height = 80, color = '#000000') => {
    try {
      const canvas = document.createElement('canvas');
      JsBarcode(canvas, text || '0000000000', {
        format: 'CODE128',
        width: 2,
        height: height,
        displayValue: true,
        background: '#ffffff',
        lineColor: color,
        margin: 4,
      });
      return canvas.toDataURL('image/png');
    } catch { return null; }
  };

  // Get the text content for a qr/barcode field based on CSV row or static text
  const getCodeContent = (field, row = null) => {
    if (field.isDynamic && field.dynamicKey) {
      const rowData = row || (csvData[previewRowIndex] || {});
      return rowData[field.dynamicKey] || field.codeContent || 'SAMPLE';
    }
    return field.codeContent || 'SAMPLE';
  };
  // ─────────────────────────────────────────────────────────────────────────

  // Robust Image Loading Helper
  const loadImageWithTimeout = (src, timeoutMs = 10000) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        img.onload = null;
        img.onerror = null;
        reject(new Error(`Image load timed out after ${timeoutMs/1000}s: ${src.substring(0, 50)}...`));
      }, timeoutMs);

      img.onload = () => {
        clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error(`Failed to load image: ${src.substring(0, 50)}...`));
      };
      
      // CRITICAL: Attach handlers BEFORE setting src to catch cached hits instantly
      img.src = src;
    });
  };

  // Generation Logic
  const stopJob = () => {
    jobRef.current.isRunning = false;
    setJobStatus('paused');
  };

  const resetJob = () => {
    jobRef.current = { isRunning: false, currentIdx: 0, files: [] };
    setGeneratedFiles([]);
    setProgress(0);
    setJobStatus('idle');
  };

  const startJob = async () => {
    if (!templateImg || csvData.length === 0 || fields.length === 0) {
      alert("Please upload a template, CSV data, and configure at least one field.");
      return;
    }

    if (csvData.length > 100 && exportFormat === 'raster-pdf') {
      const confirmHighRes = window.confirm(
        "Warning: You are generating over 100 high-resolution certificates. This can be very heavy for your browser memory. \n\nContinue anyway?"
      );
      if (!confirmHighRes) return;
    }
    
    setJobStatus('running');
    jobRef.current.isRunning = true;
    
    // Always reset index and buffer when starting fresh (0 records processed)
    if (progress === 0 || progress === 100) {
        jobRef.current.currentIdx = 0;
        jobRef.current.files = [];
        setGeneratedFiles([]);
    }

    console.log("Certificate Studio: Starting Generation Job", { 
        count: csvData.length, 
        format: exportFormat,
        fields: fields.length,
        startIndex: jobRef.current.currentIdx
    });
    
    // We process asynchronously in chunks to prevent UI freeze
    processNextChunk();
  };

  const processNextChunk = async () => {
     if (!jobRef.current.isRunning) return;

      const idx = jobRef.current.currentIdx;
      if (idx >= csvData.length) {
         setJobStatus('complete');
         setGeneratedFiles([...jobRef.current.files]);
         console.log("Certificate Studio: Job Complete", jobRef.current.files.length);
         return;
      }

     const rowData = csvData[idx];
     
     try {
       if (exportFormat === 'pdf') {
         await generateVectorPDF(rowData, idx);
       } else if (exportFormat === 'raster-pdf') {
         await generateRasterPDF(rowData, idx);
       } else {
         await generateRasterImage(rowData, idx);
       }
     } catch(e) { 
         console.error("Generation error:", e); 
         setJobStatus('error');
         alert("PDF Generation crashed:\n" + e.message + "\n\nPlease send this error to the AI so it can fix it!");
         stopJob();
         return;
     }

      jobRef.current.currentIdx++;
      setProgress(Math.floor((jobRef.current.currentIdx / csvData.length) * 100));
 
      if (jobRef.current.currentIdx % 50 === 0) {
          setGeneratedFiles([...jobRef.current.files]);
      }

      // Yield to browser render cycle - Increased to 40ms to allow better Garbage Collection
      setTimeout(processNextChunk, 40);
  };

  // Pure Vector PDF via jsPDF
  const generateVectorPDF = async (row, idx) => {
      // Create jsPDF using exact logical dimensions of the template map
      // Orientation: width > height is landscape 'l', else portrait 'p'
      const orientation = templateImgDim.width > templateImgDim.height ? 'l' : 'p';
      const pdf = new jsPDF({
          orientation: orientation,
          unit: 'px',
          format: [templateImgDim.width, templateImgDim.height]
      });

      // 1. Draw Background Image by converting to canvas first to handle SVGs seamlessly
      const bgCanvas = document.createElement('canvas');
      bgCanvas.width = templateImgDim.width;
      bgCanvas.height = templateImgDim.height;
      const bgCtx = bgCanvas.getContext('2d');
      // Fill white to match standard paper and prevent transparent black outputs
      bgCtx.fillStyle = '#ffffff';
      bgCtx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
      
      const bgImg = await loadImageWithTimeout(templateImg);
      bgCtx.drawImage(bgImg, 0, 0, bgCanvas.width, bgCanvas.height);
      const b64Bg = bgCanvas.toDataURL('image/jpeg', 1.0);

      pdf.addImage(b64Bg, 'JPEG', 0, 0, templateImgDim.width, templateImgDim.height);

      // 1.5 Draw Additional Images (Logos/Signatures)
      for (const img of extraImages) {
          const exCanvas = document.createElement('canvas');
          exCanvas.width = img.width;
          exCanvas.height = img.height;
          const exCtx = exCanvas.getContext('2d');
          const exImgHtml = await loadImageWithTimeout(img.url);
          exCtx.drawImage(exImgHtml, 0, 0, exCanvas.width, exCanvas.height);
          const b64Ex = exCanvas.toDataURL('image/png');
          pdf.addImage(b64Ex, 'PNG', img.x, img.y, img.width, img.height);
      }

      // 1.6 Draw QR / Barcode Fields
      for (const f of fields) {
          if (f.type !== 'qr' && f.type !== 'barcode') continue;
          const content = getCodeContent(f, row);
          let dataUrl = null;
          if (f.type === 'qr') {
              dataUrl = await generateQRDataURL(content, Math.max(f.width, f.height), f.color);
          } else {
              dataUrl = generateBarcodeDataURL(content, f.width, f.height, f.color);
          }
          if (dataUrl) {
              pdf.addImage(dataUrl, 'PNG', f.x, f.y, f.width, f.height);
          }
      }

      // 2. Draw all Text Vectors
      for (const f of fields) {
          if (f.type === 'line') {
              pdf.setDrawColor(f.color);
              pdf.setLineWidth(f.thickness);
              try {
                 if (f.borderStyle === 'dashed') {
                     if (typeof pdf.setLineDashPattern === 'function') pdf.setLineDashPattern([f.thickness * 2, f.thickness * 2], 0);
                     else if (typeof pdf.setLineDash === 'function') pdf.setLineDash([f.thickness * 2]);
                 } else if (f.borderStyle === 'dotted') {
                     if (typeof pdf.setLineDashPattern === 'function') pdf.setLineDashPattern([f.thickness, f.thickness * 2], 0);
                     else if (typeof pdf.setLineDash === 'function') pdf.setLineDash([f.thickness]);
                 } else {
                     if (typeof pdf.setLineDashPattern === 'function') pdf.setLineDashPattern([], 0);
                     else if (typeof pdf.setLineDash === 'function') pdf.setLineDash([]);
                 }
              } catch(e) { /* fallback gracefully */ }
              
              const startX = f.align === 'center' ? (f.x - (f.fontSize / 2)) : (f.align === 'right' ? (f.x - f.fontSize) : f.x);
              const endX = startX + f.fontSize;
              pdf.line(startX, f.y, endX, f.y);
              continue;
          }



          let txt = f.isDynamic ? (row[f.dynamicKey] || '') : f.text;
          if(!txt) continue;
          
          if (f.textTransform === 'uppercase') txt = txt.toUpperCase();
          else if (f.textTransform === 'lowercase') txt = txt.toLowerCase();
          else if (f.textTransform === 'capitalize') {
              txt = txt.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
          }

          pdf.setTextColor(f.color);
          
          let style = "normal";
          if (f.bold && f.italic) style = "bolditalic";
          else if (f.bold) style = "bold";
          else if (f.italic) style = "italic";
          
          try {
              pdf.setFont(f.font, style);
          } catch(e) {
              try {
                  const safeFont = f.font.toLowerCase().includes('times') ? 'times' : (f.font.toLowerCase().includes('courier') ? 'courier' : 'helvetica');
                  pdf.setFont(safeFont, style);
              } catch(e2) {
                  pdf.setFont('helvetica', 'normal');
              }
          }
          
          pdf.setFontSize(f.fontSize);
          
          // jsPDF alignment uses normal px values but positioning anchor changes
          pdf.text(txt, f.x, f.y, { align: f.align, baseline: 'top' });
      }

      const blob = pdf.output('blob');
      const safeName = (row[csvHeaders[0]] || `Certificate`).replace(/[^a-z0-9]/gi, '_');
      const fileName = `${idx + 1}_${safeName}.pdf`;

      jobRef.current.files.push({ fileName, blob });
  };

  // High Resolution Render to JPG using offscreen Canvas
  const generateRasterImage = async (row, idx) => {
     const canvas = document.createElement('canvas');
     canvas.width = templateImgDim.width;
     canvas.height = templateImgDim.height;
     const ctx = canvas.getContext('2d');
     
     ctx.fillStyle = '#ffffff';
     ctx.fillRect(0, 0, canvas.width, canvas.height);

     // Load template with robust loader
     const img = await loadImageWithTimeout(templateImg);
     ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

     // Draw Additional Images
     for (const eImg of extraImages) {
        const imageHtml = await loadImageWithTimeout(eImg.url);
        ctx.drawImage(imageHtml, eImg.x, eImg.y, eImg.width, eImg.height);
     }

      // Draw QR / Barcode Fields
      for (const f of fields.filter(f => f.type === 'qr' || f.type === 'barcode')) {
        const content = getCodeContent(f, row);
        let dataUrl = null;
        if (f.type === 'qr') {
            dataUrl = await generateQRDataURL(content, Math.max(f.width, f.height), f.color);
        } else {
            dataUrl = generateBarcodeDataURL(content, f.width, f.height, f.color);
        }
        if (dataUrl) {
            const codeImg = await loadImageWithTimeout(dataUrl);
            ctx.drawImage(codeImg, f.x, f.y, f.width, f.height);
        }
      }

      // Draw Text
      // Ensure fonts are loaded before drawing text
      const usedFonts = [...new Set(fields.filter(f => f.type !== 'line' && f.type !== 'qr' && f.type !== 'barcode').map(f => f.font))];
      await Promise.all(usedFonts.map(font => {
          if (['helvetica', 'times', 'courier'].includes(font.toLowerCase())) return Promise.resolve();
          return document.fonts.load(`1em "${font}"`).catch(() => {});
      }));

      for (const f of fields) {
         if (f.type === 'line') {
             ctx.strokeStyle = f.color;
             ctx.lineWidth = f.thickness;
             if (f.borderStyle === 'dashed') {
                 ctx.setLineDash([f.thickness * 2, f.thickness * 2]);
             } else if (f.borderStyle === 'dotted') {
                 ctx.setLineDash([f.thickness, f.thickness * 2]);
             } else {
                 ctx.setLineDash([]);
             }
             
             const startX = f.align === 'center' ? (f.x - (f.fontSize / 2)) : (f.align === 'right' ? (f.x - f.fontSize) : f.x);
             const endX = startX + f.fontSize;
             
             ctx.beginPath();
             ctx.moveTo(startX, f.y);
             ctx.lineTo(endX, f.y);
             ctx.stroke();
             continue;
         }



         if (f.type === 'qr' || f.type === 'barcode') continue;

         let txt = f.isDynamic ? (row[f.dynamicKey] || '') : f.text;
         if(!txt) continue;

         if (f.textTransform === 'uppercase') txt = txt.toUpperCase();
         else if (f.textTransform === 'lowercase') txt = txt.toLowerCase();
         else if (f.textTransform === 'capitalize') {
             txt = txt.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
         }

         ctx.fillStyle = f.color;
         // Note: Mapping font mapping can be tricky on pure JS canvas. We use standard web safe
         let canvasFontStr = `${f.italic ? 'italic ' : ''}${f.bold ? 'bold ' : ''}${f.fontSize}px `;
         if(f.font === 'helvetica') canvasFontStr += 'Helvetica, Arial, sans-serif';
         else if(f.font === 'times') canvasFontStr += '"Times New Roman", Times, serif';
         else if(f.font === 'courier') canvasFontStr += '"Courier New", Courier, monospace';
         else canvasFontStr += `"${f.font}", sans-serif`;

         ctx.font = canvasFontStr;
         ctx.textAlign = f.align;
         ctx.textBaseline = 'top'; // Align mapping closely matches jsPDF
         
         const lines = txt.split('\n');
         const lineHeight = f.fontSize * 1.15;
         lines.forEach((line, index) => {
             ctx.fillText(line, f.x, f.y + (index * lineHeight));
         });
      }

     const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.95));
     const safeName = (row[csvHeaders[0]] || `Certificate`).replace(/[^a-z0-9]/gi, '_');
     const fileName = `${idx + 1}_${safeName}.jpg`;

     jobRef.current.files.push({ fileName, blob });
  };

  // Smart High-Res PDF (Perfect Visual Match using Canvas)
  const generateRasterPDF = async (row, idx) => {
     const canvas = document.createElement('canvas');
     // Multiply scale by 2 for higher resolution print quality
     const scale = 2;
     canvas.width = templateImgDim.width * scale;
     canvas.height = templateImgDim.height * scale;
     const ctx = canvas.getContext('2d');
     
     ctx.scale(scale, scale);
     ctx.fillStyle = '#ffffff';
     ctx.fillRect(0, 0, templateImgDim.width, templateImgDim.height);

     // Load template with robust loader
     const img = await loadImageWithTimeout(templateImg);
     ctx.drawImage(img, 0, 0, templateImgDim.width, templateImgDim.height);

     // Draw Additional Images
     for (const eImg of extraImages) {
        const imageHtml = await loadImageWithTimeout(eImg.url);
        ctx.drawImage(imageHtml, eImg.x, eImg.y, eImg.width, eImg.height);
     }

      // Draw QR / Barcode Fields (raster PDF path)
      for (const f of fields.filter(f => f.type === 'qr' || f.type === 'barcode')) {
        const content = getCodeContent(f, row);
        let dataUrl = null;
        if (f.type === 'qr') {
            dataUrl = await generateQRDataURL(content, Math.max(f.width, f.height), f.color);
        } else {
            dataUrl = generateBarcodeDataURL(content, f.width, f.height, f.color);
        }
        if (dataUrl) {
            const codeImg = await loadImageWithTimeout(dataUrl);
            ctx.drawImage(codeImg, f.x, f.y, f.width, f.height);
        }
      }

      // Draw Text
      // Ensure fonts are loaded before drawing text
      const usedFontsPDF = [...new Set(fields.filter(f => f.type !== 'line' && f.type !== 'qr' && f.type !== 'barcode').map(f => f.font))];
      await Promise.all(usedFontsPDF.map(font => {
          if (['helvetica', 'times', 'courier'].includes(font.toLowerCase())) return Promise.resolve();
          return document.fonts.load(`1em "${font}"`).catch(() => {});
      }));

      for (const f of fields) {
         if (f.type === 'line') {
             ctx.strokeStyle = f.color;
             ctx.lineWidth = f.thickness;
             if (f.borderStyle === 'dashed') {
                 ctx.setLineDash([f.thickness * 2, f.thickness * 2]);
             } else if (f.borderStyle === 'dotted') {
                 ctx.setLineDash([f.thickness, f.thickness * 2]);
             } else {
                 ctx.setLineDash([]);
             }
             
             const startX = f.align === 'center' ? (f.x - (f.fontSize / 2)) : (f.align === 'right' ? (f.x - f.fontSize) : f.x);
             const endX = startX + f.fontSize;
             
             ctx.beginPath();
             ctx.moveTo(startX, f.y);
             ctx.lineTo(endX, f.y);
             ctx.stroke();
             continue;
         }



         if (f.type === 'qr' || f.type === 'barcode') continue;

         let txt = f.isDynamic ? (row[f.dynamicKey] || '') : f.text;
         if(!txt) continue;

         if (f.textTransform === 'uppercase') txt = txt.toUpperCase();
         else if (f.textTransform === 'lowercase') txt = txt.toLowerCase();
         else if (f.textTransform === 'capitalize') {
             txt = txt.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
         }

         ctx.fillStyle = f.color;
         let canvasFontStr = `${f.italic ? 'italic ' : ''}${f.bold ? 'bold ' : ''}${f.fontSize}px `;
         if(f.font === 'helvetica') canvasFontStr += 'Helvetica, Arial, sans-serif';
         else if(f.font === 'times') canvasFontStr += '"Times New Roman", Times, serif';
         else if(f.font === 'courier') canvasFontStr += '"Courier New", Courier, monospace';
         else canvasFontStr += `"${f.font}", sans-serif`;

         ctx.font = canvasFontStr;
         ctx.textAlign = f.align;
         ctx.textBaseline = 'top';
         
         const lines = txt.split('\n');
         const lineHeight = f.fontSize * 1.15;
         
         const wrapText = (ctx, text, x, y, maxWidth, lineHeight) => {
             const words = text.split(' ');
             let line = '';
             let currentY = y;
             for (let n = 0; n < words.length; n++) {
                 const testLine = line + words[n] + ' ';
                 const metrics = ctx.measureText(testLine);
                 if (metrics.width > maxWidth && n > 0) {
                     ctx.fillText(line, x, currentY);
                     line = words[n] + ' ';
                     currentY += lineHeight;
                 } else {
                     line = testLine;
                 }
             }
             ctx.fillText(line, x, currentY);
             return currentY + lineHeight;
         };

         let currentY = f.y;
         lines.forEach((line) => {
             if (f.textBoxWidth) {
                 currentY = wrapText(ctx, line, f.x, currentY, f.textBoxWidth, lineHeight);
             } else {
                 ctx.fillText(line, f.x, currentY);
                 currentY += lineHeight;
             }
         });
      }

      const b64Full = canvas.toDataURL('image/jpeg', 0.95);
      
      const orientation = templateImgDim.width > templateImgDim.height ? 'l' : 'p';
      const pdf = new jsPDF({
          orientation: orientation,
          unit: 'px',
          format: [templateImgDim.width, templateImgDim.height]
      });

      pdf.addImage(b64Full, 'JPEG', 0, 0, templateImgDim.width, templateImgDim.height);

      const blob = pdf.output('blob');
      const safeName = (row[csvHeaders[0]] || `Certificate`).replace(/[^a-z0-9]/gi, '_');
      const fileName = `${idx + 1}_${safeName}.pdf`;

      jobRef.current.files.push({ fileName, blob });
  };

  const downloadAllAsZip = async () => {
      if (generatedFiles.length === 0) return;
      const zip = new JSZip();
      
      generatedFiles.forEach(gf => {
         zip.file(gf.fileName, gf.blob);
      });

      const content = await zip.generateAsync({ type: "blob" });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(content);
      a.download = `BulkWizards_Certificates_${Date.now()}.zip`;
      a.click();
  };

  // Keyboard Shortcuts for Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check if target is not an input or textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          undo();
        } else if (e.key.toLowerCase() === 'x') {
          e.preventDefault();
          redo();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undoStack, redoStack, fields, extraImages]); // Depend on state to ensure closures are fresh or refs are used

  // Mouse up globally
  useEffect(() => {
    const handleGlobalUp = () => {
      setIsDragging(false);
      setIsSnappedCenter(false);
    };
    window.addEventListener('pointerup', handleGlobalUp);
    return () => window.removeEventListener('pointerup', handleGlobalUp);
  }, []);

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Certificate Generator"
        slug="bulk-certificate-generator-free-online"
        title="Bulk Certificate Generator Free Online — Create Certificates"
        description="Design and generate hundreds of professional certificates from CSV data for free. Premium templates, full editor, and 100% private offline-first processing."
        keywords="bulk certificate generator free, online certificate maker from csv, generate certificates in bulk, professional diploma maker tool, offline certificate creator"
        category="Generator Tools"
        faqs={[
          { q: 'Is my participant data secure?', a: 'Yes. All certificate generation happens locally in your browser. Your CSV data and participant names never leave your computer.' },
          { q: 'Can I use my own certificate design?', a: 'Absolutely. You can upload any image (JPG, PNG, SVG) as a background template and place dynamic text fields on top.' },
        ]}
      />

      <ToolHeader 
        title="Bulk Certificate Generator Free Online"
        description="Instantly design and bulk-generate professional certificates from any CSV or Excel data. 100% free, private, and secure browser-side processing."
        category="generator"
        features={[
          { icon: <Plus size={18} />, title: "Bulk Generator", desc: "Create hundreds from CSV data" },
          { icon: <LayoutIcon size={18} />, title: "Live Editor", desc: "Drag & drop design studio" },
          { icon: <ShieldCheck size={18} />, title: "100% Private", desc: "Browser-side PDF generation" }
        ]}
      />

      <div className="cg-studio-layout" onPointerMove={handlePointerMove}>
        {/* Left Icon Sidebar */}
        <nav className="cg-sidebar-nav">
        <div className={`cg-nav-item ${sidebarMode === 'templates' ? 'active' : ''}`} onClick={() => setSidebarMode('templates')}>
          <Layers size={22} />
          <span>Templates</span>
        </div>
        <div className={`cg-nav-item ${sidebarMode === 'images' ? 'active' : ''}`} onClick={() => setSidebarMode('images')}>
          <ImageIcon size={22} />
          <span>Uploads</span>
        </div>
        <div className={`cg-nav-item ${sidebarMode === 'elements' ? 'active' : ''}`} onClick={() => setSidebarMode('elements')}>
          <Shapes size={22} />
          <span>Elements</span>
        </div>
        <div className={`cg-nav-item ${sidebarMode === 'text' ? 'active' : ''}`} onClick={() => setSidebarMode('text')}>
          <Type size={22} />
          <span>Text</span>
        </div>
        <div className={`cg-nav-item ${sidebarMode === 'attributes' ? 'active' : ''}`} onClick={() => setSidebarMode('attributes')}>
          <FileText size={22} />
          <span>Data</span>
        </div>
        <div className={`cg-nav-item ${sidebarMode === 'settings' ? 'active' : ''}`} onClick={() => setSidebarMode('settings')}>
          <Settings size={22} />
          <span>Settings</span>
        </div>
      </nav>

      {/* Responsive Panel Pane */}
      <aside className={`cg-sidebar-panel ${sidebarMode ? 'mobile-open' : ''}`}>
        <div className="cg-panel-header">
           <h3>{sidebarMode.charAt(0).toUpperCase() + sidebarMode.slice(1)}</h3>
           <button 
             className="mobile-close-btn" 
             onClick={() => setSidebarMode('')}
             style={{ background: 'transparent', border: 'none', padding: '5px', color: 'inherit', cursor: 'pointer' }}
           >
             <Plus size={24} style={{ transform: 'rotate(45deg)' }} />
           </button>
        </div>
        
        <div className="cg-panel-content">
          {sidebarMode === 'templates' && (
            <div className="cg-card">
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>Built-in Templates</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                {BUILT_IN_TEMPLATES.map(t => (
                  <div 
                    key={t.id} 
                    className={`cg-template-card ${templateImg === t.url ? 'active' : ''}`}
                    onClick={() => loadBuiltInTemplate(t.id)}
                    style={{ 
                      padding: '10px', 
                      background: 'var(--bg-700)', 
                      borderRadius: '8px', 
                      cursor: 'pointer',
                      border: templateImg === t.url ? '2px solid var(--accent-primary)' : '1px solid var(--stroke)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px'
                    }}
                  >
                    <div style={{ width: '40px', height: '30px', background: '#fff', backgroundImage: `url(${t.url})`, backgroundSize: 'cover' }}></div>
                    <span style={{ fontSize: '0.85rem' }}>{t.name}</span>
                  </div>
                ))}
              </div>
              
              <div style={{ marginTop: '20px' }}>
                 <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>Custom Background</label>
                 <input type="file" className="cg-file-input" accept="image/*" onChange={handleTemplateUpload} />
              </div>
            </div>
          )}

          {sidebarMode === 'images' && (
            <div className="cg-card">
               <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px', display: 'block' }}>Logos & Signatures</label>
               <input type="file" className="cg-file-input" accept="image/*" multiple onChange={handleExtraImageUpload} />
               
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '15px' }}>
                  {extraImages.map(img => (
                    <div key={img.id} style={{ position: 'relative', aspectRatio: '1', background: 'white', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--stroke)' }}>
                       <img src={img.url} style={{ width: '100%', height: '100%', objectFit: 'contain' }} alt="Upload" />
                       <button onClick={() => removeExtraImage(img.id)} style={{ position: 'absolute', top: 2, right: 2, background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: 18, height: 18, fontSize: '10px', cursor: 'pointer' }}>×</button>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {sidebarMode === 'elements' && (
            <div className="cg-card">
              <button className="btn-secondary" style={{ width: '100%', marginBottom: '10px' }} onClick={addLine}>
                <Minus size={16} style={{ marginRight: '8px' }} /> Horizontal Line
              </button>
              <button className="btn-secondary" style={{ width: '100%', marginBottom: '10px' }} onClick={addQRField}>
                <QrCode size={16} style={{ marginRight: '8px' }} /> Add QR Code
              </button>
              <button className="btn-secondary" style={{ width: '100%', marginBottom: '10px' }} onClick={addBarcodeField}>
                <Barcode size={16} style={{ marginRight: '8px' }} /> Add Barcode
              </button>

              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '10px' }}>
                Map a CSV column to these codes in the Data panel, or double-click to set static text.
              </p>
            </div>
          )}

          {sidebarMode === 'text' && (
            <div className="cg-card">
               <button className="btn-primary" style={{ width: '100%', marginBottom: '20px' }} onClick={addField}>
                  <Plus size={16} style={{ marginRight: '8px' }} /> Add Text Layer
               </button>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                 {fields.map(f => (
                   <div 
                    key={f.id} 
                    onClick={() => setActiveFieldId(f.id)}
                    style={{ 
                      padding: '10px', 
                      background: activeFieldId === f.id ? 'var(--accent-primary-80)' : 'var(--bg-700)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      border: '1px solid var(--stroke)'
                    }}
                   >
                     <span style={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                        {f.isDynamic ? `{${f.dynamicKey}}` : (f.text || 'Empty Text')}
                     </span>
                     <Trash2 size={14} style={{ color: 'var(--error)' }} onClick={(e) => { e.stopPropagation(); removeField(f.id); }} />
                   </div>
                 ))}
               </div>
            </div>
          )}

          {sidebarMode === 'attributes' && (
            <div className="cg-card">
               <div className="cg-input-group">
                 <label>Upload CSV Data</label>
                 <input type="file" className="cg-file-input" accept=".csv" onChange={handleCSVUpload} />
               </div>

               {csvData.length > 0 && (
                 <div style={{ marginTop: '20px' }}>
                    {/* Row Preview Slider */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                       <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Row Preview</span>
                       <span style={{ fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{previewRowIndex + 1} / {csvData.length}</span>
                    </div>
                    <input
                      type="range" min="0" max={csvData.length - 1} value={previewRowIndex}
                      onChange={(e) => setPreviewRowIndex(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: 'var(--accent-primary)', marginBottom: '20px' }}
                    />

                    {/* CSV Columns — one row per header */}
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>
                      CSV Columns ({csvHeaders.length})
                    </label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {csvHeaders.map(header => {
                        const previewValue = csvData[previewRowIndex]?.[header] ?? '';
                        // Check if a field already uses this column
                        const alreadyAdded = fields.some(f => f.isDynamic && f.dynamicKey === header);
                        return (
                          <div
                            key={header}
                            style={{
                              background: 'var(--bg-700)',
                              border: '1px solid var(--stroke)',
                              borderRadius: '8px',
                              padding: '10px 12px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                                {header}
                              </span>
                              <button
                                style={{
                                  fontSize: '0.72rem',
                                  padding: '3px 10px',
                                  borderRadius: '6px',
                                  border: alreadyAdded ? '1px solid var(--stroke)' : '1px solid var(--accent-primary)',
                                  background: alreadyAdded ? 'transparent' : 'var(--accent-primary)',
                                  color: alreadyAdded ? 'var(--text-secondary)' : '#fff',
                                  cursor: alreadyAdded ? 'default' : 'pointer',
                                  whiteSpace: 'nowrap',
                                }}
                                disabled={alreadyAdded}
                                onClick={() => {
                                  const newField = {
                                    id: Date.now().toString(),
                                    type: 'text',
                                    text: `[${header}]`,
                                    x: templateImgDim.width / 2,
                                    y: templateImgDim.height / 2,
                                    font: 'Montserrat',
                                    fontSize: 40,
                                    color: '#000000',
                                    align: 'center',
                                    isDynamic: true,
                                    dynamicKey: header,
                                    bold: false,
                                    italic: false,
                                    textTransform: 'none'
                                  };
                                  setFields(prev => [...prev, newField]);
                                  setActiveFieldId(newField.id);
                                }}
                              >
                                {alreadyAdded ? '✓ Added' : '+ Add'}
                              </button>
                            </div>
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              Preview: <em>{previewValue || '—'}</em>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                 </div>
               )}
            </div>
          )}

          {sidebarMode === 'settings' && (
             <div className="cg-card">
                <div className="cg-input-group">
                  <label>Export Format</label>
                  <select className="cg-select" value={exportFormat} onChange={e => setExportFormat(e.target.value)}>
                    <option value="raster-pdf">Smart PDF (Best quality)</option>
                    <option value="pdf">Vector PDF (Selectable text)</option>
                    <option value="jpg">JPG Image</option>
                  </select>
                </div>
                
                <div style={{ marginTop: '30px' }}>
                   <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Generation takes place entirely in your browser.</p>
                   {jobStatus === 'idle' ? (
                     <button className="btn-primary" style={{ width: '100%' }} onClick={startJob}>
                        <Play size={16} /> Generate All
                     </button>
                   ) : (
                     <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', fontSize: '0.8rem' }}>
                           <span>Progress</span>
                           <span>{progress}%</span>
                        </div>
                        <div className="cg-progress-bar"><div className="cg-progress-fill" style={{ width: `${progress}%` }}></div></div>
                        <div style={{ display: 'flex', gap: '5px', marginTop: '10px' }}>
                           {jobStatus === 'running' ? (
                               <button className="btn-secondary" style={{ flex: 1 }} onClick={stopJob}>Pause</button>
                           ) : (
                               <button className="btn-primary" style={{ flex: 1 }} onClick={startJob}>Resume</button>
                           )}
                           <button className="btn-secondary" style={{ flex: 1 }} onClick={resetJob}>Reset</button>
                        </div>
                     </div>
                   )}

                   {jobStatus === 'complete' && (
                      <button className="btn-primary" style={{ width: '100%', marginTop: '10px' }} onClick={downloadAllAsZip}>
                        <Download size={16} /> Download .ZIP
                      </button>
                   )}
                </div>
             </div>
          )}
        </div>
      </aside>

      {/* Main Center Workspace */}
      <main className="cg-main-workspace">
         <header className="cg-top-toolbar">
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', minWidth: 0, flexShrink: 1 }}>
              <h2 style={{ fontSize: '0.9rem', margin: 0, whiteSpace: 'nowrap' }}>Certificate Studio</h2>
              <div className="cg-toolbar-divider"></div>
            <div className="cg-toolbar-center">
              {activeFieldId && (() => {
                const f = fields.find(field => field.id === activeFieldId);
                if (!f) return null;
                return (
                  <div className="cg-floating-toolbar shadow-none">
                    {/* Toolbar for Text Fields */}
                    {f.type !== 'line' && f.type !== 'dynamic-image' && f.type !== 'qr' && f.type !== 'barcode' && (
                      <select className="cg-toolbar-select" value={f.font} onChange={(e) => updateField(f.id, 'font', e.target.value)}>
                        <optgroup label="Standard">
                           <option value="helvetica">Helvetica</option>
                           <option value="times">Times</option>
                           <option value="courier">Courier</option>
                        </optgroup>
                        <optgroup label="Serif">
                           {GOOGLE_FONTS.filter(g => g.category === 'Serif').map(g => <option key={g.name} value={g.name}>{g.name}</option>)}
                        </optgroup>
                        <optgroup label="Sans-Serif">
                           {GOOGLE_FONTS.filter(g => g.category === 'Sans').map(g => <option key={g.name} value={g.name}>{g.name}</option>)}
                        </optgroup>
                        <optgroup label="Scripts">
                           {GOOGLE_FONTS.filter(g => g.category === 'Script').map(g => <option key={g.name} value={g.name}>{g.name}</option>)}
                        </optgroup>
                        <optgroup label="Display">
                           {GOOGLE_FONTS.filter(g => g.category === 'Display').map(g => <option key={g.name} value={g.name}>{g.name}</option>)}
                        </optgroup>
                      </select>
                    )}
                    
                    {f.type !== 'dynamic-image' && (
                      <>
                        <input type="number" className="cg-toolbar-number" value={f.fontSize} onChange={(e) => updateField(f.id, 'fontSize', Number(e.target.value))} />
                        <input type="color" className="cg-toolbar-color" value={f.color} onChange={(e) => updateField(f.id, 'color', e.target.value)} />
                        <button className={`cg-toolbar-btn ${f.bold ? 'active' : ''}`} onClick={() => updateField(f.id, 'bold', !f.bold)}><Bold size={14}/></button>
                        <button className={`cg-toolbar-btn ${f.italic ? 'active' : ''}`} onClick={() => updateField(f.id, 'italic', !f.italic)}><Italic size={14}/></button>
                        <div className="cg-toolbar-divider"></div>
                        <button className={`cg-toolbar-btn ${f.align === 'left' ? 'active' : ''}`} onClick={() => updateField(f.id, 'align', 'left')}><AlignLeft size={14}/></button>
                        <button className={`cg-toolbar-btn ${f.align === 'center' ? 'active' : ''}`} onClick={() => updateField(f.id, 'align', 'center')}><AlignCenter size={14}/></button>
                        <button className={`cg-toolbar-btn ${f.align === 'right' ? 'active' : ''}`} onClick={() => updateField(f.id, 'align', 'right')}><AlignRight size={14}/></button>
                        <div className="cg-toolbar-divider"></div>
                        <button className={`cg-toolbar-btn ${f.textTransform === 'uppercase' ? 'active' : ''}`} onClick={() => updateField(f.id, 'textTransform', f.textTransform === 'uppercase' ? 'none' : 'uppercase')}><CaseUpper size={16}/></button>
                        <button className={`cg-toolbar-btn ${f.textTransform === 'lowercase' ? 'active' : ''}`} onClick={() => updateField(f.id, 'textTransform', f.textTransform === 'lowercase' ? 'none' : 'lowercase')}><CaseLower size={16}/></button>
                      </>
                    )}

                    {/* Toolbar for QR / Barcode */}
                    {(f.type === 'qr' || f.type === 'barcode') && (
                      <>
                        <input type="color" className="cg-toolbar-color" value={f.color} onChange={(e) => updateField(f.id, 'color', e.target.value)} title="Color" />
                        <div className="cg-toolbar-divider"></div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Data:</span>
                        <select 
                           className="cg-toolbar-select" 
                           value={f.isDynamic ? "dynamic" : "static"}
                           onChange={(e) => updateField(f.id, 'isDynamic', e.target.value === 'dynamic')}
                        >
                           <option value="static">Static Text</option>
                           <option value="dynamic" disabled={csvHeaders.length === 0}>Use CSV Column</option>
                        </select>
                        
                        {f.isDynamic ? (
                           <select className="cg-toolbar-select" value={f.dynamicKey} onChange={(e) => updateField(f.id, 'dynamicKey', e.target.value)}>
                              {csvHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                           </select>
                        ) : (
                           <input 
                             type="text" 
                             className="cg-toolbar-number"
                             style={{ width: '150px', padding: '0 8px' }}
                             placeholder="Code Content"
                             value={f.codeContent || ''} 
                             onChange={(e) => updateField(f.id, 'codeContent', e.target.value)} 
                           />
                        )}
                      </>
                    )}
                    

                  </div>
                );
              })()}
            </div>
            </div>
            
             <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
               <button className="cg-toolbar-btn" onClick={undo} disabled={undoStack.length === 0} title="Undo"><Undo2 size={18}/></button>
               <button className="cg-toolbar-btn" onClick={redo} disabled={redoStack.length === 0} title="Redo"><Redo2 size={18}/></button>
               <div className="cg-toolbar-divider"></div>
               <button className="btn-primary" onClick={() => setSidebarMode('settings')}>Download</button>
            </div>
        </header>

        <section className="cg-desk" ref={deskRef} onPointerMove={handlePointerMove}>
           <div 
             className="cg-certificate-shadow-wrapper" 
             style={{ 
               aspectRatio: templateImg ? `${templateImgDim.width} / ${templateImgDim.height}` : '3/2',
               transform: containerScale !== 1 ? `scale(${containerScale})` : 'none',
               transformOrigin: 'top center'
             }}
           >
              {!templateImg ? (
                 <div style={{ width: '100%', height: '100%', background: 'var(--bg-800)', border: '2px dashed var(--stroke)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <ImageMinus size={48} color="var(--text-secondary)" />
                    <p style={{ marginTop: '15px', color: 'var(--text-secondary)' }}>Select a template to begin</p>
                 </div>
              ) : (
                <div 
                  className="cg-certificate-wrapper" 
                  ref={containerRef}
                  style={{ touchAction: 'none' }}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                >
                  <img src={templateImg} className="cg-certificate-bg" draggable="false" alt="Certificate Background" />
                  
                  {isSnappedCenter && <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: '1px', borderLeft: '1px dashed var(--accent-primary)', zIndex: 10 }} />}


                  {fields.map(field => {
                    const isActive = activeFieldId === field.id;
                    return (
                      <div 
                        key={field.id}
                        className={`cg-placeholder ${isActive ? 'active' : ''}`}
                        style={{
                          left: `${(field.x / templateImgDim.width) * 100}%`,
                          top: `${(field.y / templateImgDim.height) * 100}%`,
                          fontFamily: field.font,
                          fontSize: `${(field.fontSize / templateImgDim.width) * 100}cqi`,
                          fontWeight: field.bold ? 'bold' : 'normal',
                          fontStyle: field.italic ? 'italic' : 'normal',
                          textTransform: field.textTransform || 'none',
                          textAlign: field.align,
                          color: field.color,
                          transform: `translate(-${field.align === 'center' ? '50%' : field.align === 'right' ? '100%' : '0%'}, 0)`,
                          border: isActive ? '1px solid var(--accent-primary)' : '1px solid transparent',
                          padding: '4px',
                          ...(field.type === 'line' ? {
                            width: `${(field.fontSize / templateImgDim.width) * 100}%`,
                            borderTop: `${field.thickness}px ${field.borderStyle} ${field.color}`,
                            height: '0',
                            padding: '0',
                            borderLeft: 'none', borderRight: 'none', borderBottom: 'none'
                          } : {}),
                          ...(field.textBoxWidth ? { width: `${(field.textBoxWidth / templateImgDim.width) * 100}%` } : {})
                        }}
                        onPointerDown={(e) => {
                           if (editingFieldId === field.id) return;
                           handlePointerDown(e, field.id, 'field');
                        }}
                        onDoubleClick={() => { if(field.type === 'text') setEditingFieldId(field.id); }}
                      >
                        {/* Text Render */}
                        {field.type !== 'line' && field.type !== 'qr' && field.type !== 'barcode' && (
                          editingFieldId === field.id ? (
                            <textarea 
                              autoFocus onBlur={(e) => { updateField(field.id, 'text', e.target.value); setEditingFieldId(null); }}
                              defaultValue={field.isDynamic ? `[${field.dynamicKey}]` : field.text}
                              style={{ background: 'transparent', border: 'none', color: 'inherit', font: 'inherit', textAlign: 'inherit', outline: 'none', resize: 'none', width: '100%' }}
                            />
                          ) : getPreviewText(field)
                        )}

                        {/* QR / Barcode Render */}
                        {(field.type === 'qr' || field.type === 'barcode') && (
                          <CodePreview 
                            field={field} 
                            getCodeContent={getCodeContent} 
                            generateQRDataURL={generateQRDataURL} 
                            generateBarcodeDataURL={generateBarcodeDataURL} 
                          />
                        )}


                        
                        {isActive && (
                          <>
                            {/* Delete Button */}
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeField(field.id); }}
                              style={{ position: 'absolute', top: -12, right: -12, background: 'var(--error)', color: 'white', border: 'none', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 100 }}
                            >
                              <Trash2 size={14} />
                            </button>

                            {/* 8 Resize Handles */}
                            {[
                              { dir: 'nw', cursor: 'nwse-resize', top: -5, left: -5 },
                              { dir: 'n', cursor: 'ns-resize', top: -5, left: '50%', ml: -5 },
                              { dir: 'ne', cursor: 'nesw-resize', top: -5, right: -5 },
                              { dir: 'e', cursor: 'ew-resize', top: '50%', right: -5, mt: -5 },
                              { dir: 'se', cursor: 'nwse-resize', bottom: -5, right: -5 },
                              { dir: 's', cursor: 'ns-resize', bottom: -5, left: '50%', ml: -5 },
                              { dir: 'sw', cursor: 'nesw-resize', bottom: -5, left: -5 },
                              { dir: 'w', cursor: 'ew-resize', top: '50%', left: -5, mt: -5 }
                            ].map(h => (
                              <div
                                key={h.dir}
                                onPointerDown={(e) => {
                                  e.stopPropagation(); e.preventDefault();
                                  setActiveDragType(`resize-field-${h.dir}`); setActiveDragId(field.id); setIsDragging(true);
                                  setDragOffset({ 
                                    clientX: e.clientX, clientY: e.clientY, 
                                    initialElement: { ...field }
                                  });
                                }}
                                style={{ 
                                  position: 'absolute', 
                                  width: 10, height: 10, 
                                  background: 'white', border: '1px solid var(--accent-primary)', borderRadius: '50%', 
                                  cursor: h.cursor,
                                  top: h.top, left: h.left, right: h.right, bottom: h.bottom,
                                  marginTop: h.mt || 0, marginLeft: h.ml || 0
                                }}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}

                  {extraImages.map(img => {
                    const isActive = activeDragId === img.id;
                    return (
                      <div 
                        key={img.id} 
                        className={`cg-placeholder ${isActive ? 'active' : ''}`}
                        style={{
                          left: `${(img.x / templateImgDim.width) * 100}%`,
                          top: `${(img.y / templateImgDim.height) * 100}%`,
                          width: `${(img.width / templateImgDim.width) * 100}%`,
                          height: `${(img.height / templateImgDim.height) * 100}%`,
                          backgroundImage: `url(${img.url})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat',
                          border: isActive ? '1px solid var(--accent-primary)' : 'none'
                        }}
                        onPointerDown={(e) => {
                          handlePointerDown(e, img.id, 'image');
                          setActiveDragId(img.id);
                        }}
                      >
                        {isActive && (
                          <>
                            {/* Delete Button */}
                            <button 
                              onClick={(e) => { e.stopPropagation(); removeExtraImage(img.id); setActiveDragId(null); }}
                              style={{ position: 'absolute', top: -12, right: -12, background: 'var(--error)', color: 'white', border: 'none', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 100 }}
                            >
                              <Trash2 size={14} />
                            </button>

                            {/* 8 Resize Handles */}
                            {[
                              { dir: 'nw', cursor: 'nwse-resize', top: -5, left: -5 },
                              { dir: 'n', cursor: 'ns-resize', top: -5, left: '50%', ml: -5 },
                              { dir: 'ne', cursor: 'nesw-resize', top: -5, right: -5 },
                              { dir: 'e', cursor: 'ew-resize', top: '50%', right: -5, mt: -5 },
                              { dir: 'se', cursor: 'nwse-resize', bottom: -5, right: -5 },
                              { dir: 's', cursor: 'ns-resize', bottom: -5, left: '50%', ml: -5 },
                              { dir: 'sw', cursor: 'nesw-resize', bottom: -5, left: -5 },
                              { dir: 'w', cursor: 'ew-resize', top: '50%', left: -5, mt: -5 }
                            ].map(h => (
                              <div
                                key={h.dir}
                                onPointerDown={(e) => {
                                  e.stopPropagation(); e.preventDefault();
                                  setActiveDragType(`resize-image-${h.dir}`); setActiveDragId(img.id); setIsDragging(true);
                                  setDragOffset({ 
                                    clientX: e.clientX, clientY: e.clientY, 
                                    initialElement: { ...img }
                                  });
                                }}
                                style={{ 
                                  position: 'absolute', 
                                  width: 10, height: 10, 
                                  background: 'white', border: '1px solid var(--accent-primary)', borderRadius: '50%', 
                                  cursor: h.cursor,
                                  top: h.top, left: h.left, right: h.right, bottom: h.bottom,
                                  marginTop: h.mt || 0, marginLeft: h.ml || 0
                                }}
                              />
                            ))}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
           </div>
        </section>
      </main>

      {/* Global dragging event handler support */}
      <style dangerouslySetInnerHTML={{__html: `
        .cg-template-card:hover { transform: scale(1.02); }
        .cg-nav-item:active { transform: scale(0.95); }
        .cg-desk { scrollbar-width: thin; scrollbar-color: var(--stroke) transparent; }
      `}} />
      </div>

      <HowToUse steps={[
        { icon: <ImageIcon size={24} />, title: 'Choose a Template or Upload Your Design', desc: 'Pick one of the built-in certificate templates, or upload your own background image. You can also start from a blank canvas.' },
        { icon: <FileText size={24} />, title: 'Add Text Fields and Upload Your CSV', desc: 'Add text elements to the canvas — like the recipient name and date. Then upload a CSV file with a row for each person. Map each column to the matching field.' },
        { icon: <Download size={24} />, title: 'Generate and Download All Certificates', desc: 'Click Generate to create personalized certificates for every row in your CSV. Download them all as a ZIP of PDFs or images in one click.' }
      ]} />

      <SeoContent 
        title="Generate Certificates in Bulk Securely"
        content="Awarding students or seminar attendees shouldn't mean compromising their personal data or spending hours doing manual data entry. Our completely free bulk certificate generator reads your CSV file locally, overlays the names onto your design, and outputs a downloadable ZIP of high-quality PDFs or JPEGs instantly, all without a single server upload."
        sections={[
          {
            title: "How It Works",
            content: "Upload your own base design or choose one of our premium templates. Map the variables from your CSV file—like names, dates, or awards—directly onto the canvas. Because our tool leverages your own computer to render the text and images, you bypass server queues. The result is zero server lag and ultra-fast generation of hundreds of documents at once."
          },
          {
            title: "Offline Privacy",
            content: "Handling lists of participant names requires strict data privacy compliance. By keeping the entire generation process 100% offline inside your browser memory, your sensitive CSV data or business templates are never stored, logged, or intercepted. Work confidently knowing your bulk document generation is entirely private and secure."
          }
        ]}
      />

    </div>
  );
};

export default CertificateGenerator;
