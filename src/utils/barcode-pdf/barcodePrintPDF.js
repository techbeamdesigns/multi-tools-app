/**
 * barcodePrintPDF.js
 * ES module for generating print-ready barcode PDFs.
 * Handles layout, vector/raster rendering, and multi-page output.
 */

import { jsPDF } from 'jspdf';
import { svg2pdf } from 'svg2pdf.js';
import JsBarcode from 'jsbarcode';

/**
 * Generates a print-ready PDF with barcodes arranged in a grid.
 * @param {Object} config - Configuration object
 * @returns {Promise<Blob>}
 */
export async function generatePrintReadyPDF({
  items,
  page = { format: 'A4', orientation: 'portrait' },
  layout = { mode: 'rowsCols', rows: 8, cols: 4, gutterMM: 4, paddingMM: 2 },
  margins = { marginMM: 10, bleedMM: 0 },
  options = { dpi: 300, vectorPreferred: true, addCropMarks: false, showHumanReadable: true, quietZoneMM: 2 }
}) {
  const { format, orientation, widthMM: customWidth, heightMM: customHeight } = page;
  const { mode, rows, cols, labelWidthMM, labelHeightMM, gutterMM, paddingMM } = layout;
  const { marginMM, bleedMM = 0 } = margins;
  const { dpi = 300, vectorPreferred = true, addCropMarks = false, showHumanReadable = true } = options;

  // 1. Expand items by copies
  const expandedItems = [];
  items.forEach(item => {
    const count = item.copies || 1;
    for (let i = 0; i < count; i++) {
        expandedItems.push({...item});
    }
  });

  if (expandedItems.length > 500) {
    console.warn("Large export: generating more than 500 barcodes may be slow. Consider batching or using server fallback.");
  }

  // 2. Initialize PDF
  // Note: bleedMM adds extra space to the artboard if addCropMarks is true
  const actualBleed = addCropMarks ? bleedMM : 0;
  const pdfFormat = format === 'Custom' ? [customWidth + (actualBleed * 2), customHeight + (actualBleed * 2)] : format;
  
  const doc = new jsPDF({
    orientation: orientation,
    unit: 'mm',
    format: pdfFormat,
    putOnlyUsedFonts: true
  });

  // Calculate actual page dimensions in mm (including bleed if applicable)
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Usable area (excluding margins and bleed)
  const usableWidth = (format === 'Custom' ? customWidth : pageWidth - (actualBleed * 2)) - (marginMM * 2);
  const usableHeight = (format === 'Custom' ? customHeight : pageHeight - (actualBleed * 2)) - (marginMM * 2);

  // 3. Calculate Layout
  let finalLabelWidth, finalLabelHeight, finalRows, finalCols;

  if (mode === 'rowsCols') {
    finalRows = rows;
    finalCols = cols;
    finalLabelWidth = (usableWidth - (gutterMM * (cols - 1))) / cols;
    finalLabelHeight = (usableHeight - (gutterMM * (rows - 1))) / rows;
  } else if (mode === 'labelSize') {
    finalLabelWidth = labelWidthMM;
    finalLabelHeight = labelHeightMM;
    finalCols = Math.floor((usableWidth + gutterMM) / (labelWidthMM + gutterMM));
    finalRows = Math.floor((usableHeight + gutterMM) / (labelHeightMM + gutterMM));
  } else {
    // Template mode (Simplified example with one preset)
    // In a real app, this would look up a dictionary of Avery templates
    finalLabelWidth = 63.5;
    finalLabelHeight = 33.9;
    finalCols = 3;
    finalRows = 7;
  }

  const itemsPerPage = finalRows * finalCols;
  const totalPages = Math.ceil(expandedItems.length / itemsPerPage);

  // 4. Barcode Generation/Processing
  for (let p = 0; p < totalPages; p++) {
    if (p > 0) doc.addPage(pdfFormat, orientation);

    // Draw Crop Marks if enabled
    if (addCropMarks && bleedMM > 0) {
        drawCropMarks(doc, pageWidth, pageHeight, bleedMM);
    }

    const pageStartIdx = p * itemsPerPage;
    const pageEndIdx = Math.min(pageStartIdx + itemsPerPage, expandedItems.length);

    for (let i = pageStartIdx; i < pageEndIdx; i++) {
        const itemIdx = i - pageStartIdx;
        const col = itemIdx % finalCols;
        const row = Math.floor(itemIdx / finalCols);

        const x = actualBleed + marginMM + (col * (finalLabelWidth + gutterMM));
        const y = actualBleed + marginMM + (row * (finalLabelHeight + gutterMM));

        await renderBarcode(doc, expandedItems[i], {
            x, y, 
            width: finalLabelWidth, 
            height: finalLabelHeight,
            padding: paddingMM,
            vectorPreferred,
            showHumanReadable,
            options
        });
    }
  }

  return doc.output('blob');
}

/**
 * Preview the first page of the PDF.
 */
export async function previewFirstPage(config) {
    const blob = await generatePrintReadyPDF({
        ...config,
        items: config.items.slice(0, (config.layout.rows * config.layout.cols) || 20)
    });
    // Converting PDF blob to image is tricky client-side without pdf.js
    // For preview, we'll return the blob URL and let the UI handle it (e.g. in an iframe or object)
    return URL.createObjectURL(blob);
}

/**
 * Generate a single-page test PDF.
 */
export async function generateTestPage(item, config) {
    return generatePrintReadyPDF({
        ...config,
        items: [item],
        layout: { mode: 'rowsCols', rows: 1, cols: 1, gutterMM: 0, paddingMM: 10 }
    });
}

// Helper: Render a single barcode into the PDF
async function renderBarcode(doc, item, { x, y, width, height, padding, vectorPreferred, showHumanReadable, options }) {
    const innerX = x + padding;
    const innerY = y + padding;
    const innerWidth = width - (padding * 2);
    const innerHeight = height - (padding * 2);

    let svgString = item.svg;

    // If only value/type provided, generate SVG string using JsBarcode
    if (!svgString && item.value && item.type) {
        const tempSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        JsBarcode(tempSvg, item.value, {
            format: item.type,
            displayValue: showHumanReadable,
            margin: options.quietZoneMM || 0,
            lineColor: '#000000',
            background: '#ffffff',
            width: 2,
            height: 100
        });
        svgString = new XMLSerializer().serializeToString(tempSvg);
    }

    if (vectorPreferred && svgString) {
        try {
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(svgString, "image/svg+xml");
            const element = svgDoc.documentElement;
            
            await svg2pdf(element, doc, {
                x: innerX,
                y: innerY,
                width: innerWidth,
                height: innerHeight
            });
            return;
        } catch (e) {
            console.error("Vector rendering failed, falling back to raster:", e);
        }
    }

    // Raster Fallback (SVG -> Canvas -> PNG -> PDF)
    // Or if PNG provided directly
    const imgData = item.pngDataUrl || await svgToDataUrl(svgString, innerWidth, innerHeight, options.dpi);
    doc.addImage(imgData, 'PNG', innerX, innerY, innerWidth, innerHeight);
}

async function svgToDataUrl(svgString, mmWidth, mmHeight, dpi) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const scale = dpi / 25.4; // pixels per mm
        
        canvas.width = mmWidth * scale;
        canvas.height = mmHeight * scale;
        
        const img = new Image();
        const svgBlob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
        const url = URL.createObjectURL(svgBlob);
        
        img.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/png'));
        };
        img.src = url;
    });
}

function drawCropMarks(doc, pageW, pageH, bleed) {
    const length = 5; // mm
    doc.setLineWidth(0.1);
    doc.setDrawColor(0);

    // Top Left
    doc.line(bleed, 0, bleed, length); // vertical
    doc.line(0, bleed, length, bleed); // horizontal

    // Top Right
    doc.line(pageW - bleed, 0, pageW - bleed, length);
    doc.line(pageW, bleed, pageW - length, bleed);

    // Bottom Left
    doc.line(bleed, pageH, bleed, pageH - length);
    doc.line(0, pageH - bleed, length, pageH - bleed);

    // Bottom Right
    doc.line(pageW - bleed, pageH, pageW - bleed, pageH - length);
    doc.line(pageW, pageH - bleed, pageW - length, pageH - bleed);
}
