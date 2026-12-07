// Αλλαγή έκδοσης σε όλα τα σημεία: node scripts/set-version.mjs 1.6.0
import fs from 'fs';
const v = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(v || '')) { console.error('Χρήση: npm run version:set -- 1.6.0'); process.exit(1); }
for (const f of ['package.json', 'neutralino.config.json']) {
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.version = v;
  fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n');
}
const lock = 'package-lock.json';
if (fs.existsSync(lock)) {
  const j = JSON.parse(fs.readFileSync(lock, 'utf8'));
  j.version = v; if (j.packages && j.packages['']) j.packages[''].version = v;
  fs.writeFileSync(lock, JSON.stringify(j, null, 2) + '\n');
}
console.log('Έκδοση ' + v + '. Επόμενο βήμα: git commit -am "v' + v + '" && git tag v' + v + ' && git push && git push --tags');
