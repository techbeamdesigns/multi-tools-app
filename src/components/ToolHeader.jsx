import React from 'react';
import { ShieldCheck, Zap, Scissors, Globe, Lock, Cpu } from 'lucide-react';

/**
 * ToolHeader component for premium tool pages
 * @param {Object} props
 * @param {string} props.title - Main heading
 * @param {string} props.description - Tool description
 * @param {string} props.category - 'image', 'generator', or 'pdf'
 * @param {Array} props.features - Optional list of features [{icon, title, desc}]
 */
const ToolHeader = ({ title, description, category = 'image', features = [] }) => {
  const defaultFeatures = [
    { icon: <Zap size={18} />, title: "Lightning Fast", desc: "Process files in milliseconds" },
    { icon: <ShieldCheck size={18} />, title: "100% Secure", desc: "No files ever leave your device" },
    { icon: <Globe size={18} />, title: "Completely Free", desc: "Unlimited use, no registration" }
  ];

  const displayFeatures = features.length > 0 ? features : defaultFeatures;

  return (
    <div className={`tool-header-section th-${category} animation-fade-in`}>
      <div className="tool-header-content">
        <div className="tool-badge-free">100% FREE & UNLIMITED</div>
        <h1>{title}</h1>
        <p className="tool-lead-text">{description}</p>
        
        <div className="tool-features-grid">
          {displayFeatures.map((f, i) => (
            <div key={i} className="tool-feature-card">
              <div className="feature-icon-box">{f.icon}</div>
              <div className="feature-text">
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Dynamic Background Elements */}
      <div className="th-mesh-blob blob-1"></div>
      <div className="th-mesh-blob blob-2"></div>
    </div>
  );
};

export default ToolHeader;
