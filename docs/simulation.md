# Publish the browser-only simulation

Publish only the three files in `pre-disaster-management/dist/simulation/`. The static site uses relative paths so a GitHub Pages project URL works. It needs no environment variables, credentials or database.

## Test locally

With Node.js 24 and Python 3 available, run these commands from the repository root.

```sh
cd pre-disaster-management
npm ci
npx playwright install --only-shell chromium
npm run typecheck
npm test
npm run test:demo
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist/simulation
```

Open the local server on port 4173. Choose **Earthquake** or **Flood** and watch the affected node progress through Watch, Warning and Critical. The scenario takes 45 seconds. Open **View node details** to compare the rule explanation with the advisory model. **Reset** clears that tab’s history. A second tab starts at baseline.

## GitHub Pages

1. Merge the project changes, including both files in `.github/workflows/`, into `main`. Check **Actions → Dashboard checks**. If actions are disabled, a repository administrator must enable them.
2. In the repository, choose **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Open **Actions → Publish simulation → Run workflow**, select `main` and run it. Approve the `github-pages` deployment if the repository requires a reviewer.
4. Use the URL printed by the successful deployment. Verify both scenarios in a private window. Check the browser network panel for only the static document, stylesheet and script. Requests to `api/ingest` or `api/events` under the site path should return 404.

The [release workflow](../.github/workflows/simulation.yml) tests the exact artifact before upload and grants Pages write permission only to the deployment job. Re-run it after future updates. For a different static host, upload just `index.html`, `dashboard.css` and `dashboard.js` to a dedicated origin without API rewrites.

## Data boundary

The [builder](../pre-disaster-management/scripts/build-demo.mjs) bundles a dedicated entry point, checks the application module list and rejects extra output files. The page blocks network connections with a content security policy. Its screens run from synthetic sensor values and bundled model weights. Reloading discards simulation state. No login, browser storage, Web Serial, survivor data, third-party maps or API client is required.

Never serve the repository root, the operator Next.js output, Rescue Command, raw packets, user locations, recordings or environment files from this site. The private prototype still uses mock authentication. Before handling real data, replace that login with verified user sessions and authorization, authenticate each gateway, protect phone transport, and agree on consent, access, retention and deletion rules.
