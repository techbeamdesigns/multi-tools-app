import { Helmet } from 'react-helmet-async';
import { Shield } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — BulkWizards | Data Security & Privacy First</title>
        <meta name="description" content="BulkWizards Privacy Policy: We prioritize your security. All processing is 100% local, ensuring your files and data never leave your device." />
        <meta name="keywords" content="privacy policy, data security online tools, local file processing, bulkwizards privacy" />
        <link rel="canonical" href="https://bulkwizards.com/privacy-policy" />
      </Helmet>
      
      <div className="legal-page animation-fade-in legal-page-container" style={{ maxWidth: '800px', margin: '40px auto' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
            <div style={{ background: '#eff6ff', color: '#3b82f6', padding: '15px', borderRadius: '16px' }}><Shield size={32} /></div>
            <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', margin: 0 }}>Privacy Policy</h1>
         </div>
         
         <div className="legal-content" style={{ color: '#475569', lineHeight: '1.8' }}>
            <p style={{ marginBottom: '20px' }}><strong>Last Updated: {new Date().toLocaleDateString()}</strong></p>
            <p style={{ marginBottom: '20px' }}>At BulkWizards, your privacy and data security are our top priorities. This Privacy Policy explains how we handle your information and uploaded files.</p>
            
            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>1. How We Handle Your Files</h3>
            <p style={{ marginBottom: '10px' }}>BulkWizards is built with privacy in mind.</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', listStyleType: 'disc' }}>
              <li style={{ marginBottom: '8px' }}><strong>Local Processing:</strong> The majority of our tools, including our generators, image compressors, and OCR scanners, operate <strong>entirely locally within your browser</strong>. Your files never leave your device.</li>
              <li style={{ marginBottom: '8px' }}><strong>Temporary Uploads:</strong> For the few tools that may require server-side computing, any files uploaded are strictly temporary.</li>
              <li style={{ marginBottom: '8px' }}><strong>Auto-Deletion:</strong> All uploaded files and generated results on our servers are instantly and permanently <strong>auto-deleted</strong> within minutes of processing. We do not store, view, or share your files.</li>
            </ul>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>2. Cookies Usage</h3>
            <p style={{ marginBottom: '20px' }}>We use cookies to improve your browsing experience. Cookies are small data files stored on your device that help our website function properly and remember your preferences.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>3. Analytics Tracking</h3>
            <p style={{ marginBottom: '20px' }}>We use analytics tools to understand how users interact with our website to improve our performance. These tools collect anonymized data such as your hardware specifications, browser type, and interaction metrics.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>4. Ad Networks and Google AdSense</h3>
            <p style={{ marginBottom: '15px' }}>We use third-party advertising companies, such as Google AdSense, to serve ads when you visit our website. These companies may use cookies, including the Google DoubleClick cookie, to track your prior visits to our website and other websites in order to provide advertisements about goods and services of interest to you.</p>
            <p style={{ marginBottom: '20px' }}>You can learn more about how Google uses information from sites or apps that use their services by visiting <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6', textDecoration: 'underline' }}>Google's Privacy & Terms</a>.</p>
            
            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>5. Contact Us</h3>
            <p style={{ marginBottom: '20px' }}>If you have any questions about this Privacy Policy, please contact us at <strong>techbeamdesigns@gmail.com</strong>.</p>
         </div>
      </div>
    </>
  );
};

export default PrivacyPolicy;
