// Φτιάχνει τον εγκαταστάτη Windows (NSIS) και το αρχείο ελέγχου SHA-256.
// Η έκδοση παίρνεται από το package.json. Χρειάζεται το makensis (NSIS) στο PATH ή στη μεταβλητή MAKENSIS.
import { execFileSync } from 'child_process';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { buildNotices } from './notices.mjs';

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const makensis = process.env.MAKENSIS || 'makensis';
fs.mkdirSync('release', { recursive: true });
// Η σελίδα άδειας του NSIS θέλει UTF-16LE με BOM για σωστά ελληνικά
const lic = fs.readFileSync('LICENSE.txt', 'utf8').replace(/\r?\n/g, '\r\n');
fs.writeFileSync('installer/notices.generated.txt', '\ufeff' + buildNotices());
fs.writeFileSync('installer/license.generated.txt', Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(lic, 'utf16le')]));
execFileSync(makensis, ['-V2', `-DVERSION=${version}`, 'papyros.nsi'], { cwd: 'installer', stdio: 'inherit' });
const name = `Papyros-${version}-Setup.exe`;
const file = path.join('release', name);
const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
fs.writeFileSync(file + '.sha256', `${hash}  ${name}\n`);
console.log(`${file}  (${(fs.statSync(file).size / 1048576).toFixed(1)} MB)\nSHA-256 ${hash}`);
