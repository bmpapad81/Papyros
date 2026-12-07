// Συγκεντρώνει τα πλήρη κείμενα αδειών των βιβλιοθηκών και γραμματοσειρών που διανέμονται μαζί με το Papyros.
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const PKGS = [
  ['@neutralinojs/lib', 'Neutralinojs (runtime & client library)'],
  ['pdfjs-dist', 'PDF.js'],
  ['@embedpdf/pdfium', 'PDFium (WebAssembly build)'],
  ['@cantoo/pdf-lib', 'pdf-lib'],
  ['@pdf-lib/fontkit', 'fontkit'],
  ['harfbuzzjs', 'HarfBuzz (harfbuzzjs)'],
  ['tesseract.js', 'Tesseract.js'],
  ['tesseract.js-core', 'Tesseract.js core (Tesseract OCR, Leptonica)'],
  ['@tesseract.js-data/eng', 'Tesseract trained data: English'],
  ['@tesseract.js-data/ell', 'Tesseract trained data: Greek'],
  ['docx', 'docx'],
  ['pptxgenjs', 'PptxGenJS'],
  ['fflate', 'fflate'],
  ['@noble/ed25519', 'noble-ed25519 (update signature check)'],
];
const MIT = a => `MIT License\n\nCopyright (c) ${a}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n`;
const LINE = '='.repeat(78);

export function buildNotices() {
  const out = [
    'Papyros - Third-party notices / Άδειες τρίτων',
    'Papyros © 2026 Babis-Marios Papadopoulos (bmousis) includes the following open-source components.',
    'Each component is distributed under its own license, reproduced below.',
    'Microsoft Edge WebView2 is part of Windows and is not redistributed.', '',
  ];
  for (const [pkg, title] of PKGS) {
    const dir = path.join('node_modules', pkg);
    const meta = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const files = fs.readdirSync(dir).filter(f => /^(licen[cs]e|notice|copying)/i.test(f));
    let text = files.map(f => (files.length > 1 ? `--- ${f} ---\n` : '') + fs.readFileSync(path.join(dir, f), 'utf8').trim()).join('\n\n');
    if (!text) {
      const lic = typeof meta.license === 'string' ? meta.license : '';
      const author = typeof meta.author === 'string' ? meta.author : meta.author?.name || title;
      if (/^MIT$/i.test(lic)) text = MIT(author);
      else if (/Apache-2\.0/i.test(lic)) text = 'Licensed under the Apache License, Version 2.0 (see the full text under "Tesseract.js core" above or below).';
      else text = `License: ${lic || 'see package'}`;
    }
    out.push(LINE, `${title} — ${pkg} ${meta.version} (${typeof meta.license === 'string' ? meta.license : ''})`, LINE, text, '');
  }
  const fontDir = 'renderer/fonts';
  const fontLic = [
    ...fs.readdirSync(fontDir).filter(f => /licen[cs]e|ofl/i.test(f)).map(f => path.join(fontDir, f)),
    ...fs.readdirSync(path.join(fontDir, 'sig')).filter(f => /licen[cs]e/i.test(f)).map(f => path.join(fontDir, 'sig', f)),
  ];
  for (const f of fontLic) out.push(LINE, `Font: ${path.basename(f).replace(/[-_](LICENSE|OFL).*$/i, '')}`, LINE, fs.readFileSync(f, 'utf8').trim(), '');
  return out.join('\n').replace(/\r?\n/g, '\r\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) process.stdout.write(buildNotices());
