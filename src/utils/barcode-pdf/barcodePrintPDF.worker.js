/**
 * barcodePrintPDF.worker.js
 * WebWorker for handling heavy processing tasks for barcode PDF generation.
 */

self.onmessage = async (e) => {
  const { type, payload } = e.data;

  if (type === 'EXPAND_ITEMS') {
    const { items } = payload;
    const expanded = [];
    items.forEach(item => {
      const count = item.copies || 1;
      for (let i = 0; i < count; i++) {
        expanded.push({ ...item });
      }
    });
    self.postMessage({ type: 'EXPANDED_ITEMS', payload: { expanded } });
  }

  // Future: Add Canvg logic here for SVG -> PNG rasterization in worker
  // This requires canvg as a dependency and shims for DOM-like objects.
};
