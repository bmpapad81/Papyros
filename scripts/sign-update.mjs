// Υπογράφει τον εγκαταστάτη με το ιδιωτικό κλειδί Ed25519 (μεταβλητή PAPYROS_UPDATE_KEY, μορφή PEM).
// Το πρόγραμμα δέχεται μόνο ενημερώσεις με έγκυρη υπογραφή.
import crypto from 'crypto';
import fs from 'fs';

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const file = `release/Papyros-${version}-Setup.exe`;
const pem = process.env.PAPYROS_UPDATE_KEY;
if (!pem) { console.error('Λείπει το PAPYROS_UPDATE_KEY (GitHub → Settings → Secrets and variables → Actions)'); process.exit(1); }
const key = crypto.createPrivateKey(pem);
const sig = crypto.sign(null, fs.readFileSync(file), key);
// έλεγχος ότι ταιριάζει με το δημόσιο κλειδί του προγράμματος
const pub = Buffer.from(crypto.createPublicKey(key).export({ format: 'jwk' }).x, 'base64url').toString('base64');
const src = fs.readFileSync('src/updater.js', 'utf8');
if (!src.includes(`'${pub}'`)) { console.error('Το κλειδί δεν ταιριάζει με το UPDATE_PUBKEY του src/updater.js'); process.exit(1); }
fs.writeFileSync(file + '.sig', sig.toString('base64') + '\n');
console.log('Υπογράφηκε: ' + file + '.sig');
