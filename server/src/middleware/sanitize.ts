/**
 * Security and sanitization utilities
 */

/**
 * Escapes characters that can trigger CSV formula injection in spreadsheet software
 * (Excel, LibreOffice, Google Sheets). Targets: =, +, -, @, \t, \r
 */
export function sanitizeCsvCell(value: any): string {
  if (value === null || value === undefined) {
    return '';
  }
  let str = String(value).trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    // Prepend single quote to neutralize formula execution
    str = `'${str}`;
  }
  // Escape embedded quotes
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Strips script tags and basic XSS vectors
 */
export function sanitizeString(input: string | undefined | null): string {
  if (!input) return '';
  return input
    .replace(/[<>]/g, '')
    .trim();
}
