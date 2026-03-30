import { Helmet } from 'react-helmet-async';
import { Mail, Clock, MapPin, Send } from 'lucide-react';

const ContactUs = () => {
  return (
    <>
      <Helmet>
        <title>Contact BulkWizards — Expert Support for Your Online Tools</title>
        <meta name="description" content="Get in touch with the BulkWizards team for support, feedback, or business inquiries. We are committed to providing professional assistance for our tool suite." />
        <meta name="keywords" content="contact bulkwizards, online tools support, techbeamdesigns contact, tool feedback, business inquiries" />
        <link rel="canonical" href="https://bulkwizards.com/contact" />
      </Helmet>
      
      <div className="legal-page animation-fade-in legal-page-container" style={{ maxWidth: '1000px', margin: '40px auto', background: 'none', boxShadow: 'none', padding: '0' }}>
         
         <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <h1 style={{ fontSize: '3rem', color: 'var(--text-primary)', marginBottom: '15px' }}>Get in Touch</h1>
            <p style={{ color: '#475569', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
               Whether you have a question about our tools, need support, or just want to say hello, our team is ready to answer all your questions.
            </p>
         </div>

         <div className="contact-grid">
            
            {/* Contact Details Column */}
            <div style={{ background: 'white', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-sm)' }}>
               <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '30px' }}>Contact Information</h3>
               
               <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                  <div style={{ background: '#fef2f2', color: 'var(--error)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                     <Mail size={24} />
                  </div>
                  <div>
                     <h4 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '5px' }}>Email Us</h4>
                     <p style={{ color: '#475569', marginBottom: '5px' }}>Our primary communication channel for support and queries.</p>
                     <a href="mailto:techbeamdesigns@gmail.com" style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none' }}>techbeamdesigns@gmail.com</a>
                  </div>
               </div>

               <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
                  <div style={{ background: '#f0fdf4', color: 'var(--success)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                     <Clock size={24} />
                  </div>
                  <div>
                     <h4 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '5px' }}>Response Time</h4>
                     <p style={{ color: '#475569' }}>We aim to respond to all inquiries within <strong>24-48 business hours</strong>.</p>
                  </div>
               </div>

               <div style={{ display: 'flex', gap: '20px' }}>
                  <div style={{ background: '#fffbeb', color: 'var(--warning)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                     <MapPin size={24} />
                  </div>
                  <div>
                     <h4 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '5px' }}>Location</h4>
                     <p style={{ color: '#475569' }}>Made with ❤️ from Kerala 🌴</p>
                  </div>
               </div>
            </div>

            {/* Email Form Column */}
            <div style={{ background: 'white', padding: '40px', borderRadius: '24px', boxShadow: 'var(--shadow-sm)' }}>
               <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', marginBottom: '30px' }}>Send us a Message</h3>
               
               <form onSubmit={(e) => { e.preventDefault(); window.location.href = "mailto:techbeamdesigns@gmail.com"; }}>
                  <div style={{ marginBottom: '20px' }}>
                     <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>Full Name</label>
                     <input type="text" placeholder="John Doe" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--stroke)', outline: 'none', background: 'var(--bg-800)' }} required />
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                     <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>Email Address</label>
                     <input type="email" placeholder="john@example.com" style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--stroke)', outline: 'none', background: 'var(--bg-800)' }} required />
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                     <label style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>Message</label>
                     <textarea placeholder="How can we help you?" rows={5} style={{ width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--stroke)', outline: 'none', background: 'var(--bg-800)', resize: 'vertical' }} required></textarea>
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1.05rem', marginTop: '10px' }}>
                     <Send size={18} /> Send Message
                  </button>
               </form>
            </div>

         </div>

      </div>
    </>
  );
};

export default ContactUs;
