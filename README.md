# KnowledgeBytes

An interactive, visual-first engineering knowledge database spanning a complete **8-Course, 46-Module, 147-Lab Curriculum** across Artificial Intelligence (with Everyone → Go Deeper lens, 180+ term Encyclopedia & 3D Latent Space), DSA, System Design, Computer Hardware 3D, High Performance Computing, Operating Systems, Distributed AI &amp; Inference Systems, and Database Internals—featuring live interactive simulators, guided experiments, trade-off matrices, production case studies, and concept quizzes.

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## GitHub Pages Deployment

1. Push this repository to GitHub (default branch `main`).
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` tests, builds with `VITE_BASE_PATH=/KnowledgeBytes/`, and deploys automatically.
   - For a custom domain or `<username>.github.io` root repo, set `VITE_BASE_PATH=/` in the workflow and set `pathSegmentsToKeep = 0` in `public/404.html`.
