import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
// Lazy loaded heavy dependency
let removeBackground = null;

const BackgroundRemovalContext = createContext();

export const BackgroundRemovalProvider = ({ children }) => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | previewing | processing | completed | error
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [processedBlobs, setProcessedBlobs] = useState([]);
  const [currentFile, setCurrentFile] = useState('');
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const abortRef = useRef(false);

  const startJob = useCallback((newFiles) => {
    abortRef.current = false;
    setFiles(newFiles);
    setStatus('previewing');
    setProcessedBlobs([]);
    setResults(null);
    setProgress(0);

    // Generate previews for first 5 images
    const initialPreviews = newFiles.slice(0, 5).map(file => ({
      name: file.name,
      original: URL.createObjectURL(file),
      processed: null,
      status: 'pending'
    }));
    setPreviews(initialPreviews);
  }, []);

  const processBatch = useCallback(async () => {
    setStatus('processing');
    setProgress(0);
    setProcessedBlobs([]);
    setCurrentFileIndex(0);

    const outputBlobs = [];

    for (let i = 0; i < files.length; i++) {
      if (abortRef.current) break;

      const file = files[i];
      setCurrentFile(file.name);
      setCurrentFileIndex(i + 1);

      // Show progress based on how many files are done out of total
      setProgress(Math.round((i / files.length) * 100));

      try {
        if (!removeBackground) {
          const module = await import('@imgly/background-removal');
          removeBackground = module.removeBackground;
        }
        const blob = await removeBackground(file);

        // blob is already a Blob (PNG with transparency)
        outputBlobs.push({ name: file.name.replace(/\.[^/.]+$/, '') + '_nobg.png', blob });
      } catch (err) {
        console.error(`Failed to process ${file.name}:`, err);
        outputBlobs.push({ name: file.name, blob: null, error: err.message });
      }
    }

    if (!abortRef.current) {
      setProcessedBlobs(outputBlobs);
      setProgress(100);
      setStatus('completed');
      setResults({
        summary: {
          processed: files.length,
          succeeded: outputBlobs.filter(b => b.blob !== null).length,
          failed: outputBlobs.filter(b => b.blob === null).length,
        },
        blobs: outputBlobs,
      });
      setCurrentFile('');
    }
  }, [files]);

  const resetJob = useCallback(() => {
    abortRef.current = true;
    setFiles([]);
    setPreviews([]);
    setStatus('idle');
    setProgress(0);
    setResults(null);
    setProcessedBlobs([]);
    setCurrentFile('');
    setCurrentFileIndex(0);
  }, []);

  const value = {
    files,
    previews,
    status,
    progress,
    results,
    processedBlobs,
    currentFile,
    currentFileIndex,
    startJob,
    processBatch,
    resetJob,
  };

  return (
    <BackgroundRemovalContext.Provider value={value}>
      {children}
    </BackgroundRemovalContext.Provider>
  );
};

export const useBackgroundRemoval = () => {
  const context = useContext(BackgroundRemovalContext);
  if (!context) {
    throw new Error('useBackgroundRemoval must be used within a BackgroundRemovalProvider');
  }
  return context;
};
