import './HowToUse.css';

const HowToUse = ({ steps }) => {
  if (!steps || steps.length === 0) return null;

  return (
    <section className="how-to-use-section">
      {/* Background decorative elements */}
      <div className="htu-bg-glow htu-bg-glow--left" />
      <div className="htu-bg-glow htu-bg-glow--right" />

      <div className="htu-inner">
        {/* Header */}
        <div className="htu-header">
          <span className="htu-label">STEP BY STEP</span>
          <h2 className="htu-title">How to Use This Tool</h2>
          <p className="htu-subtitle">Follow these simple steps — no technical knowledge required.</p>
        </div>

        {/* Steps Grid */}
        <div className="htu-steps-grid" style={{ '--total-steps': steps.length }}>
          {steps.map((step, index) => (
            <div
              key={index}
              className="htu-step-card"
              style={{ '--step-index': index }}
            >
              {/* Connector line between cards (hidden on last) */}
              {index < steps.length - 1 && <div className="htu-connector" />}

              {/* Step number badge */}
              <div className="htu-step-number">
                <span>{String(index + 1).padStart(2, '0')}</span>
              </div>

              {/* Icon */}
              <div className="htu-step-icon">
                {step.icon}
              </div>

              {/* Content */}
              <div className="htu-step-content">
                <h3 className="htu-step-title">{step.title}</h3>
                <p className="htu-step-desc">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowToUse;
