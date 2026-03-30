/**
 * pdfTools.js
 * Client-side PDF utility module using pdf-lib and pdf.js
 */

import * as pdfjsLib from 'pdfjs-dist';

// Set worker source for pdf.js (using unpkg as primary as cdnjs sometimes has issue with dynamic ESM imports)
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

/**
 * Estimates memory usage for a list of files.
 * @param {File[]} files 
 * @returns {Object} { estimatedMB }
 */
export const estimateMemoryUsage = (files) => {
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);
  const estimatedMB = Math.round((totalSize / (1024 * 1024)) * 1.5); // Rough multiplier for extraction/processing
  return { estimatedMB };
};

/**
 * Generates thumbnails for a PDF file.
 * @param {File} file 
 * @param {Object} options { maxScale, pages }
 * @returns {Promise<string[]>} Array of Data URLs
 */
export const getThumbnails = async (file, { maxScale = 0.5, pages = null, password = null } = {}) => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const typedArray = new Uint8Array(arrayBuffer);
    
    const loadingTask = pdfjsLib.getDocument({ 
      data: typedArray,
      password: password,
      useWorkerFetch: true,
      stopAtErrors: false,
      isEvalSupported: false,
      cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
      cMapPacked: true,
    });
    
    const pdf = await loadingTask.promise;
    const thumbnails = [];
    const totalPages = pdf.numPages;
    const targetPages = pages || Array.from({ length: totalPages }, (_, i) => i + 1);
    
    for (const pageNum of targetPages) {
      if (pageNum < 1 || pageNum > totalPages) continue;
      
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: maxScale });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      // Clear with white background
      context.fillStyle = 'white';
      context.fillRect(0, 0, canvas.width, canvas.height);
      
      await page.render({ canvasContext: context, viewport }).promise;
      thumbnails.push(canvas.toDataURL('image/jpeg', 0.8));
      
      // Cleanup to prevent memory leaks
      canvas.width = 0;
      canvas.height = 0;
    }
    
    return thumbnails;
  } catch (err) {
    console.error("PDF Thumbnail Generation Error:", err);
    throw err;
  }
};

/**
 * Communicates with the WebWorker for heavy PDF tasks.
 */
const runInWorker = (type, data, onProgress, signal) => {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./pdfWorker.js', import.meta.url), { type: 'module' });
    
    if (signal) {
      signal.addEventListener('abort', () => {
        worker.terminate();
        reject(new DOMException('Operation aborted', 'AbortError'));
      });
    }

    worker.onmessage = (e) => {
      const { status, progress, result, error } = e.data;
      if (status === 'progress' && onProgress) {
        onProgress(progress);
      } else if (status === 'success') {
        worker.terminate();
        resolve(result);
      } else if (status === 'error') {
        worker.terminate();
        reject(new Error(error));
      }
    };

    worker.onerror = (e) => {
      worker.terminate();
      reject(e);
    };

    worker.postMessage({ type, ...data });
  });
};

/**
 * Merge multiple PDF/Image files into one.
 */
export const mergeFiles = async ({ files, options = {}, onProgress, signal }) => {
  // We'll pass file objects or their array buffers to the worker
  const fileData = await Promise.all(files.map(async f => ({
    name: f.name,
    type: f.type,
    data: await f.arrayBuffer()
  })));

  return runInWorker('merge', { fileData, options }, onProgress, signal);
};

/**
 * Split a PDF file.
 */
export const splitFile = async ({ file, ranges, combineSelected = true, onProgress, signal }) => {
  const fileData = {
    name: file.name,
    type: file.type,
    data: await file.arrayBuffer()
  };

  return runInWorker('split', { fileData, ranges, combineSelected }, onProgress, signal);
};
