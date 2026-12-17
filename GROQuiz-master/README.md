# GROQuiz: AS2308 Biological Psychology Review

A quiz app for 14 lessons. No AI, no database, no login.
Progress and history save in the browser of each device.

## Run on your computer
```
npm install
npm run dev
```
Then open http://localhost:3000

## Put it online (phone, tablet, anywhere), free with GitHub Pages
1. Push this folder to a GitHub repo.
2. On GitHub, go to the repo **Settings → Pages**, and set **Source** to **GitHub Actions**.
3. Push again, or go to **Actions → Deploy to GitHub Pages → Run workflow**.
4. Your link: `https://<your-username>.github.io/<repo-name>/`

Every push to `main` updates the site automatically.

## Edit questions
Everything is in `src/data/lessons.ts`.
- `important: true` means the question is in the default **Important** set.
- `important: false` means it's a bonus question, shown only in the **Full set**.
- `correctIndex` is 0-based (0 = first option).
