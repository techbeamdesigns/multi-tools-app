import React from 'react';

const SeoContent = ({ title, content, sections = [] }) => {
  return (
    <div className="app-seo-content animation-fade-in" style={{ 
      maxWidth: '760px', 
      margin: '60px auto 80px auto', 
      padding: '0 20px', 
      display: 'flex',
      flexDirection: 'column',
      gap: '40px'
    }}>
      
      {/* Header Area */}
      <div style={{ textAlign: 'center' }}>
        {title && (
          <h2 style={{ 
            color: 'var(--text-primary)', 
            fontSize: '1.8rem', 
            fontWeight: 700,
            marginBottom: '16px',
            lineHeight: '1.3'
          }}>
            {title}
          </h2>
        )}
        
        {content && (
          <p style={{ 
            color: 'var(--text-secondary)', 
            fontSize: '1.05rem', 
            lineHeight: '1.7',
            margin: 0
          }}>
            {content}
          </p>
        )}
      </div>

      {/* Sections Area */}
      {sections.length > 0 && (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '20px'
        }}>
          {sections.map((section, index) => (
            <div key={index} style={{
              background: 'var(--bg-800)',
              padding: '24px 30px',
              borderRadius: '16px',
              border: '1px solid var(--stroke)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={(e) => {
               e.currentTarget.style.transform = 'translateY(-3px)';
               e.currentTarget.style.boxShadow = '0 10px 30px -10px rgba(0,0,0,0.3)';
            }}
            onMouseLeave={(e) => {
               e.currentTarget.style.transform = 'translateY(0)';
               e.currentTarget.style.boxShadow = 'none';
            }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {section.icon ? (
                   <div style={{ 
                      width: '36px', height: '36px', 
                      borderRadius: '10px', 
                      background: 'rgba(99, 102, 241, 0.1)', 
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'var(--accent-primary)'
                   }}>
                      {section.icon}
                   </div>
                ) : (
                   <div style={{ width: '6px', height: '20px', borderRadius: '4px', background: 'var(--accent-primary)' }}></div>
                )}
                <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: 600, margin: 0 }}>
                  {section.title}
                </h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
                {section.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SeoContent;
