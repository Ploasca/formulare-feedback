# Formulare de feedback (HidroMap, PompierAsist)

Pagini web cu 2 taburi (**Sesizare** și **Evaluare**), publicate gratuit pe GitHub Pages.
Răspunsurile ajung într-un tabel Google Sheets, printr-un script Google.

```
assets/          stil și cod comun (form.css, form.js)
hidromap/        formularul HidroMap: config.js (întrebări), banner.svg, icon.svg
pompierasist/    formularul PompierASIST (aceeași structură)
apps-script/     Code.gs – scriptul care scrie răspunsurile în tabel
```

Întrebările se schimbă doar în `<aplicație>/config.js`.

---

## Pasul 1 – Tabelul Google și scriptul (o singură dată, ~10 minute)

1. Intrați pe **sheets.google.com** cu contul proiectului și creați un **tabel gol**.
   Numiți-l, de exemplu, „Feedback aplicații”.
2. Din meniul tabelului: **Extensii → Apps Script**.
3. Ștergeți tot textul din fișierul `Cod.gs` și lipiți conținutul fișierului `apps-script/Code.gs`.
   Apăsați **Salvați** (iconița dischetă).
4. Sus-dreapta: **Implementare → Implementare nouă**.
   - La roata de lângă „Selectați tipul” alegeți **Aplicație web**.
   - **Executare ca:** Eu.
   - **Cine are acces:** Oricine.
   - Apăsați **Implementați** și acceptați permisiunile (contul dumneavoastră → Permiteți).
5. Copiați **adresa URL a aplicației web** (se termină cu `/exec`).
6. Deschideți `hidromap/config.js` **și** `pompierasist/config.js` și puneți aceeași adresă între ghilimele la `endpoint: ''`.

Foile „HidroMap - Sesizări”, „HidroMap - Evaluări”, „PompierASIST - Sesizări” și „PompierASIST - Evaluări”
se creează singure la primul răspuns.
La fiecare sesizare nouă primiți un e-mail la proiecteisupopa@gmail.com (`NOTIFY_EMAIL` din `Code.gs`) (se poate opri din `Code.gs`, `NOTIFY_TABS`).

Foaia **„Rezumat”** (prima din tabel) se reface singură la fiecare răspuns: total pe aplicație,
media stelelor, numărul pe variante și ultimele sesizări. Manual: meniul **Feedback → Actualizează rezumatul**.
Rândurile la care Subunitatea începe cu „TEST” nu sunt numărate.

> Dacă schimbați ulterior `Code.gs`: **Implementare → Gestionați implementările → creion →
> Versiune: Versiune nouă → Implementați**. Așa adresa rămâne aceeași.

## Pasul 2 – Publicarea pe GitHub Pages

1. Pe **github.com** → **New repository** → nume `formulare-feedback`, **Public** → Create.
2. **Add file → Upload files** → trageți în pagină dosarele `assets`, `hidromap`, `pompierasist` și fișierul
   `README.md` (fără `apps-script`, nu e nevoie) → **Commit changes**.
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, dosar **/ (root)** → Save.
4. După 1–2 minute formularul e la:
   `https://<utilizator>.github.io/formulare-feedback/hidromap/`

PompierASIST: `https://<utilizator>.github.io/formulare-feedback/pompierasist/`

Linkuri directe pe tab (bune pentru coduri QR; la fel cu `/pompierasist/`):
- `…/hidromap/#sesizare`
- `…/hidromap/#evaluare`

## Verificare

- Fără `endpoint`, pagina afișează o bandă galbenă „Mod de probă” și nu salvează nimic.
- Cu `endpoint`, trimiteți un răspuns de test și verificați că apare un rând nou în tabel.
- Adresa scriptului deschisă în browser trebuie să arate „Serviciul de formulare funcționează”.

## Protecție și confidențialitate

- Câmp-capcană ascuns pentru roboți, timp minim de completare (3 secunde),
  cel mult 30 de răspunsuri pe minut.
- Textele care încep cu `=`, `+`, `-` sau `@` sunt salvate ca text, nu ca formule.
- Scriptul nu primește adresa IP. Evaluarea nu cere nume sau e-mail.
  Telefonul reține doar data ultimei evaluări (pentru mesajul „ați mai trimis”).
