# Barcode Print-Ready PDF Export

The `barcodePrintPDF` module provides high-fidelity, client-side PDF generation for barcodes. Optimized for A4/A3/Letter printing with support for vector (SVG) embedding and raster (PNG) fallbacks.

## Features
- **Vector Preferred**: Uses `svg2pdf.js` to embed barcode paths directly into the PDF for infinite scalability.
- **Precise Layouts**: Millimeter-based calculations for margins, bleeds, gutters, and padding.
- **Automatic Multi-page**: Handles hundreds of barcodes by automatically adding pages as needed.
- **Printer-Ready**: Optional crop marks and bleed areas for professional printing.
- **Local & Private**: Everything runs in the browser. Zero data is uploaded.

## Installation
Ensure you have the following dependencies in your project:
```bash
npm install jspdf svg2pdf.js jsbarcode
```

## API Reference

### `generatePrintReadyPDF(config)`
Returns a `Promise<Blob>` containing the PDF.

**Config Options:**
- `items`: `Array<{id, svg?, pngDataUrl?, value?, type?, label?, copies?}>`
- `page`: `{ format, widthMM?, heightMM?, orientation }` (formats: A4, A3, Letter, Legal, Custom)
- `layout`: `{ mode, rows?, cols?, labelWidthMM?, labelHeightMM?, gutterMM?, paddingMM? }`
- `margins`: `{ marginMM, bleedMM? }`
- `options`: `{ dpi, vectorPreferred, addCropMarks, showHumanReadable, quietZoneMM }`

### `previewFirstPage(config)`
Returns a `Promise<string>` (Blob URL) for visualizing the first page.

### `generateTestPage(item, config)`
Generates a single-page PDF with one large barcode for scanner testing.

## Performance
Generating more than 500 barcodes may be slow. A warning is logged to the console when exceeding this limit. Consider batching your exports if the UI becomes unresponsive.

## Privacy
> This export is generated locally in your browser and is not uploaded anywhere.
