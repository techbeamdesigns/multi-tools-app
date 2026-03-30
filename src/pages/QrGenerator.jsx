import { useState, useRef, useEffect } from 'react';
import { Download, QrCode, Settings, Type, List, Loader2, Wifi, Contact, Mail, PaintBucket, Palette } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import JSZip from 'jszip';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';

const QrGenerator = () => {
  // Input Data States
  const [activeInputTab, setActiveInputTab] = useState('text'); // text, bulk, wifi, vcard, email
  const [singleText, setSingleText] = useState('https://BulkWizards.app');
  const [bulkText, setBulkText] = useState('https://google.com\nhttps://apple.com\nhttps://microsoft.com');
  
  // Specific Form States
  const [wifiData, setWifiData] = useState({ ssid: '', password: '', type: 'WPA' });
  const [vcardData, setVcardData] = useState({ fn: '', tel: '', email: '', org: '', title: '' });
  const [emailData, setEmailData] = useState({ to: '', sub: '', body: '' });

  // Styling States
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(256);
  const [level, setLevel] = useState('H');
  const [includeMargin, setIncludeMargin] = useState(true);
  
  // UI States
  const [activeMainTab, setActiveMainTab] = useState('input'); // input, style
  const [isGenerating, setIsGenerating] = useState(false);
  const qrRef = useRef(null);
  const hiddenContainerRef = useRef(null);

  // Computed Values
  const getBulkLines = () => {
    return bulkText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  };

  const getActiveQrValue = () => {
    switch(activeInputTab) {
      case 'text': return singleText || 'https://BulkWizards.app';
      case 'wifi': return `WIFI:S:${wifiData.ssid};T:${wifiData.type};P:${wifiData.password};;`;
      case 'vcard': return `BEGIN:VCARD\nVERSION:3.0\nN:${vcardData.fn}\nFN:${vcardData.fn}\nORG:${vcardData.org}\nTITLE:${vcardData.title}\nTEL:${vcardData.tel}\nEMAIL:${vcardData.email}\nEND:VCARD`;
      case 'email': return `mailto:${emailData.to}?subject=${encodeURIComponent(emailData.sub)}&body=${encodeURIComponent(emailData.body)}`;
      case 'bulk': 
        const lines = getBulkLines();
        return lines.length > 0 ? lines[0] : 'https://BulkWizards.app';
      default: return 'https://BulkWizards.app';
    }
  };

  const downloadSingleQR = (canvasElem, filename) => {
    if (canvasElem) {
      const pngUrl = canvasElem.toDataURL("image/png").replace("image/png", "image/octet-stream");
      let downloadLink = document.createElement("a");
      downloadLink.href = pngUrl;
      downloadLink.download = filename;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const downloadPreviewQR = () => {
    const canvas = qrRef.current.querySelector('canvas');
    let name = "BulkWizards_QRCode.png";
    if (activeInputTab === 'wifi') name = `WIFI_${wifiData.ssid || 'QR'}.png`;
    if (activeInputTab === 'vcard') name = `Contact_${vcardData.fn || 'QR'}.png`;
    downloadSingleQR(canvas, name);
  };

  const downloadBulkZIP = () => {
     const lines = getBulkLines();
     if (lines.length === 0) return;
     
     setIsGenerating(true);
     
     setTimeout(async () => {
         try {
             const zip = new JSZip();
             const canvases = hiddenContainerRef.current.querySelectorAll('canvas');
             
             for (let i = 0; i < canvases.length; i++) {
                 const dataUrl = canvases[i].toDataURL("image/png");
                 // Remove header
                 const b64Data = dataUrl.replace(/^data:image\/(png|jpg);base64,/, "");
                 
                 const safeName = lines[i].replace(/[^a-z0-9]/gi, '_').substring(0, 30).toLowerCase() || `qrcode_${i}`;
                 zip.file(`qr_${safeName}.png`, b64Data, {base64: true});
             }
             
             const content = await zip.generateAsync({ type: "blob" });
             const downloadLink = document.createElement('a');
             downloadLink.href = URL.createObjectURL(content);
             downloadLink.download = "BulkWizards_Bulk_QRCodes.zip";
             downloadLink.click();
             
         } catch(e) {
             console.error("Error generating zip:", e);
             alert("Failed to generate some QR codes.");
         }
         setIsGenerating(false);
     }, 500); // Allow DOM to paint hidden canvases
  };

  const renderInputForm = () => {
    switch (activeInputTab) {
      case 'text':
        return (
          <div className="animation-fade-in">
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Website URL or Text String</label>
              <div style={{ position: 'relative' }}>
                  <Type size={16} color="#94a3b8" style={{ position: 'absolute', top: '15px', left: '15px' }} />
                  <input 
                      type="text" value={singleText} onChange={(e) => setSingleText(e.target.value)} placeholder="https://example.com"
                      style={{ width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '1px solid var(--stroke)', fontSize: '1rem', background: 'var(--bg-900)', color: 'var(--text-primary)' }}
                  />
              </div>
          </div>
        );
      case 'wifi':
        return (
          <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
             <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Network Name (SSID)</label>
                <input type="text" value={wifiData.ssid} onChange={(e) => setWifiData({...wifiData, ssid: e.target.value})} placeholder="MyWiFiNetwork" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
             </div>
             <div style={{ display: 'flex', gap: '15px' }}>
               <div style={{ flex: 2 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Password</label>
                  <input type="text" value={wifiData.password} onChange={(e) => setWifiData({...wifiData, password: e.target.value})} placeholder="SecretPassword123" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
               </div>
               <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Security</label>
                  <select value={wifiData.type} onChange={(e) => setWifiData({...wifiData, type: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }}>
                     <option value="WPA">WPA/WPA2</option>
                     <option value="WEP">WEP</option>
                     <option value="nopass">None</option>
                  </select>
               </div>
             </div>
          </div>
        );
      case 'vcard':
        return (
          <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
             <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)'}}>Full Name</label>
                  <input type="text" value={vcardData.fn} onChange={(e) => setVcardData({...vcardData, fn: e.target.value})} placeholder="John Doe" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)'}}>Phone Number</label>
                  <input type="text" value={vcardData.tel} onChange={(e) => setVcardData({...vcardData, tel: e.target.value})} placeholder="+1 234 567 890" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
                </div>
             </div>
             <div>
                <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)'}}>Email Address</label>
                <input type="email" value={vcardData.email} onChange={(e) => setVcardData({...vcardData, email: e.target.value})} placeholder="john@example.com" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
             </div>
             <div style={{ display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)'}}>Company / Org</label>
                  <input type="text" value={vcardData.org} onChange={(e) => setVcardData({...vcardData, org: e.target.value})} placeholder="Acme Corp" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '5px', color: 'var(--text-secondary)'}}>Job Title</label>
                  <input type="text" value={vcardData.title} onChange={(e) => setVcardData({...vcardData, title: e.target.value})} placeholder="Developer" style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
                </div>
             </div>
          </div>
        );
      case 'email':
        return (
          <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
             <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Recipient Email</label>
                <input type="email" value={emailData.to} onChange={(e) => setEmailData({...emailData, to: e.target.value})} placeholder="support@example.com" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
             </div>
             <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Subject Line</label>
                <input type="text" value={emailData.sub} onChange={(e) => setEmailData({...emailData, sub: e.target.value})} placeholder="Inquiry about services" style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)' }} />
             </div>
             <div>
                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>Message Body</label>
                <textarea value={emailData.body} onChange={(e) => setEmailData({...emailData, body: e.target.value})} placeholder="Hello, I would like to know more about..." rows={4} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)', resize: 'vertical' }} />
             </div>
          </div>
        );
      case 'bulk':
        return (
          <div className="animation-fade-in">
              <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  <span>Bulk Strings (One per line)</span>
                  <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{getBulkLines().length} items</span>
              </label>
              <textarea 
                  value={bulkText} 
                  onChange={(e) => setBulkText(e.target.value)} 
                  placeholder="https://example.com/item-1\nhttps://example.com/item-2"
                  rows={8}
                  style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid var(--stroke)', fontSize: '0.95rem', resize: 'vertical', background: 'var(--bg-900)', color: 'var(--text-primary)' }}
              />
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '10px' }}>Bulk mode limits preview to the first item. Use the 'Download ZIP' button to generate all codes.</p>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="tool-page animation-fade-in" style={{ paddingBottom: '80px' }}>
      <ToolSEO
        toolName="QR Code Generator"
        slug="custom-qr-code-generator-free-online"
        title="Custom QR Code Generator Free Online — Create Branded QR"
        description="Generate professional custom QR codes for URLs, WiFi, vCards, and more. Online free tool with bulk QR generation support. 100% private, no data uploads."
        keywords="custom qr code generator, free qr code creator online, bulk qr code generator, branded qr code free, wifi qr code generator"
        category="Generator Tools"
        faqs={[
          { q: 'Is this QR generator safe for private data?', a: 'Yes. All QR codes are generated locally in your browser. Your URLs, WiFi passwords, and contact details are never sent to our servers.' },
          { q: 'Can I generate QR codes in bulk?', a: 'Definitely. Our Power Bulk mode allows you to upload a list of strings and download all generated QR codes as a single ZIP file.' },
        ]}
      />

      <ToolHeader 
        title="Custom QR Code Generator Free Online"
        description="Instantly create high-quality, branded QR codes for any purpose. Batch generate hundreds of codes to a ZIP file for free and with total privacy."
        category="generator"
        features={[
          { icon: <QrCode size={18} />, title: "Instant Formats", desc: "URL, WiFi, vCard & more" },
          { icon: <List size={18} />, title: "Bulk Processing", desc: "Download hundreds in a ZIP" },
          { icon: <Palette size={18} />, title: "Custom Colors", desc: "Match your brand accurately" }
        ]}
      />
      
      <div className="tool-workspace glass-effect" style={{ padding: '0', overflow: 'hidden' }}>
        
        {/* Main Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg-800)', borderBottom: '1px solid var(--stroke)', overflowX: 'auto' }}>
            <button 
              onClick={() => setActiveMainTab('input')}
              style={{ flex: 1, padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: activeMainTab === 'input' ? 'transparent' : 'var(--bg-900)', border: 'none', borderBottom: activeMainTab === 'input' ? '2px solid var(--accent-primary)' : '2px solid transparent', color: activeMainTab === 'input' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: activeMainTab === 'input' ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', minWidth: '150px' }}
            >
              <Type size={18} /> 1. QR Data Input
            </button>
            <button 
              onClick={() => setActiveMainTab('style')}
              style={{ flex: 1, padding: '15px 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: activeMainTab === 'style' ? 'transparent' : 'var(--bg-900)', border: 'none', borderBottom: activeMainTab === 'style' ? '2px solid var(--accent-primary)' : '2px solid transparent', color: activeMainTab === 'style' ? 'var(--accent-primary)' : 'var(--text-secondary)', fontWeight: activeMainTab === 'style' ? 600 : 500, cursor: 'pointer', transition: 'all 0.2s', minWidth: '150px' }}
            >
              <PaintBucket size={18} /> 2. Styling Options
            </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '550px' }}>
            
            {/* Left Dynamic Panel */}
            <div style={{ flex: '1 1 400px', borderRight: '1px solid var(--stroke)', padding: '30px', background: 'var(--bg-800)' }}>
                
                {activeMainTab === 'input' && (
                    <div className="animation-fade-in">
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Settings size={20} color="var(--accent-primary)" /> Select Data Type
                        </h3>
                        
                        {/* Sub-Tabs for Data Types */}
                        <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', flexWrap: 'wrap' }}>
                             {[{ id: 'text', label: 'URL / Text', icon: <Type size={14} /> },
                               { id: 'wifi', label: 'WiFi', icon: <Wifi size={14} /> },
                               { id: 'vcard', label: 'vCard', icon: <Contact size={14} /> },
                               { id: 'email', label: 'Email', icon: <Mail size={14} /> },
                               { id: 'bulk', label: 'Bulk List', icon: <List size={14} /> }
                              ].map(tab => (
                                 <button 
                                    key={tab.id}
                                    onClick={() => setActiveInputTab(tab.id)}
                                    style={{ padding: '8px 12px', background: activeInputTab === tab.id ? 'var(--accent-primary)' : 'var(--bg-900)', color: activeInputTab === tab.id ? '#fff' : 'var(--text-secondary)', border: '1px solid var(--stroke)', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px' }}
                                 >
                                    {tab.icon} {tab.label}
                                 </button>
                             ))}
                        </div>

                        {renderInputForm()}
                    </div>
                )}

                {activeMainTab === 'style' && (
                    <div className="animation-fade-in">
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '30px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Palette size={20} color="var(--accent-primary)" /> QR Styling
                        </h3>

                        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>QR Format Color</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                   <input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} style={{ width: '48px', height: '48px', padding: 0, border: 'none', borderRadius: '10px', cursor: 'pointer', background: 'transparent' }} />
                                   <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{fgColor}</span>
                                </div>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>Background Color</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                   <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: '48px', height: '48px', padding: 0, border: 'none', borderRadius: '10px', cursor: 'pointer', background: 'transparent' }} />
                                   <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{bgColor}</span>
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                                <span>Output Size (px)</span>
                                <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>{size}x{size} px</span>
                            </label>
                            <input 
                                type="range" min="128" max="1024" step="32" 
                                value={size} onChange={(e) => setSize(Number(e.target.value))} 
                                style={{ width: '100%', accentColor: 'var(--accent-primary)', height: '6px' }}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>Error Correction Level</label>
                                <select 
                                   value={level} 
                                   onChange={(e) => setLevel(e.target.value)}
                                   style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--stroke)', background: 'var(--bg-900)', color: 'var(--text-primary)', fontSize: '0.95rem' }}
                                >
                                   <option value="L">Low (Restores ~7%)</option>
                                   <option value="M">Medium (Restores ~15%)</option>
                                   <option value="Q">Quartile (Restores ~25%)</option>
                                   <option value="H">High (Restores ~30% - Best for Logos)</option>
                                </select>
                            </div>
                        </div>

                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500, padding: '15px', background: 'var(--bg-900)', borderRadius: '12px', border: '1px solid var(--stroke)' }}>
                           <input type="checkbox" checked={includeMargin} onChange={(e) => setIncludeMargin(e.target.checked)} style={{ accentColor: 'var(--accent-primary)', width: '20px', height: '20px' }} />
                           Include White Border Margin (Quiet Zone)
                        </label>
                    </div>
                )}
            </div>

            {/* Right Live Preview Panel */}
            <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', background: 'var(--bg-700)', position: 'relative' }}>
              
              <div style={{ flex: 1, padding: '40px', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <h4 style={{ margin: '0 0 30px 0', color: 'var(--text-secondary)', fontWeight: 500, alignSelf: 'flex-start', position: 'absolute', top: '20px', left: '20px' }}>Live Preview</h4>
                
                <div style={{ background: bgColor, borderRadius: '16px', padding: includeMargin ? '0px' : '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', border: '1px solid var(--stroke)' }}>
                    <div ref={qrRef} style={{ borderRadius: '8px', overflow: 'hidden', display: 'flex' }}>
                        <QRCodeCanvas
                           value={getActiveQrValue()}
                           size={Math.min(size, 300)} // Ensure preview fits screen, but real rendered size will be 'size' due to scaling trick or we just let it be. Actually to keep high res download, we render 'size' and CSS scale it.
                           bgColor={bgColor}
                           fgColor={fgColor}
                           level={level}
                           includeMargin={includeMargin}
                           style={{ display: 'block', width: '100%', height: 'auto', maxWidth: '300px', maxHeight: '300px' }}
                        />
                         {/* Hidden high-res canvas for single download without CSS scaling issues */}
                         <QRCodeCanvas value={getActiveQrValue()} size={size} bgColor={bgColor} fgColor={fgColor} level={level} includeMargin={includeMargin} style={{ display: 'none' }} className="hidden-export-canvas" />
                    </div>
                </div>

                {activeInputTab === 'bulk' && getBulkLines().length > 1 && (
                    <div style={{ marginTop: '25px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--bg-800)', padding: '10px 20px', borderRadius: '8px', border: '1px solid var(--stroke)' }}>
                        <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>+ {getBulkLines().length - 1}</span> more QR codes mapped in Bulk mode
                    </div>
                )}
              </div>

              {/* Fixed Bottom Action Bar */}
              <div style={{ padding: '20px 30px', background: 'var(--bg-800)', borderTop: '1px solid var(--stroke)', display: 'flex', gap: '15px' }}>
                 {activeInputTab === 'bulk' ? (
                     <button onClick={downloadBulkZIP} disabled={getBulkLines().length === 0 || isGenerating} className="btn-primary" style={{ flex: 1, height: '54px', fontSize: '1rem', fontWeight: 600 }}>
                        {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Download size={20} />}
                        {isGenerating ? "Zipping..." : `Download ZIP (${getBulkLines().length} files)`}
                     </button>
                 ) : (
                     <button onClick={downloadPreviewQR} className="btn-primary" style={{ flex: 1, height: '54px', fontSize: '1rem', fontWeight: 600 }}>
                        <Download size={20} /> Download Single {size}x{size} PNG
                     </button>
                 )}
              </div>

            </div>

             {/* Hidden DOM renders for the full ZIP extraction */}
             {activeInputTab === 'bulk' && (
                 <div ref={hiddenContainerRef} style={{ display: 'none' }}>
                     {getBulkLines().map((line, idx) => (
                         <QRCodeCanvas key={idx} value={line} size={size} bgColor={bgColor} fgColor={fgColor} level={level} includeMargin={includeMargin} />
                     ))}
                 </div>
             )}

        </div>
      </div>

      <HowToUse steps={[
        { icon: <Type size={24} />, title: 'Enter Your Data', desc: 'Choose between URL, WiFi, vCard, Email, or Bulk list. Enter your information into the input fields.' },
        { icon: <PaintBucket size={24} />, title: 'Customize Layout', desc: 'Adjust foreground and background colors. Pick the correct error correction level and margin size for your use case.' },
        { icon: <Download size={24} />, title: 'Download Instantly', desc: 'Download a single high-quality PNG or generate an entire batch instantly inside a ZIP file.' }
      ]} />

      <SeoContent 
        title="Generate QR Codes Privately in Bulk"
        content="Creating hundreds of QR codes shouldn't mean uploading your sensitive URLs or contact information to a remote server. Our offline QR code generator processes your data locally, ensuring complete privacy while delivering high-speed bulk generation. Create VCards, WiFi login codes, or standard URLs instantly."
        sections={[
          {
            title: "Multiple Formats",
            content: "We support a wide array of standardized QR formats. Generate seamless WiFi access codes, ready-to-scan vCards for networking, or clean URLs for marketing materials, all carefully encoded for maximum scanning reliability."
          },
          {
            title: "High-Speed Batch Processing",
            content: "By leveraging your device's memory instead of a server queue, our tool can generate and compile hundreds of distinct QR codes into a neat ZIP file in mere seconds. There are no daily limits, no watermarks, and no sign-ups required to export your bulk lists."
          }
        ]}
      />
    </div>
  );
};

export default QrGenerator;
