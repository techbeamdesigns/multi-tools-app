import { Helmet } from 'react-helmet-async';
import { Info } from 'lucide-react';

const AboutUs = () => {
  return (
    <>
      <Helmet>
        <title>About BulkWizards — Unlimited Free Bulk Image & PDF Tools</title>
        <meta name="description" content="Discover BulkWizards, the ultimate professional suite of browser-based utilities designed for speed and unlimited batch processing. No subscriptions, no limits." />
        <meta name="keywords" content="about bulkwizards, unlimited bulk tools, no subscription image tools, free pdf utilities, professional web tools" />
        <link rel="canonical" href="https://bulkwizards.com/about-us" />
      </Helmet>
      
      <div className="legal-page animation-fade-in legal-page-container" style={{ maxWidth: '800px', margin: '40px auto' }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
            <div style={{ background: '#f0fdf4', color: '#16a34a', padding: '15px', borderRadius: '16px' }}><Info size={32} /></div>
            <h1 style={{ fontSize: '2.5rem', color: 'var(--text-primary)', margin: 0 }}>About Us</h1>
         </div>
         
         <div className="legal-content" style={{ color: '#475569', lineHeight: '1.8' }}>
            <p style={{ marginBottom: '20px', fontSize: '1.1rem' }}>Welcome to <strong>BulkWizards</strong>, your all-in-one suite of premium, browser-based utilities.</p>
            
            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>Why We Created BulkWizards</h3>
            <p style={{ marginBottom: '20px' }}>In a world where quick tasks often require downloading bloated software or uploading sensitive files to obscure servers, we saw the need for a better way. BulkWizards was created to provide a centralized hub for all those small but essential daily tasks—like generating bulk certificates, converting obscure image formats, and scanning documents—without compromising your workflow or your privacy.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>Our Mission</h3>
            <p style={{ marginBottom: '20px' }}>Our mission is simple: to build the fastest, most beautiful, and most private set of tools on the internet. We firmly believe that processing power belongs on the client-side. By leveraging modern web technologies like HTML5 Canvas, WebAssembly, and local file APIs, we bring the processing directly to your device.</p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>The Problems We Solve</h3>
            <ul style={{ paddingLeft: '20px', marginBottom: '20px', listStyleType: 'disc' }}>
              <li style={{ marginBottom: '8px' }}><strong>Unlimited Usage:</strong> No more 5-file limits or monthly subscriptions. Convert hundreds of files at once for free.</li>
              <li style={{ marginBottom: '8px' }}><strong>High Performance:</strong> Without server-side queues, our client-side tools execute near-instantly using your own hardware.</li>
              <li style={{ marginBottom: '8px' }}><strong>Zero Setup:</strong> No installations, no sign-ups, and no annoying paywalls for professional-grade work.</li>
              <li style={{ marginBottom: '8px' }}><strong>Privacy First:</strong> Your files never leave your computer. We process everything locally in your browser.</li>
            </ul>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>About the author</h3>
            <p style={{ marginBottom: '20px' }}>
              <strong>Jabir Ibn Basheer</strong> is the author and lead developer behind BulkWizards. A performance- and privacy-first web engineer, Jabir builds fast, client-side tools that avoid server uploads by using modern browser technologies (HTML5 Canvas, WebAssembly and local file APIs). focuses on clean UX, accessibility, and engineering small, reliable utilities people actually use — from bulk certificate generation to image conversion and document scanning.
            </p>
            <p style={{ marginBottom: '20px' }}>
              Connect with Jabir on LinkedIn:{' '}
              <a href="https://in.linkedin.com/in/jabiribnbasheer" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6', textDecoration: 'hover:underline' }}>
                https://in.linkedin.com/in/jabiribnbasheer
              </a>
            </p>

            <h3 style={{ color: 'var(--text-primary)', marginTop: '40px', marginBottom: '15px', fontSize: '1.4rem' }}>Techbeamdesigns</h3>
            <p style={{ marginBottom: '20px' }}>
              <strong>Techbeamdesigns</strong> is a digital development and design firm that provides modern web development, UI/UX design, and custom software solutions for businesses and creators.
            </p>
            <p style={{ marginBottom: '20px' }}>
              If you are looking for custom website or application development, feel free to contact us.
            </p>
            <p style={{ marginBottom: '20px' }}>
              📧 <a href="mailto:techbeamdesigns@gmail.com" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}>techbeamdesigns@gmail.com</a>
            </p>
         </div>
      </div>
    </>
  );
};

export default AboutUs;
