// Αυτόματες ενημερώσεις από τις εκδόσεις (Releases) του GitHub.
import * as N from '@neutralinojs/lib';
import { isDesktop, kv } from './platform.js';
import { modal, toast, busy } from './dialogs.js';
import { escapeXml } from './core.js';
import * as ed from '@noble/ed25519';

/* global __APP_VERSION__, __UPDATE_REPO__, __STORE__ */
export const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';
// Αποθετήριο GitHub «χρήστης/όνομα». Μπορεί να αλλάξει και από τις Ρυθμίσεις.
// Έκδοση για το Microsoft Store: τις ενημερώσεις τις κάνει το Store
export const IS_STORE = typeof __STORE__ !== 'undefined' && !!__STORE__;
// Δημόσιο κλειδί Ed25519: κάθε ενημέρωση πρέπει να είναι υπογεγραμμένη με το αντίστοιχο ιδιωτικό κλειδί
const UPDATE_PUBKEY = 'dEXIbNe8JKp83QAZQ7rAC77CIiQeOiy4+cYrVBRjk1o=';
export const DEFAULT_REPO = (typeof __UPDATE_REPO__ !== 'undefined' && __UPDATE_REPO__) || 'USERNAME/papyros';

export function updateRepo() { return (kv.get('updateRepo') || DEFAULT_REPO).trim(); }
const configured = () => /^[\w.-]+\/[\w.-]+$/.test(updateRepo()) && !updateRepo().startsWith('USERNAME/');

function cmpVer(a, b) {
  const pa = a.replace(/^v/i, '').split(/[.-]/).map(n => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split(/[.-]/).map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d; }
  return 0;
}

async function latestRelease() {
  const r = await fetch(`https://api.github.com/repos/${updateRepo()}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
  if (r.status === 404) throw new Error('Δεν βρέθηκε έκδοση στο αποθετήριο ' + updateRepo());
  if (!r.ok) throw new Error('GitHub: ' + r.status);
  return await r.json();
}

/**
 * Έλεγχος για νέα έκδοση. manual: ο χρήστης το ζήτησε από το μενού.
 * beforeInstall: συνάρτηση που επιστρέφει true αν μπορεί να κλείσει το πρόγραμμα (αποθήκευση αλλαγών).
 */
export async function checkForUpdates({ manual = false, beforeInstall } = {}) {
  if (IS_STORE) { if (manual) toast('Οι ενημερώσεις γίνονται αυτόματα από το Microsoft Store', 'info', 5000); return; }
  if (!configured()) {
    if (manual) toast('Δεν έχει οριστεί αποθετήριο ενημερώσεων (Ρυθμίσεις → Ενημερώσεις)', 'warn', 6000);
    return;
  }
  if (!manual) {
    if (kv.get('autoUpdate') === '0') return;
    const last = +(kv.get('lastUpdateCheck') || 0);
    if (Date.now() - last < 20 * 3600 * 1000) return; // μία φορά την ημέρα
  }
  kv.set('lastUpdateCheck', String(Date.now()));
  let rel;
  try { if (manual) busy('Έλεγχος για ενημερώσεις…'); rel = await latestRelease(); }
  catch (e) { if (manual) toast('Ο έλεγχος απέτυχε: ' + e.message, 'error', 6000); return; }
  finally { if (manual) busy(null); }
  const ver = (rel.tag_name || '').replace(/^v/i, '');
  if (!ver || cmpVer(ver, APP_VERSION) <= 0) { if (manual) toast(`Έχεις την πιο πρόσφατη έκδοση (${APP_VERSION})`, 'ok'); return; }
  if (!manual && kv.get('skipVersion') === ver) return;
  const setup = (rel.assets || []).find(a => /setup.*\.exe$/i.test(a.name) || /\.exe$/i.test(a.name));
  const sha = (rel.assets || []).find(a => /\.sha256$/i.test(a.name));
  const sig = (rel.assets || []).find(a => /\.exe\.sig$/i.test(a.name));
  const notes = escapeXml(rel.body || '').replace(/\n/g, '<br>');
  const r = await modal({
    title: 'Νέα έκδοση διαθέσιμη', width: 520,
    body: `<p>Υπάρχει νέα έκδοση του Papyros: <b>${escapeXml(ver)}</b> (έχεις την ${APP_VERSION}).</p>${notes ? `<div class="release-notes">${notes}</div>` : ''}`,
    buttons: [
      { label: 'Παράλειψη αυτής', value: 'skip', left: true },
      { label: 'Αργότερα', value: null },
      { label: setup && isDesktop ? 'Εγκατάσταση τώρα' : 'Άνοιγμα σελίδας', value: 'install', primary: true },
    ],
  });
  if (r === 'skip') { kv.set('skipVersion', ver); return; }
  if (r !== 'install') return;
  if (!setup || !isDesktop) { openUrl(rel.html_url); return; }
  if (beforeInstall && !(await beforeInstall())) return;
  await installUpdate(setup, sha, sig, ver, rel.body || '');
}

function openUrl(u) { if (isDesktop) N.os.open(u); else window.open(u, '_blank'); }

function b64(s) { return Uint8Array.from(atob(s.trim()), c => c.charCodeAt(0)); }

async function installUpdate(setup, shaAsset, sigAsset, ver, notes) {
  try {
    busy(`Λήψη της έκδοσης ${ver}…`);
    const tmp = (await N.os.getPath('temp')).replace(/[\\/]+$/, '');
    const file = `${tmp}\\Papyros-update-${ver}.exe`;
    const dl = await N.os.execCommand(`curl.exe -L -f -s -o "${file}" "${setup.browser_download_url}"`);
    if (dl.exitCode !== 0) throw new Error('η λήψη απέτυχε');
    if (shaAsset) {
      busy('Έλεγχος ακεραιότητας…');
      const shaFile = `${file}.sha256`;
      const d2 = await N.os.execCommand(`curl.exe -L -f -s -o "${shaFile}" "${shaAsset.browser_download_url}"`);
      if (d2.exitCode !== 0) throw new Error('δεν βρέθηκε το αρχείο ελέγχου');
      const expected = (await N.filesystem.readFile(shaFile)).trim().split(/\s+/)[0].toLowerCase();
      const h = await N.os.execCommand(`powershell -NoProfile -Command "(Get-FileHash -Algorithm SHA256 -LiteralPath '${file}').Hash"`);
      const actual = (h.stdOut || '').trim().toLowerCase();
      if (!expected || expected !== actual) throw new Error('το αρχείο δεν πέρασε τον έλεγχο ακεραιότητας και δεν εγκαταστάθηκε');
    }
    // Ψηφιακή υπογραφή του δημιουργού (Ed25519): χωρίς σωστή υπογραφή δεν γίνεται εγκατάσταση
    busy('Έλεγχος υπογραφής…');
    if (!sigAsset) throw new Error('η έκδοση δεν έχει υπογραφή και δεν εγκαταστάθηκε');
    const sigFile = `${file}.sig`;
    const d3 = await N.os.execCommand(`curl.exe -L -f -s -o "${sigFile}" "${sigAsset.browser_download_url}"`);
    if (d3.exitCode !== 0) throw new Error('δεν βρέθηκε η υπογραφή της έκδοσης');
    const sigBytes = b64(await N.filesystem.readFile(sigFile));
    const data = new Uint8Array(await N.filesystem.readBinaryFile(file));
    const ok = await ed.verifyAsync(sigBytes, data, b64(UPDATE_PUBKEY)).catch(() => false);
    if (!ok) throw new Error('η υπογραφή της έκδοσης δεν είναι έγκυρη και δεν εγκαταστάθηκε');
    // σημειώσεις για το μήνυμα «ενημερώθηκε» στην επόμενη εκκίνηση
    await kv.setNow('updateNotes', String(notes).slice(0, 4000));
    busy('Εγκατάσταση…');
    await N.os.spawnProcess(`"${file}" /S /UPDATE`);
    setTimeout(() => N.app.exit(), 400);
  } catch (e) {
    busy(null);
    toast('Η ενημέρωση απέτυχε: ' + e.message, 'error', 8000);
  }
}
