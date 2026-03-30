import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './components/ThemeContext';
import Layout from './components/Layout';
import AuthModal from './components/AuthModal';
import Dashboard from './pages/Dashboard';
import JpgToPng from './pages/JpgToPng';
import PdfToJpg from './pages/PdfToJpg';
import ImageCompressor from './pages/ImageCompressor';
import PngToJpg from './pages/PngToJpg';
import ResizeImage from './pages/ResizeImage';
import CompressPdf from './pages/CompressPdf';
import QrGenerator from './pages/QrGenerator';
import BarcodeGenerator from './pages/BarcodeGenerator';
import PasswordGenerator from './pages/PasswordGenerator';
import CertificateGenerator from './pages/CertificateGenerator';
import ImageToPdf from './pages/ImageToPdf';
import WebpToPng from './pages/WebpToPng';
import HeicToJpg from './pages/HeicToJpg';
import DocumentScanner from './pages/DocumentScanner';
import ImagePrintSheet from './pages/ImagePrintSheet';
import MergePdf from './pages/MergePdf';
import SplitPdf from './pages/SplitPdf';
import ImageCropper from './pages/ImageCropper';
import BulkBackgroundRemoval from './pages/BulkBackgroundRemoval';
import FaceBlurTool from './pages/FaceBlurTool';
import UrlShortener from './pages/UrlShortener';
import RedirectHandler from './pages/RedirectHandler';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';
import AboutUs from './pages/AboutUs';
import ContactUs from './pages/ContactUs';
import UserDashboard from './pages/UserDashboard';
import HelpCenter from './pages/HelpCenter';

function ScrollToTop() {
  const { pathname } = useLocation();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  
  return null;
}

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AuthModal />
        <Router>
          <ScrollToTop />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<UserDashboard />} />
            
            {/* Standardized SEO Optimized Routes */}
            <Route path="convert-jpg-to-png-free-online" element={<JpgToPng />} />
            <Route path="convert-png-to-jpg-free-online" element={<PngToJpg />} />
            <Route path="compress-image-size-bulk-online-free" element={<ImageCompressor />} />
            <Route path="resize-image-bulk-online-free-tool" element={<ResizeImage />} />
            <Route path="convert-pdf-to-jpg-images-online-free" element={<PdfToJpg />} />
            <Route path="compress-pdf-file-size-free-online" element={<CompressPdf />} />
            <Route path="custom-qr-code-generator-free-online" element={<QrGenerator />} />
            <Route path="bulk-barcode-generator-online-free" element={<BarcodeGenerator />} />
            <Route path="strong-password-generator-online-free" element={<PasswordGenerator />} />
            <Route path="bulk-certificate-generator-free-online" element={<CertificateGenerator />} />
            <Route path="convert-images-to-pdf-bulk-online-free" element={<ImageToPdf />} />
            <Route path="convert-webp-to-png-lossless-free" element={<WebpToPng />} />
            <Route path="convert-heic-to-jpg-iphone-free" element={<HeicToJpg />} />
            <Route path="free-ocr-document-scanner-online-ai" element={<DocumentScanner />} />
            <Route path="bulk-image-print-sheet-generator-free" element={<ImagePrintSheet />} />
            <Route path="merge-multiple-pdf-files-online-free" element={<MergePdf />} />
            <Route path="split-pdf-pages-online-free-tool" element={<SplitPdf />} />
            <Route path="precision-image-cropper-online-free" element={<ImageCropper />} />
            <Route path="bulk-background-remover-ai-free" element={<BulkBackgroundRemoval />} />
            <Route path="face-blur-privacy-tool-online" element={<FaceBlurTool />} />
            <Route path="advanced-free-url-shortener-with-bulk-api" element={<UrlShortener />} />
            
            {/* Legacy Redirects (301 Style Management) */}
            <Route path="jpg-to-png" element={<Navigate to="/convert-jpg-to-png-free-online" replace />} />
            <Route path="png-to-jpg" element={<Navigate to="/convert-png-to-jpg-free-online" replace />} />
            <Route path="image-compressor" element={<Navigate to="/compress-image-size-bulk-online-free" replace />} />
            <Route path="compress-image-size-without-losing-quality" element={<Navigate to="/compress-image-size-bulk-online-free" replace />} />
            <Route path="resize-image" element={<Navigate to="/resize-image-bulk-online-free-tool" replace />} />
            <Route path="resize-image-online-free-tool" element={<Navigate to="/resize-image-bulk-online-free-tool" replace />} />
            <Route path="pdf-to-jpg" element={<Navigate to="/convert-pdf-to-jpg-images-online-free" replace />} />
            <Route path="convert-pdf-to-jpg-images-online" element={<Navigate to="/convert-pdf-to-jpg-images-online-free" replace />} />
            <Route path="compress-pdf" element={<Navigate to="/compress-pdf-file-size-free-online" replace />} />
            <Route path="qr-generator" element={<Navigate to="/custom-qr-code-generator-free-online" replace />} />
            <Route path="barcode-generator" element={<Navigate to="/bulk-barcode-generator-online-free" replace />} />
            <Route path="password-generator" element={<Navigate to="/strong-password-generator-online-free" replace />} />
            <Route path="secure-bulk-password-generator-tool" element={<Navigate to="/strong-password-generator-online-free" replace />} />
            <Route path="certificate-generator" element={<Navigate to="/bulk-certificate-generator-free-online" replace />} />
            <Route path="bulk-certificate-generator-from-csv-data" element={<Navigate to="/bulk-certificate-generator-free-online" replace />} />
            <Route path="image-to-pdf" element={<Navigate to="/convert-images-to-pdf-bulk-online-free" replace />} />
            <Route path="convert-multiple-images-to-pdf-bulk" element={<Navigate to="/convert-images-to-pdf-bulk-online-free" replace />} />
            <Route path="webp-to-png" element={<Navigate to="/convert-webp-to-png-lossless-free" replace />} />
            <Route path="convert-webp-to-png-lossless" element={<Navigate to="/convert-webp-to-png-lossless-free" replace />} />
            <Route path="heic-to-jpg" element={<Navigate to="/convert-heic-to-jpg-iphone-free" replace />} />
            <Route path="convert-heic-to-jpg-iphone-photos" element={<Navigate to="/convert-heic-to-jpg-iphone-free" replace />} />
            <Route path="document-scanner" element={<Navigate to="/free-ocr-document-scanner-online-ai" replace />} />
            <Route path="image-print-sheet" element={<Navigate to="/bulk-image-print-sheet-generator-free" replace />} />
            <Route path="bulk-image-print-sheet-generator" element={<Navigate to="/bulk-image-print-sheet-generator-free" replace />} />
            <Route path="merge-pdf" element={<Navigate to="/merge-multiple-pdf-files-online-free" replace />} />
            <Route path="split-pdf" element={<Navigate to="/split-pdf-pages-online-free-tool" replace />} />
            <Route path="image-cropper" element={<Navigate to="/precision-image-cropper-online-free" replace />} />
            <Route path="precision-image-cropper-online-tool" element={<Navigate to="/precision-image-cropper-online-free" replace />} />
            <Route path="bulk-bg-removal" element={<Navigate to="/bulk-background-remover-ai-free" replace />} />
            <Route path="remove-background-from-image-free-online" element={<Navigate to="/bulk-background-remover-ai-free" replace />} />
            <Route path="face-blur" element={<Navigate to="/face-blur-privacy-tool-online" replace />} />
            <Route path="ai-powered-face-blurring-and-privacy-tool" element={<Navigate to="/face-blur-privacy-tool-online" replace />} />
            <Route path="free-url-shortener" element={<Navigate to="/advanced-free-url-shortener-with-bulk-api" replace />} />

            <Route path="/help" element={<HelpCenter />} />
            <Route path="/:shortCode" element={<RedirectHandler />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="terms-conditions" element={<TermsConditions />} />
            <Route path="about-us" element={<AboutUs />} />
            <Route path="contact" element={<ContactUs />} />
          </Route>
        </Routes>
        </Router>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
