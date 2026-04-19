# CFA Financial Calculator

Professional React + TypeScript + Vite financial calculator designed for CFA Level II and Level III preparation.

## Stack
- React 18 + TypeScript + Vite
- Tailwind CSS
- Vitest unit tests
- Local-first persistence in `localStorage`

## Run
1. Install Node.js 20+.
2. Install dependencies and start:

```bash
npm install
npm run dev
```

## Test
```bash
npm run test
```

## Keyboard Shortcuts
- `Alt + 1..0`: Switch modules in CFA usage order
- `Enter`: Calculate in active module
- `Backspace` (outside inputs): Undo latest history item
- `Alt + -` or `Alt + +` (inside numeric input): Toggle sign

## Features
- 10 modules ordered by CFA usage frequency
- Large display + history tape + favorites
- Dynamic list inputs with count selector (default 5 boxes for multi-number fields)
- Export history to CSV and JSON
- Study mode formula reveal
- Preset examples and reset per module
- Finance-focused rounding and sign convention support

## Publish Publicly (GitHub Pages)
1. Push this project to a GitHub repository.
2. Make sure your default branch is `main`.
3. In GitHub, open `Settings` -> `Pages`.
4. Under `Build and deployment`, select `GitHub Actions`.
5. Push any new commit to `main`.
6. GitHub will run `.github/workflows/deploy-pages.yml` and publish your site.

After deploy, anyone can open your GitHub Pages URL and use the calculator in a browser.

## Custom Domain
- Simple guide: [docs/CUSTOM_DOMAIN.md](docs/CUSTOM_DOMAIN.md)
- Fastest path for non-coders: deploy on Vercel, then add domain in `Project Settings -> Domains`.
