import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc, 
  increment,
  serverTimestamp 
} from 'firebase/firestore';
import { Loader2, ShieldAlert, Lock, ArrowRight } from 'lucide-react';

const RedirectHandler = () => {
  const { shortCode } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading'); // loading, error, password_required
  const [targetUrl, setTargetUrl] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [storedPassword, setStoredPassword] = useState('');
  const [linkDocId, setLinkDocId] = useState('');

  useEffect(() => {
    const resolveLink = async () => {
      try {
        const q = query(collection(db, 'links'), where('shortCode', '==', shortCode));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          setStatus('error');
          return;
        }

        const linkData = querySnapshot.docs[0].data();
        const docId = querySnapshot.docs[0].id;
        setLinkDocId(docId);

        // Check Expiration
        if (linkData.expiresAt) {
          const expiry = linkData.expiresAt.toDate();
          if (new Date() > expiry) {
            setStatus('expired');
            return;
          }
        }

        // Check Password
        if (linkData.password) {
          setStoredPassword(linkData.password);
          setTargetUrl(linkData.originalUrl);
          setStatus('password_required');
          return;
        }

        // Global link found, proceed to redirect
        performRedirect(linkData.originalUrl, docId);
      } catch (err) {
        console.error(err);
        setStatus('error');
      }
    };

    resolveLink();
  }, [shortCode]);

  const performRedirect = async (url, id) => {
    try {
      // Increment Click Count
      await updateDoc(doc(db, 'links', id), {
        clickCount: increment(1),
        lastClickAt: serverTimestamp()
      });
      
      // Redirect
      window.location.replace(url);
    } catch (e) {
      console.error('Tracking failed', e);
      window.location.replace(url); // Still redirect even if tracking fails
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === storedPassword) {
      performRedirect(targetUrl, linkDocId);
    } else {
      alert('Incorrect password');
    }
  };

  if (status === 'loading') {
    return (
      <div className="redirect-screen">
        <Loader2 className="animate-spin text-accent" size={48} />
        <h2>Routing your request...</h2>
        <p>BulkWizards is checking the destination for security.</p>
        <style>{`
          .redirect-screen {
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 20px;
            color: var(--text-primary);
            background: var(--bg-dashboard);
          }
          .text-accent { color: var(--accent-primary); }
        `}</style>
      </div>
    );
  }

  if (status === 'password_required') {
    return (
      <div className="redirect-screen">
        <div className="password-card glass-card animate-reveal" style={{ padding: '40px', maxWidth: '400px', width: '90%', textAlign: 'center' }}>
          <Lock size={48} className="text-accent" style={{ marginBottom: '20px' }} />
          <h1>Link Protected</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>This link is password protected. Enter the key to proceed.</p>
          
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input 
              type="password" 
              placeholder="Enter link password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              autoFocus
              style={{
                padding: '12px 20px',
                borderRadius: '12px',
                border: '1px solid rgba(0,0,0,0.1)',
                fontSize: '1rem'
              }}
            />
            <button className="btn-shorten-primary" style={{ marginTop: '10px' }}>
              Decrypt & Proceed <ArrowRight size={18} />
            </button>
          </form>
        </div>
        <style>{`
          .redirect-screen { height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--bg-dashboard); }
          .text-accent { color: var(--accent-primary); }
          .btn-shorten-primary {
             display: flex; align-items: center; justify-content: center; gap: 8px;
             background: var(--accent-primary); color: white; border: none; padding: 12px;
             border-radius: 12px; font-weight: 600; cursor: pointer;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="redirect-screen">
      <ShieldAlert size={64} color="#ef4444" />
      <h1>
        {status === 'expired' ? 'Link Expired' : 'Link Not Found'}
      </h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', textAlign: 'center' }}>
        {status === 'expired' 
          ? 'This short link has reached its expiration date and is no longer active.' 
          : 'The short link you followed does not exist or has been deleted.'}
      </p>
      <button onClick={() => navigate('/')} className="btn-shorten-primary" style={{ marginTop: '20px' }}>
         Return to Home
      </button>
      <style>{`
        .redirect-screen { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; background: var(--bg-dashboard); }
        .btn-shorten-primary { background: var(--accent-primary); color: white; border: none; padding: 12px 24px; border-radius: 12px; font-weight: 600; cursor: pointer; }
      `}</style>
    </div>
  );
};

export default RedirectHandler;
