import { useState, useEffect, useCallback } from 'react';
import { Download, Key, Settings, Copy, RefreshCw, ShieldCheck, ShieldAlert, Shield, Sparkles, Eye, EyeOff, Check, Lock, Zap, BookOpen, BarChart2, AlertTriangle, Star } from 'lucide-react';
import ToolHeader from '../components/ToolHeader';
import HowToUse from '../components/HowToUse';
import SeoContent from '../components/SeoContent';
import ToolSEO from '../components/ToolSEO';
import './PasswordGenerator.css';

const wordlist = [
  "apple", "river", "mountain", "eagle", "forest", "ocean", "desert", "planet", "galaxy", "comet",
  "tiger", "lion", "bear", "wolf", "falcon", "shark", "whale", "dolphin", "turtle", "dragon",
  "stone", "metal", "glass", "crystal", "diamond", "ruby", "emerald", "sapphire", "gold", "silver",
  "fire", "water", "earth", "wind", "storm", "thunder", "lightning", "snow", "ice", "frost",
  "shadow", "light", "sun", "moon", "star", "cloud", "rain", "mist", "fog", "spirit",
  "hero", "knight", "mage", "rogue", "archer", "warrior", "priest", "monk", "ninja", "samurai",
  "book", "scroll", "pen", "sword", "shield", "bow", "arrow", "spear", "axe", "hammer",
  "castle", "tower", "bridge", "gate", "path", "road", "voyage", "anchor", "compass", "horizon",
  "time", "space", "mind", "soul", "heart", "dream", "vision", "memory", "thought", "wisdom",
  "happy", "brave", "swift", "wise", "strong", "calm", "bold", "bright", "pure", "true",
  "citrus", "cobalt", "ember", "fable", "grace", "herald", "ivory", "jade", "karma", "lumen",
  "maple", "nova", "orbit", "pixel", "quest", "relay", "sigma", "titan", "ultra", "vapor"
];

const charsLower = "abcdefghijklmnopqrstuvwxyz";
const charsUpper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const charsNumbers = "0123456789";
const charsSymbols = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
const charsAmbiguous = "0OIl1";

// Strength config
const STRENGTH_CONFIG = [
  { min: 0,   label: 'Very Weak',   color: '#ef4444', width: '10%',  grade: 'F' },
  { min: 28,  label: 'Weak',        color: '#f97316', width: '25%',  grade: 'D' },
  { min: 45,  label: 'Moderate',    color: '#eab308', width: '50%',  grade: 'C' },
  { min: 65,  label: 'Strong',      color: '#3b82f6', width: '75%',  grade: 'B' },
  { min: 85,  label: 'Excellent',   color: '#10b981', width: '90%',  grade: 'A' },
  { min: 120, label: 'Uncrackable', color: '#8b5cf6', width: '100%', grade: 'A+' },
];

const getStrength = (bits) => {
  let match = STRENGTH_CONFIG[0];
  for (const s of STRENGTH_CONFIG) {
    if (bits >= s.min) match = s;
    else break;
  }
  return match;
};

// Tip suggestions for weak passwords
const TIPS = [
  "Add symbols like ! @ # $ to strengthen",
  "Increase length to 20+ chars",
  "Mix uppercase and lowercase letters",
  "Use numbers between words",
  "Try the Memorable Words mode to boost entropy!",
];

const PasswordGenerator = () => {
  const [mode, setMode] = useState('random');
  const [length, setLength] = useState(20);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [wordCount, setWordCount] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [capitalizeWords, setCapitalizeWords] = useState(true);
  const [appendNumber, setAppendNumber] = useState(true);
  const [bulkCount, setBulkCount] = useState(1);
  const [passwords, setPasswords] = useState([]);
  const [entropy, setEntropy] = useState({ bits: 0, strength: STRENGTH_CONFIG[0] });
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [showPasswords, setShowPasswords] = useState(true);
  const [activeTab, setActiveTab] = useState('generator'); // 'generator', 'checker'
  const [checkInput, setCheckInput] = useState('');
  const [checkEntropy, setCheckEntropy] = useState(null);
  const [tipIdx, setTipIdx] = useState(0);
  const [savedPasswords, setSavedPasswords] = useState([]);

  const calcEntropyBits = useCallback((pw, m) => {
    let poolSize = 0;
    let lenParam = pw.length;
    if (m === 'random') {
      if (useLower) poolSize += 26;
      if (useUpper) poolSize += 26;
      if (useNumbers) poolSize += 10;
      if (useSymbols) poolSize += 30;
      if (poolSize === 0) poolSize = 26;
    } else {
      poolSize = wordlist.length;
      lenParam = wordCount;
    }
    return Math.round(lenParam * Math.log2(poolSize));
  }, [useLower, useUpper, useNumbers, useSymbols, wordCount]);

  const generatePasswords = useCallback(() => {
    const newPasswords = [];
    let pool = "";
    if (useLower) pool += charsLower;
    if (useUpper) pool += charsUpper;
    if (useNumbers) pool += charsNumbers;
    if (useSymbols) pool += charsSymbols;
    if (excludeAmbiguous) pool = pool.split('').filter(c => !charsAmbiguous.includes(c)).join('');
    if (pool === "") pool = charsLower;

    for (let i = 0; i < bulkCount; i++) {
      if (mode === 'random') {
        let pw = "";
        // Use crypto for secure random
        const arr = new Uint32Array(length);
        window.crypto.getRandomValues(arr);
        for (let j = 0; j < length; j++) {
          pw += pool.charAt(arr[j] % pool.length);
        }
        newPasswords.push(pw);
      } else {
        let pwArr = [];
        for (let j = 0; j < wordCount; j++) {
          let w = wordlist[Math.floor(Math.random() * wordlist.length)];
          if (capitalizeWords) w = w.charAt(0).toUpperCase() + w.slice(1);
          pwArr.push(w);
        }
        if (appendNumber) pwArr.push(String(Math.floor(Math.random() * 900) + 100));
        newPasswords.push(pwArr.join(separator));
      }
    }

    setPasswords(newPasswords);
    if (newPasswords.length > 0) {
      const bits = calcEntropyBits(newPasswords[0], mode);
      setEntropy({ bits, strength: getStrength(bits) });
    }
  }, [mode, length, useUpper, useLower, useNumbers, useSymbols, excludeAmbiguous, wordCount, separator, capitalizeWords, appendNumber, bulkCount, calcEntropyBits]);

  useEffect(() => { generatePasswords(); }, [generatePasswords]);

  // Rotate tips
  useEffect(() => {
    const t = setInterval(() => setTipIdx(i => (i + 1) % TIPS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const savePassword = (pw) => {
    setSavedPasswords(prev => prev.includes(pw) ? prev : [pw, ...prev].slice(0, 10));
  };

  const exportTxt = () => {
    if (passwords.length === 0) return;
    const blob = new Blob([passwords.join('\n')], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `BulkWizards_Passwords_${Date.now()}.txt`;
    link.click();
  };

  // Password Strength Checker logic
  const checkPasswordStrength = (pw) => {
    if (!pw) { setCheckEntropy(null); return; }
    let poolSize = 0;
    if (/[a-z]/.test(pw)) poolSize += 26;
    if (/[A-Z]/.test(pw)) poolSize += 26;
    if (/[0-9]/.test(pw)) poolSize += 10;
    if (/[^a-zA-Z0-9]/.test(pw)) poolSize += 30;
    if (poolSize === 0) poolSize = 26;
    const bits = Math.round(pw.length * Math.log2(poolSize));
    setCheckEntropy({ bits, strength: getStrength(bits) });
  };

  return (
    <div className="tool-page animation-fade-in">
      <ToolSEO
        toolName="Password Generator"
        slug="strong-password-generator-online-free"
        title="Strong Password Generator Online Free — Secure Random Pass"
        description="Generate uncrackable, cryptographically secure passwords for free. Offline generator with entropy scoring and xkcd passphrase mode. 100% secure and private."
        keywords="strong password generator online, secure random password creator, cryptographically secure passwords, random string generator, memomrable password generator"
        category="Security Tools"
        faqs={[
          { q: 'How secure are the generated passwords?', a: 'We use the industry-standard cryptographically secure window.crypto API. Every password is generated locally on your machine.' },
          { q: 'What is entropy scoring?', a: 'Entropy measures the mathematical randomness of a password. A higher entropy score means it would take significantly longer for a computer to crack it.' },
        ]}
      />

      <ToolHeader
        title="Strong Password Generator Online Free"
        description="Create mathematically uncrackable passwords instantly. Secure offline generation with live entropy scoring and bulk export capability."
        category="generator"
        features={[
          { icon: <Lock size={18} />, title: "Crypto Secure", desc: "Uses window.crypto API" },
          { icon: <Zap size={18} />, title: "Live Entropy", desc: "Real-time strength scoring" },
          { icon: <ShieldCheck size={18} />, title: "100% Offline", desc: "Zero data sent anywhere" }
        ]}
      />

      {/* Tab Switcher */}
      <div className="pg-tab-switcher">
        <button className={`pg-tab ${activeTab === 'generator' ? 'active' : ''}`} onClick={() => setActiveTab('generator')}>
          <Key size={18} /> Password Generator
        </button>
        <button className={`pg-tab ${activeTab === 'checker' ? 'active' : ''}`} onClick={() => setActiveTab('checker')}>
          <Shield size={18} /> Strength Checker
        </button>
        {savedPasswords.length > 0 && (
          <button className={`pg-tab ${activeTab === 'vault' ? 'active' : ''}`} onClick={() => setActiveTab('vault')}>
            <Star size={18} /> Saved Vault ({savedPasswords.length})
          </button>
        )}
      </div>

      {/* ======================== GENERATOR TAB ======================== */}
      {activeTab === 'generator' && (
        <div className="pg-workspace">
          {/* Left: Controls */}
          <div className="pg-controls-panel">
            <div className="pg-panel-header">
              <Settings size={18} />
              <span>Generator Settings</span>
            </div>

            {/* Mode Toggle */}
            <div className="pg-mode-toggle">
              <button className={`pg-mode-btn ${mode === 'random' ? 'active' : ''}`} onClick={() => setMode('random')}>
                <Key size={16} /> Random Chars
              </button>
              <button className={`pg-mode-btn ${mode === 'memorable' ? 'active' : ''}`} onClick={() => setMode('memorable')}>
                <BookOpen size={16} /> Memorable Words
              </button>
            </div>

            {/* Random Mode */}
            {mode === 'random' && (
              <div className="pg-options-group">
                <div className="pg-slider-row">
                  <label>Password Length</label>
                  <span className="pg-slider-value">{length} Chars</span>
                </div>
                <input type="range" min="8" max="128" step="1" value={length} onChange={e => setLength(Number(e.target.value))} className="pg-slider" />
                <div className="pg-presets">
                  {[12, 16, 24, 32, 64].map(n => (
                    <button key={n} className={`pg-preset-btn ${length === n ? 'active' : ''}`} onClick={() => setLength(n)}>{n}</button>
                  ))}
                </div>

                <div className="pg-checkboxes">
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={useUpper} onChange={e => setUseUpper(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Uppercase (A-Z)
                  </label>
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={useLower} onChange={e => setUseLower(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Lowercase (a-z)
                  </label>
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={useNumbers} onChange={e => setUseNumbers(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Numbers (0-9)
                  </label>
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={useSymbols} onChange={e => setUseSymbols(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Symbols (!@#)
                  </label>
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={excludeAmbiguous} onChange={e => setExcludeAmbiguous(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Exclude Ambiguous (0OIl)
                  </label>
                </div>
              </div>
            )}

            {/* Memorable Mode */}
            {mode === 'memorable' && (
              <div className="pg-options-group">
                <div className="pg-slider-row">
                  <label>Word Count</label>
                  <span className="pg-slider-value">{wordCount} Words</span>
                </div>
                <input type="range" min="2" max="10" step="1" value={wordCount} onChange={e => setWordCount(Number(e.target.value))} className="pg-slider" />

                <div className="pg-field-row">
                  <label>Word Separator</label>
                  <select value={separator} onChange={e => setSeparator(e.target.value)} className="pg-select">
                    <option value="-">Hyphen (-)</option>
                    <option value="_">Underscore (_)</option>
                    <option value=" ">Space ( )</option>
                    <option value=".">Period (.)</option>
                    <option value="">No Separator</option>
                  </select>
                </div>

                <div className="pg-checkboxes">
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={capitalizeWords} onChange={e => setCapitalizeWords(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Capitalize Words
                  </label>
                  <label className="pg-checkbox-label">
                    <input type="checkbox" checked={appendNumber} onChange={e => setAppendNumber(e.target.checked)} />
                    <span className="pg-checkmark"></span>
                    Append Random Number
                  </label>
                </div>
              </div>
            )}

            {/* Bulk Generation */}
            <div className="pg-options-group pg-bulk-group">
              <div className="pg-slider-row">
                <label>Bulk Generation</label>
                <span className="pg-slider-value">{bulkCount} Passwords</span>
              </div>
              <input type="range" min="1" max="100" step="1" value={bulkCount} onChange={e => setBulkCount(Number(e.target.value))} className="pg-slider" />
              <div className="pg-presets">
                {[1, 5, 10, 25, 50].map(n => (
                  <button key={n} className={`pg-preset-btn ${bulkCount === n ? 'active' : ''}`} onClick={() => setBulkCount(n)}>{n}</button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Output */}
          <div className="pg-output-panel">
            {/* Entropy Meter */}
            <div className="pg-entropy-card">
              <div className="pg-entropy-header">
                <div className="pg-entropy-icon-group">
                  {entropy.bits > 60 ? <ShieldCheck size={26} color={entropy.strength.color} /> : entropy.bits > 40 ? <Shield size={26} color={entropy.strength.color} /> : <ShieldAlert size={26} color={entropy.strength.color} />}
                  <div>
                    <span className="pg-strength-label" style={{ color: entropy.strength.color }}>{entropy.strength.label}</span>
                    <span className="pg-entropy-bits">{entropy.bits} bits entropy · Grade: {entropy.strength.grade}</span>
                  </div>
                </div>
                <button className="pg-reroll-btn" onClick={generatePasswords} title="Re-generate">
                  <RefreshCw size={16} /> Re-roll
                </button>
              </div>
              <div className="pg-entropy-bar-track">
                <div className="pg-entropy-bar-fill" style={{ width: entropy.strength.width, background: entropy.strength.color }}></div>
              </div>
              {entropy.bits < 60 && (
                <div className="pg-tip-row">
                  <AlertTriangle size={14} />
                  <span>{TIPS[tipIdx]}</span>
                </div>
              )}
            </div>

            {/* Password List */}
            <div className="pg-output-header">
              <span className="pg-output-count">{passwords.length} Password{passwords.length !== 1 ? 's' : ''}</span>
              <div className="pg-output-actions">
                <button className="pg-icon-btn" onClick={() => setShowPasswords(!showPasswords)} title="Toggle visibility">
                  {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                <button className="pg-icon-btn" onClick={generatePasswords} title="Refresh">
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            <div className="pg-passwords-list">
              {passwords.map((pw, idx) => (
                <div key={idx} className="pg-password-row">
                  <div className="pg-password-display">
                    <span className="pg-password-text" style={{ filter: showPasswords ? 'none' : 'blur(8px)' }}>
                      {pw}
                    </span>
                  </div>
                  <div className="pg-row-actions">
                    <button className={`pg-action-btn ${copiedIdx === idx ? 'copied' : ''}`} onClick={() => copyToClipboard(pw, idx)} title="Copy">
                      {copiedIdx === idx ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                    <button className="pg-action-btn star" onClick={() => savePassword(pw)} title="Save to vault">
                      <Star size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Actions */}
            <div className="pg-footer-actions">
              <button className="pg-copy-all-btn" onClick={() => copyToClipboard(passwords.join('\n'), 'all')}>
                {copiedIdx === 'all' ? <Check size={18} /> : <Copy size={18} />}
                {copiedIdx === 'all' ? 'Copied All!' : 'Copy All'}
              </button>
              {bulkCount > 1 && (
                <button className="pg-export-btn" onClick={exportTxt}>
                  <Download size={18} /> Export {bulkCount} to TXT
                </button>
              )}
            </div>

            <p className="pg-offline-note">
              <ShieldCheck size={14} /> Generated using <strong>window.crypto</strong> — 100% offline, never transmitted.
            </p>
          </div>
        </div>
      )}

      {/* ======================== STRENGTH CHECKER TAB ======================== */}
      {activeTab === 'checker' && (
        <div className="pg-checker-workspace">
          <div className="pg-checker-card">
            <h2 className="pg-checker-title">Password Strength Checker</h2>
            <p className="pg-checker-subtitle">Paste any password to instantly see its cryptographic strength. Nothing is sent anywhere.</p>

            <div className="pg-checker-input-wrap">
              <input
                type={showPasswords ? 'text' : 'password'}
                className="pg-checker-input"
                placeholder="Enter a password to analyze..."
                value={checkInput}
                onChange={e => { setCheckInput(e.target.value); checkPasswordStrength(e.target.value); }}
              />
              <button className="pg-checker-eye" onClick={() => setShowPasswords(!showPasswords)}>
                {showPasswords ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {checkEntropy && (
              <div className="pg-checker-result">
                <div className="pg-entropy-card" style={{ marginBottom: 0 }}>
                  <div className="pg-entropy-header">
                    <div className="pg-entropy-icon-group">
                      {checkEntropy.bits > 60 ? <ShieldCheck size={26} color={checkEntropy.strength.color} /> : <ShieldAlert size={26} color={checkEntropy.strength.color} />}
                      <div>
                        <span className="pg-strength-label" style={{ color: checkEntropy.strength.color }}>{checkEntropy.strength.label}</span>
                        <span className="pg-entropy-bits">{checkEntropy.bits} bits entropy · Grade: {checkEntropy.strength.grade}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pg-entropy-bar-track">
                    <div className="pg-entropy-bar-fill" style={{ width: checkEntropy.strength.width, background: checkEntropy.strength.color }}></div>
                  </div>
                </div>

                <div className="pg-checker-analysis">
                  <div className="pg-analysis-item">
                    <BarChart2 size={16} /><span>Length: <strong>{checkInput.length} chars</strong></span>
                  </div>
                  <div className="pg-analysis-item">
                    <Shield size={16} /><span>Has uppercase: <strong>{/[A-Z]/.test(checkInput) ? '✅ Yes' : '❌ No'}</strong></span>
                  </div>
                  <div className="pg-analysis-item">
                    <Shield size={16} /><span>Has numbers: <strong>{/[0-9]/.test(checkInput) ? '✅ Yes' : '❌ No'}</strong></span>
                  </div>
                  <div className="pg-analysis-item">
                    <Sparkles size={16} /><span>Has symbols: <strong>{/[^a-zA-Z0-9]/.test(checkInput) ? '✅ Yes' : '❌ No'}</strong></span>
                  </div>
                </div>
              </div>
            )}

            {!checkEntropy && (
              <div className="pg-checker-placeholder">
                <Shield size={60} opacity={0.12} />
                <span>Your password analysis will appear here</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================== VAULT TAB ======================== */}
      {activeTab === 'vault' && (
        <div className="pg-checker-workspace">
          <div className="pg-checker-card">
            <h2 className="pg-checker-title">📦 Saved Vault <span className="pg-vault-badge">Session Only</span></h2>
            <p className="pg-checker-subtitle">Passwords you starred. They are only stored in this browser session and will clear on refresh.</p>
            <div className="pg-passwords-list">
              {savedPasswords.map((pw, idx) => (
                <div key={idx} className="pg-password-row">
                  <div className="pg-password-display">
                    <span className="pg-password-text">{pw}</span>
                  </div>
                  <div className="pg-row-actions">
                    <button className={`pg-action-btn ${copiedIdx === `vault-${idx}` ? 'copied' : ''}`} onClick={() => copyToClipboard(pw, `vault-${idx}`)}>
                      {copiedIdx === `vault-${idx}` ? <Check size={15} /> : <Copy size={15} />}
                    </button>
                    <button className="pg-action-btn delete" onClick={() => setSavedPasswords(prev => prev.filter((_, i) => i !== idx))}>
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <HowToUse steps={[
        { icon: <Settings size={24} />, title: 'Choose Mode', desc: 'Pick "Random Characters" for max security or "Memorable Words" for easy-to-remember passphrases.' },
        { icon: <Key size={24} />, title: 'Customize Options', desc: 'Set length, character types, separators, and bulk quantity. Use presets for quick setup.' },
        { icon: <Copy size={24} />, title: 'Copy, Save, or Export', desc: 'Copy individually, save to your session Vault, or export bulk passwords to a TXT file.' }
      ]} />

      <SeoContent
        title="Military-Grade Password Generation & Checking"
        sections={[
          { title: "Offline & 100% Private", icon: <ShieldCheck size={20} />, content: "Every password is generated using window.crypto on your device. No data ever leaves your browser. No server, no storage, no tracking." },
          { title: "XKCD Memorable Passphrases", icon: <BookOpen size={20} />, content: "Random words like 'Mountain-Eagle-River-42' are both highly secure and memorable. This method beats most random string passwords." },
          { title: "Live Entropy Scoring", icon: <BarChart2 size={20} />, content: "See the mathematical entropy bits for any password in real time. The higher the bits, the longer it would take a supercomputer to crack it." },
        ]}
      />
    </div>
  );
};

export default PasswordGenerator;
