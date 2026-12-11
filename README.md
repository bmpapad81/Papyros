<p align="center"><img src="docs/social-preview.png" alt="Papyros" width="860"></p>

<h1 align="center">Papyros</h1>
<p align="center"><b>Διάβασε, σχολίασε, υπόγραψε και επεξεργάσου τα PDF σου.</b><br>
Δωρεάν πρόγραμμα για Windows 10 / 11. Όλη η δουλειά γίνεται στον υπολογιστή σου: τα έγγραφα δεν ανεβαίνουν πουθενά.</p>

<p align="center"><a href="../../releases/latest"><b>⬇ Λήψη της τελευταίας έκδοσης</b></a></p>
<p align="center">Για κινητό και tablet: <a href="https://github.com/bmpapad81/papyros-android"><b>Papyros για Android</b></a></p>

---

## Λειτουργίες
- **Ανάγνωση:** καρτέλες, ζουμ, μία ή δύο σελίδες, μικρογραφίες, σελιδοδείκτες, αναζήτηση (και χωρίς τόνους), σκοτεινό θέμα, ανάγνωση φωναχτά, παρουσίαση, εκτύπωση
- **Επεξεργασία PDF:** αλλαγή του ίδιου του κειμένου με τις γραμματοσειρές των Windows, εικόνες, νέο κείμενο, σβήσιμο, οριστικό μαύρισμα, κενό ανάμεσα σε γραμμές, αλλαγή σελίδας, σύνδεσμοι, αντιγραφή/επικόλληση με το πρόχειρο των Windows
- **Σχόλια:** σημείωμα, επισήμανση, υπογράμμιση, διαγράμμιση, σχέδιο, σχήματα, βέλη, μετρήσεις, σφραγίδες
- **Υπογραφή:** σχεδίαση, πληκτρολόγηση σε 10 στυλ ή εικόνα, αποθήκευση για την επόμενη φορά
- **Σελίδες:** οργάνωση με μεταφορά και επιλογή με ορθογώνιο, περιστροφή, διαγραφή, εισαγωγή, εξαγωγή, διαχωρισμός, συνένωση, περικοπή, αρίθμηση, Bates, κεφαλίδα/υποσέλιδο, υδατογράφημα, φόντο
- **Μετατροπές:** PDF σε Word / Excel / PowerPoint / εικόνες / κείμενο, εικόνες σε PDF, σάρωση από φωτογραφίες, αναγνώριση κειμένου (OCR, ελληνικά & αγγλικά)
- **Φόρμες και ασφάλεια:** συμπλήρωση, αυτόματη αναγνώριση πεδίων, αρχεία με κωδικό, συμπίεση

## Στιγμιότυπα
| | |
|---|---|
| ![Κύρια οθόνη](docs/screenshots/01-main-light.png) | ![Επεξεργασία PDF, σκοτεινό θέμα](docs/screenshots/02-edit-dark.png) |
| ![Όλα τα εργαλεία](docs/screenshots/03-tools.png) | ![Οργάνωση σελίδων](docs/screenshots/04-organize-dark.png) |

## Εγκατάσταση
1. Κατέβασε το `Papyros-x.y.z-Setup.exe` από τη σελίδα [Releases](../../releases/latest).
2. Άνοιξέ το και πάτα **Εγκατάσταση**. Το πρόγραμμα εγκαθίσταται για τον λογαριασμό σου, χωρίς δικαιώματα διαχειριστή, και ανοίγει μόλις τελειώσει. Βάζει συντόμευση στην επιφάνεια εργασίας και στο μενού Έναρξη, και εμφανίζεται στο «Άνοιγμα με» για τα PDF.
3. Την πρώτη φορά σου προτείνει να γίνει το προεπιλεγμένο πρόγραμμα για τα PDF και σου δείχνει πώς να το καρφιτσώσεις στη γραμμή εργασιών.

**Γιατί τα Windows μπορεί να γράψουν «Τα Windows προστάτευσαν τον υπολογιστή σας»;** Το μήνυμα (SmartScreen) εμφανίζεται για κάθε πρόγραμμα που δεν έχει ακόμη πιστοποιητικό υπογραφής ή αρκετές λήψεις. Δεν σημαίνει ότι βρέθηκε ιός. Πάτα **Περισσότερες πληροφορίες → Εκτέλεση οπωσδήποτε**. Αν θέλεις, έλεγξε πρώτα ότι το αρχείο είναι το σωστό:

```powershell
Get-FileHash .\Papyros-x.y.z-Setup.exe -Algorithm SHA256
```
και σύγκρινε το αποτέλεσμα με το αρχείο `.sha256` της ίδιας έκδοσης.

**Έλεγχος για ιούς:** [αποτελέσματα της έκδοσης 1.6.0 στο VirusTotal](https://www.virustotal.com/gui/file/15042c4e1cb73ea6cac13e838a0393e11227c0bed44ff184c61c270a06920563). Καθαρό σε Microsoft Defender, ESET, Kaspersky, Bitdefender, Avast, Norton και στους περισσότερους ελέγχους. Λίγα προγράμματα που κρίνουν με γενικούς κανόνες μπορεί να το επισημάνουν επειδή είναι καινούριο και χωρίς πιστοποιητικό υπογραφής. Έχουν σταλεί αναφορές λανθασμένου εντοπισμού.

Οι εκδόσεις χτίζονται αυτόματα από τον κώδικα αυτού του αποθετηρίου με το GitHub Actions.

## Ενημερώσεις
Το Papyros ελέγχει μία φορά την ημέρα αν υπάρχει νέα έκδοση και **ρωτάει πριν την εγκαταστήσει**. Κάθε ενημέρωση φέρει ψηφιακή υπογραφή του δημιουργού (Ed25519): αν η υπογραφή λείπει ή δεν ταιριάζει, η ενημέρωση απορρίπτεται. Μετά την ενημέρωση το πρόγραμμα ανοίγει μόνο του και δείχνει τι άλλαξε. Οι ρυθμίσεις και οι υπογραφές σου διατηρούνται. Ο αυτόματος έλεγχος απενεργοποιείται από τις Ρυθμίσεις.

## Ιδιωτικότητα
Χωρίς λογαριασμούς, διαφημίσεις, στατιστικά χρήσης ή αναφορές σφαλμάτων. Τα έγγραφα, οι ρυθμίσεις και οι υπογραφές μένουν στον υπολογιστή σου. Η μόνη σύνδεση στο διαδίκτυο είναι ο έλεγχος για νέα έκδοση, που δεν στέλνει τίποτα για σένα ή για τα αρχεία σου.

## Άδεια
Δωρεάν πρόγραμμα κλειστού κώδικα. © 2026 Babis-Marios Papadopoulos (bmousis). Με επιφύλαξη παντός δικαιώματος. Ο κώδικας δημοσιεύεται μόνο για ανάγνωση. Δες την [Άδεια χρήσης](LICENSE.txt) και τις [άδειες τρίτων](THIRD_PARTY_NOTICES.md).

## Επικοινωνία
bmpapad81@gmail.com. Για θέματα ασφαλείας δες το [SECURITY.md](SECURITY.md).

---

### English
**Papyros** is a free PDF reader and editor for Windows 10/11: read, annotate, sign, edit text and images, organize pages and convert to Word, Excel or PowerPoint. Everything runs on your computer; your documents are never uploaded. Download the installer from [Releases](../../releases/latest). If SmartScreen warns about an unrecognized app, choose *More info → Run anyway*. Updates are signed (Ed25519) and are installed only after you confirm. For phones and tablets, see [Papyros for Android](https://github.com/bmpapad81/papyros-android). Free to use, all rights reserved, © 2026 Babis-Marios Papadopoulos (bmousis), bmpapad81@gmail.com.

<details><summary>Για προγραμματιστές</summary>

Neutralinojs (Microsoft Edge WebView2), PDF.js, PDFium (WebAssembly), pdf-lib, HarfBuzz, Tesseract.js. Ο κώδικας είναι στο `src/` και γίνεται bundle στο `renderer/app.js` με το `build.mjs`.

```
npm install
npx neu update        # εκτελέσιμα του Neutralino στο bin/
npm start             # εκτέλεση
npm run dist          # εγκαταστάτης στο release/ (χρειάζεται NSIS)
```

**Νέα έκδοση:** `npm run version:set -- 1.7.0`, commit και push, και μετά στο GitHub **Actions → Release → Run workflow**.
Η υπογραφή των ενημερώσεων χρειάζεται το secret `PAPYROS_UPDATE_KEY`.
Το πακέτο για το Microsoft Store φτιάχνεται από το **Actions → Microsoft Store package**.
</details>
