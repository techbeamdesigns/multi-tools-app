import { Helmet } from 'react-helmet-async';
import { FileText } from 'lucide-react';

const TermsConditions = () => {
  return (
    <>
      <Helmet>
        <title>Terms & Conditions — BulkWizards | Usage Policy & Rules</title>
        <meta name="description" content="Read the BulkWizards Terms and Conditions. Our usage policy ensures fair, legal, and safe access to all our free online tools." />
        <meta name="keywords" content="terms and conditions, usage policy, bulkwizards terms, service rules" />
        <link rel="canonical" href="https://bulkwizards.com/terms-conditions" />
      </Helmet>
      
      <div className="legal-page animation-fade-in legal-page-container" style={{ maxWidth: '800px', margin: '40px auto' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
            <div style={{ background: '#fdf4ff', color: '#c026d3', padding: '15px', borderRadius: '16px' }}><FileText size={32} /></div>
            <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', margin: 0 }}>Terms & Conditions</h1>
         </div>
         
         <div className="legal-content" style={{ color: '#475569', lineHeight: '1.8' }}>
            <p style={{ marginBottom: '20px' }}><strong>Last Updated: {new Date().toLocaleDateString()}</strong></p>
            <p style={{ marginBottom: '20px' }}>Welcome to BulkWizards. By accessing and using our tools, you agree to comply with and be bound by the following terms and conditions.</p>
            
            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>1. Acceptable Use</h3>
            <p style={{ marginBottom: '15px' }}>You agree to use our tools only for lawful purposes. You are strictly prohibited from:</p>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', listStyleType: 'disc' }}>
              <li style={{ marginBottom: '8px' }}>Uploading, processing, or generating any illegal, defamatory, or malicious content.</li>
              <li style={{ marginBottom: '8px' }}>Using our tools to infringe on the intellectual property rights of others.</li>
              <li style={{ marginBottom: '8px' }}>Attempting to bypass strictly enforced file size limits or abusing our infrastructure.</li>
            </ul>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>2. Provision of Tools "As-Is"</h3>
            <p style={{ marginBottom: '20px' }}>All tools and services provided by BulkWizards are delivered on an "as-is" and "as available" basis. While we strive for accuracy and reliability, we make no warranties, expressed or implied, regarding the continuous functionality, exactness of outputs, or suitability for a particular purpose.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>3. Limitation of Liability</h3>
            <p style={{ marginBottom: '20px' }}>BulkWizards and its operators bear <strong>no responsibility for any file loss, data corruption, or business interruption</strong> resulting from the use of our tools. Users are solely responsible for ensuring they have appropriate backups of any files they upload or convert.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>4. Rate Limiting and File Sizes</h3>
            <p style={{ marginBottom: '20px' }}>To ensure fair access to all users, we may implement active limits on file sizes and the number of conversion tasks you can run within a given timeframe.</p>
            
            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>5. Modifications</h3>
            <p style={{ marginBottom: '20px' }}>We reserve the right to revise these Terms & Conditions at any time without prior notice. By using this website, you agree to be bound by the then-current version of these Terms.</p>
         </div>
      </div>
    </>
  );
};

export default TermsConditions;
