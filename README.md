# Selfie Wall — guida rapida al deploy

## File
- `index.html` pagina ospiti (QR → fotocamera → cornice e sticker → invio)
- `wall.html` monitor all'ingresso (Polaroid / Mosaico / Cinema, nuova foto in primo piano, momento torta)
- `admin.html` pannello admin (PIN, foto, controlli live, impostazioni, link e QR)
- `config.js` URL del backend ed evento di default · `themes.js` temi e colori · `qrcode.js` libreria QR (MIT)
- `Code.gs` backend Apps Script (NON va su GitHub)

## 1. Foglio e Apps Script
1. Crea un nuovo Google Sheet, ad es. "Selfie Wall".
2. Estensioni → Apps Script → incolla `Code.gs`.
3. Esegui la funzione `setup()` e autorizza: crea i fogli `Impostazioni` e `Foto`, la cartella Drive e l'evento `vincenzo40`. PIN admin iniziale: **4040** (per cambiarlo modifica `cambiaPin()` e lanciala).
4. Deploy → Nuovo deployment → App web: Esegui come **Me**, Chi ha accesso **Chiunque**. Copia l'URL `/exec`.
5. Incollalo in `config.js` → `API_URL`.
   Se modifichi Code.gs: Deploy → Gestisci deployment → modifica → Nuova versione (l'URL resta lo stesso).

## 2. GitHub Pages + Aruba
1. Repo nuovo su `clamaxroy` (es. `selfie-wall`) con tutti i file tranne `Code.gs`.
2. Settings → Pages → Branch `main` / root.
3. Custom domain: es. `selfie.app-eventi.it` e attiva "Enforce HTTPS".
4. Aruba → DNS → record **CNAME** `selfie` → `clamaxroy.github.io`.

## 3. Link
- Ospiti: `https://selfie.app-eventi.it/?e=vincenzo40`
- Monitor: `https://selfie.app-eventi.it/wall.html?e=vincenzo40`
- Admin: `https://selfie.app-eventi.it/admin.html?e=vincenzo40`
Nuovo evento: apri `admin.html?e=nomeevento`, compila e salva.

## 4. Monitor LG
- Apri il link del monitor nel browser LG e tocca lo schermo per il fullscreen.
- Disattiva salvaschermo / risparmio energetico (Impostazioni → Generali → Risparmio energetico).
- Funziona in orizzontale e in verticale (si adatta da solo). Il pallino rosso in basso a destra = connessione persa.

## 5. Prima della festa
- Admin → Impostazioni → carica il logo (PNG trasparente) e scegli su quali temi mostrarlo.
- Admin → Link e QR → scarica il QR per segnaposto e totem.
- Fai 2–3 foto di prova e poi eliminale dall'admin.
