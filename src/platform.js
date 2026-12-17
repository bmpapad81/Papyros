// Επίπεδο πλατφόρμας: εφαρμογή επιφάνειας εργασίας (Neutralino / WebView2) ή browser.
import * as N from '@neutralinojs/lib';

export const isDesktop = typeof window.NL_PORT !== 'undefined' || typeof window.NL_TOKEN !== 'undefined';

// ---------- Μόνιμη αποθήκευση ρυθμίσεων (σύγχρονη διεπαφή, ασύγχρονη εγγραφή) ----------
const mem = new Map();
const PREFIX = 'papyros.';
export const kv = {
  async init() {
    if (!isDesktop) return;
    try {
      const keys = await N.storage.getKeys();
      for (const k of keys) { try { mem.set(k, await N.storage.getData(k)); } catch { } }
    } catch { }
  },
  get(key, def = null) {
    const k = key.replace(PREFIX, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    if (isDesktop) return mem.has(k) ? mem.get(k) : def;
    try { const v = localStorage.getItem(PREFIX + k); return v == null ? def : v; } catch { return def; }
  },
  set(key, value) {
    const k = key.replace(PREFIX, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    if (isDesktop) { mem.set(k, value); N.storage.setData(k, value).catch(() => { }); return; }
    try { localStorage.setItem(PREFIX + k, value); } catch { }
  },
  // αποθήκευση που περιμένει να γραφτεί στον δίσκο (π.χ. πριν κλείσει το πρόγραμμα για ενημέρωση)
  async setNow(key, value) {
    const k = key.replace(PREFIX, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    if (isDesktop) { mem.set(k, value); try { await N.storage.setData(k, value); } catch { } return; }
    kv.set(key, value);
  },
  getJSON(key, def) { try { const v = kv.get(key); return v == null ? def : JSON.parse(v); } catch { return def; } },
  setJSON(key, v) { kv.set(key, JSON.stringify(v)); },
};

function ensureExt(path, filters) {
  const exts = (filters && filters[0] && filters[0].extensions) || [];
  if (!exts.length || exts.includes('*')) return path;
  const low = path.toLowerCase();
  return exts.some(e => low.endsWith('.' + e)) ? path : path + '.' + exts[0];
}
const baseOf = p => p.split(/[\\/]/).pop();

export const IO = isDesktop ? {
  async open(opts = {}) {
    const paths = await N.os.showOpenDialog(opts.title || 'Άνοιγμα', { multiSelections: !!opts.multi, filters: opts.filters });
    if (!paths || !paths.length) return [];
    const out = [];
    for (const p of paths) out.push(await IO.readPath(p));
    return out;
  },
  async readPath(p) {
    const buf = await N.filesystem.readBinaryFile(p);
    return { name: baseOf(p), path: p, data: new Uint8Array(buf) };
  },
  async saveAs(defaultName, filters) {
    const p = await N.os.showSaveDialog('Αποθήκευση', { defaultPath: defaultName, filters });
    return p ? ensureExt(p, filters) : null;
  },
  async write(path, bytes) {
    const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    await N.filesystem.writeBinaryFile(path, u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength));
    return true;
  },
  async chooseFolder() { const p = await N.os.showFolderDialog('Επιλογή φακέλου'); return p || null; },
  join(dir, name) { return dir.replace(/[\\/]+$/, '') + (dir.includes('\\') ? '\\' : '/') + name; },
} : {
  open(opts = {}) {
    return new Promise(resolve => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.multiple = !!opts.multi;
      inp.accept = (opts.filters || []).flatMap(f => f.extensions.map(e => '.' + e)).join(',');
      inp.onchange = async () => resolve(await Promise.all([...inp.files].map(async f => ({ name: f.name, path: null, data: new Uint8Array(await f.arrayBuffer()) }))));
      inp.click();
    });
  },
  async readPath() { return null; },
  async saveAs(defaultName) { return defaultName; },
  async write(name, bytes) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([bytes]));
    a.download = name.split(/[\\/]/).pop();
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  },
  async chooseFolder() { return ''; },
  join(dir, name) { return name; },
};

// ---------- Ένα Papyros: τα αρχεία που ανοίγουν από τα Windows πάνε σε καρτέλες ----------
// Κάθε PDF που ανοίγει από τα Windows (email, Λήψεις, διπλό κλικ) ξεκινά νέο Papyros.
// Αν τρέχει ήδη ένα, το νέο του στέλνει τα αρχεία μέσα από την κοινή αποθήκη ρυθμίσεων
// και κλείνει· το ανοιχτό Papyros τα ανοίγει σε νέες καρτέλες και έρχεται μπροστά.
// Αν το ανοιχτό δεν απαντήσει (π.χ. μόλις έκλεισε), το αρχείο ανοίγει κανονικά σε δικό του παράθυρο.
const INST = 'instance', REQ = 'openreq_';
const myId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function readInst() { try { return JSON.parse(await N.storage.getData(INST)); } catch { return null; } }
const alive = i => !!i && Date.now() - i.beat < 4000;
async function handoff(paths) {
  if (!paths.length) return false;
  let inst = await readInst();
  if (!alive(inst)) {
    // κανένα ανοιχτό· αν ξεκινούν μαζί πολλά (επιλογή πολλών PDF), μένει όποιο γράψει τελευταίο
    try { await N.storage.setData(INST, JSON.stringify({ id: myId, beat: Date.now() })); } catch { return false; }
    await sleep(200 + Math.random() * 300);
    inst = await readInst();
  }
  if (!inst || inst.id === myId) return false;
  const key = REQ + myId;
  try { await N.storage.setData(key, JSON.stringify({ paths, t: Date.now() })); } catch { return false; }
  // περιμένει να το πάρει το ανοιχτό Papyros (σβήνει το αίτημα)
  for (let waited = 0; waited < 8000; waited += 150) {
    await sleep(150);
    let keys = []; try { keys = await N.storage.getKeys(); } catch { }
    if (!keys.includes(key)) return true;
  }
  try { await N.storage.removeData(key); } catch { }
  return false;
}
async function toFront() {
  try { if (await N.window.isMinimized()) await N.window.unminimize(); } catch { }
  try { await N.window.show(); } catch { }
  // τα Windows δεν αφήνουν πάντα ένα παράθυρο να έρθει μπροστά μόνο του: για λίγο «πάντα από πάνω»
  try { await N.window.setAlwaysOnTop(true); await N.window.focus(); setTimeout(() => N.window.setAlwaysOnTop(false).catch(() => { }), 400); } catch { }
}
function listen(onPaths) {
  let busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const inst = await readInst();
      if (alive(inst) && inst.id !== myId) return; // άλλο Papyros είναι το κύριο
      await N.storage.setData(INST, JSON.stringify({ id: myId, beat: Date.now() }));
      const keys = (await N.storage.getKeys()).filter(k => k.startsWith(REQ));
      const paths = [];
      for (const k of keys) {
        try { const r = JSON.parse(await N.storage.getData(k)); await N.storage.removeData(k); paths.push(...(r.paths || [])); } catch { }
      }
      if (paths.length) { await toFront(); onPaths(paths); }
    } catch { } finally { busy = false; }
  };
  tick(); setInterval(tick, 1000);
}
const argPaths = () => (window.NL_ARGS || []).slice(1).filter(a => !a.startsWith('--') && /\.(pdf|dxf|png|jpe?g|webp|bmp|gif)$/i.test(a));
async function readFiles(paths) {
  const files = [];
  for (const a of paths) { try { files.push(await IO.readPath(a)); } catch { } }
  return files;
}

// Το παράθυρο ξεκινά κρυφό (neutralino.config.json: "hidden") και εμφανίζεται μόλις έχει
// εφαρμοστεί το θέμα (φωτεινό/σκοτεινό), ώστε να μη φαίνεται άσπρο πριν το σκοτεινό.
// Στο config ΔΕΝ βάζουμε "maximize": true: η Neutralino 6.11 μεγιστοποιεί μετά το hide(),
// και η μεγιστοποίηση στα Windows (SW_MAXIMIZE) εμφανίζει το παράθυρο πριν φορτώσει η σελίδα.
// Μεγιστοποιούμε εδώ, τη στιγμή που το εμφανίζουμε.
// Ούτε "useSavedState": η αποθηκευμένη κατάσταση (maximize: true από το προηγούμενο κλείσιμο)
// ξεπερνά το config και ξαναφέρνει το ίδιο πρόβλημα.
// Δίχτυ ασφαλείας: όταν ξέρουμε ότι αυτό το Papyros μένει ανοιχτό, εμφανίζεται σε κάθε περίπτωση μετά από 3 δευτ.
let shown = false;
async function showWindow() {
  if (!isDesktop || shown) return;
  shown = true;
  try { await N.window.maximize(); } catch { }
  try { await N.window.show(); } catch { }
  try { if (!(await N.window.isMaximized())) await N.window.maximize(); } catch { }
}

export const Win = {
  show: showWindow,
  // onFiles: αρχεία στην εκκίνηση ή αργότερα (από άλλο Papyros που άνοιξε με PDF)
  async init({ onClose, onFiles }) {
    if (!isDesktop) return;
    N.init();
    const args = argPaths();
    if (args.length && await handoff(args)) { shown = true; await N.app.exit(); return; }
    setTimeout(showWindow, 3000);
    await kv.init();
    N.events.on('windowClose', () => onClose());
    // αρχεία από τη γραμμή εντολών (διπλό κλικ σε PDF)
    if (args.length) { const files = await readFiles(args); if (files.length) onFiles(files); }
    listen(async paths => { const files = await readFiles(paths); if (files.length) onFiles(files); });
  },
  setTitle(t) { if (isDesktop) N.window.setTitle(t).catch(() => { }); },
  exit() { if (isDesktop) N.app.exit(); else window.close(); },
  async newWindow() {
    if (!isDesktop) return window.open(location.href);
    try { await N.os.spawnProcess(`"${exePath()}"`); } catch (e) { console.warn(e); }
  },
  async fullscreen(on) {
    if (isDesktop) { try { on ? await N.window.setFullScreen() : await N.window.exitFullScreen(); return; } catch { } }
    try { on ? await document.documentElement.requestFullscreen() : await document.exitFullscreen(); } catch { }
  },
  async isFullscreen() {
    if (isDesktop) { try { return await N.window.isFullScreen(); } catch { } }
    return !!document.fullscreenElement;
  },
  openUrl(u) { if (isDesktop) N.os.open(u); else window.open(u, '_blank'); },
};
function exePath() { return (window.NL_ARGS || [])[0] || ''; }

// ---------- Χαμηλού επιπέδου πρόσβαση (γραμματοσειρές, πρόχειρο) ----------
export const Sys = {
  async env(k) { if (!isDesktop) return ''; try { return await N.os.getEnv(k); } catch { return ''; } },
  async listDir(dir) { if (!isDesktop) return []; try { return await N.filesystem.readDirectory(dir); } catch { return []; } },
  async readRange(path, pos, size) { return new Uint8Array(await N.filesystem.readBinaryFile(path, { pos, size })); },
  async readAll(path) { return new Uint8Array(await N.filesystem.readBinaryFile(path)); },
  async clipText(t) { if (isDesktop) { try { await N.clipboard.writeText(t); return true; } catch { } } try { await navigator.clipboard.writeText(t); return true; } catch { return false; } },
};
