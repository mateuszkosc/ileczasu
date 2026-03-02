# Ile czasu 🐍🚀

Licznik czasu dla dzieci z animacją Canvas. Dwa tryby:
- **Sen** 🌙 — rakieta z kosmonautami, nocne niebo
- **Szkoła** 🎒 — wąż zbierający elementy, słoneczne tło

## Wymagania

- Node.js 18+
- npm

## Instalacja

```bash
npm install
```

## Uruchomienie lokalne

```bash
npm run dev
```

Otwórz [http://localhost:5173](http://localhost:5173)

## Budowanie produkcyjne

```bash
npm run build
```

Gotowe pliki pojawią się w folderze `dist/`.

## Deploy na FTP

### Co wgrać

Wgraj **zawartość** folderu `dist/` (nie sam folder) do `public_html/`:

```
dist/index.html          →  public_html/index.html
dist/assets/             →  public_html/assets/
```

### Uprawnienia

| Typ | Uprawnienia |
|-----|-------------|
| Pliki (`.html`, `.js`, `.css`) | `644` |
| Katalogi (`assets/`) | `755` |

### Uwaga

Ścieżki w `index.html` są absolutne (`/assets/...`), dlatego pliki muszą znajdować się w **katalogu głównym** `public_html/`, nie w podfolderze.

## Stack

- Vite 6 + TypeScript
- Canvas 2D (bez frameworków)
- Web Audio API
