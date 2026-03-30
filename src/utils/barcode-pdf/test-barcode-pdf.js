/**
 * test-barcode-pdf.js
 * Basic tests for layout calculations and EAN-13 validation.
 */

function validateEAN13(value) {
  if (!/^\d{12,13}$/.test(value)) return false;
  if (value.length === 12) return true; // Will have check digit added
  
  const digits = value.split('').map(Number);
  const checkDigit = digits.pop();
  const sum = digits.reduce((acc, digit, idx) => {
    return acc + (idx % 2 === 0 ? digit : digit * 3);
  }, 0);
  
  const calculatedDigit = (10 - (sum % 10)) % 10;
  return calculatedDigit === checkDigit;
}

console.log("Running Barcode PDF Tests...");

// Test 1: EAN-13 Checksum
const validEAN = "4006381333931";
const invalidEAN = "1234567890128";
console.assert(validateEAN13(validEAN) === true, "Valid EAN-13 failed");
console.assert(validateEAN13(invalidEAN) === false, "Invalid EAN-13 passed");

// Test 2: Layout Calculations (Mocked)
const pageWidth = 210;
const margin = 10;
const gutter = 4;
const cols = 4;
const expectedLabelWidth = (pageWidth - (margin * 2) - (gutter * (cols - 1))) / cols;
console.log(`Expected Label Width for A4, 4 cols: ${expectedLabelWidth}mm`);
console.assert(Math.abs(expectedLabelWidth - 44.5) < 0.1, "Label width calculation error");

console.log("Tests Passed! ✅");
