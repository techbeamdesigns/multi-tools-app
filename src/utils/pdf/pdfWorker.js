/**
 * pdfWorker.js
 * Heavy lifting for PDF merge and split using pdf-lib
 */

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

self.onmessage = async (e) => {
  const { type, fileData, options, ranges, combineSelected } = e.data;

  try {
    if (type === 'merge') {
      const mergedPdf = await PDFDocument.create();
      
      for (let i = 0; i < fileData.length; i++) {
        const file = fileData[i];
        self.postMessage({ status: 'progress', progress: Math.round((i / fileData.length) * 100) });

        if (file.type === 'application/pdf') {
          const pdf = await PDFDocument.load(file.data, { ignoreEncryption: true });
          const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          pages.forEach(page => mergedPdf.addPage(page));
        } else if (file.type.startsWith('image/')) {
          // Convert image to PDF page
          const page = mergedPdf.addPage();
          const { width, height } = page.getSize();
          
          let image;
          if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
            image = await mergedPdf.embedJpg(file.data);
          } else if (file.type === 'image/png') {
            image = await mergedPdf.embedPng(file.data);
          }
          
          if (image) {
            const { width: imgW, height: imgH } = image.scale(1);
            const scale = Math.min(width / imgW, height / imgH);
            page.drawImage(image, {
              x: (width - imgW * scale) / 2,
              y: (height - imgH * scale) / 2,
              width: imgW * scale,
              height: imgH * scale,
            });
          }
        }
      }

      // Add page numbers if requested
      if (options.addPageNumbers) {
        const font = await mergedPdf.embedFont(StandardFonts.Helvetica);
        const pages = mergedPdf.getPages();
        pages.forEach((page, idx) => {
          const { width } = page.getSize();
          page.drawText(`${idx + 1}`, {
            x: width / 2 - 5,
            y: 20,
            size: 10,
            font,
            color: rgb(0.5, 0.5, 0.5),
          });
        });
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      self.postMessage({ status: 'success', result: blob });

    } else if (type === 'split') {
      const pdf = await PDFDocument.load(fileData.data, { ignoreEncryption: true });
      const results = [];

      if (ranges === 'everyN') {
        const n = e.data.n || 1;
        const totalPages = pdf.getPageCount();
        for (let i = 0; i < totalPages; i += n) {
          const newPdf = await PDFDocument.create();
          const pIndices = Array.from({ length: Math.min(n, totalPages - i) }, (_, k) => i + k);
          const pages = await newPdf.copyPages(pdf, pIndices);
          pages.forEach(p => newPdf.addPage(p));
          
          const bytes = await newPdf.save();
          const name = `${fileData.name.replace('.pdf', '')}_part_${Math.floor(i/n) + 1}.pdf`;
          results.push({ name, blob: new Blob([bytes], { type: 'application/pdf' }) });
          
          self.postMessage({ status: 'progress', progress: Math.round(((i + n) / totalPages) * 100) });
        }
      } else {
        // Handle ranges like [{from: 1, to: 3}, {from: 5, to: 5}]
        if (combineSelected) {
          const newPdf = await PDFDocument.create();
          const allIndices = [];
          ranges.forEach(r => {
            for (let i = r.from - 1; i < r.to; i++) {
              allIndices.push(i);
            }
          });
          const pages = await newPdf.copyPages(pdf, allIndices);
          pages.forEach(p => newPdf.addPage(p));
          const bytes = await newPdf.save();
          results.push({ 
            name: `${fileData.name.replace('.pdf', '')}_extracted.pdf`, 
            blob: new Blob([bytes], { type: 'application/pdf' }) 
          });
        } else {
          for (let i = 0; i < ranges.length; i++) {
            const r = ranges[i];
            const newPdf = await PDFDocument.create();
            const pIndices = Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from - 1 + k);
            const pages = await newPdf.copyPages(pdf, pIndices);
            pages.forEach(p => newPdf.addPage(p));
            const bytes = await newPdf.save();
            results.push({ 
              name: `${fileData.name.replace('.pdf', '')}_range_${r.from}-${r.to}.pdf`, 
              blob: new Blob([bytes], { type: 'application/pdf' }) 
            });
            self.postMessage({ status: 'progress', progress: Math.round(((i + 1) / ranges.length) * 100) });
          }
        }
      }

      self.postMessage({ status: 'success', result: { files: results } });
    }
  } catch (error) {
    self.postMessage({ status: 'error', error: error.message });
  }
};
