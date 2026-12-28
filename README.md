# Vasquez Digital

The public site at https://vasquezdigitalhtx.com serves English at the root, Southern Vietnamese under /vi/ and Spanish under /es/. Each language has 11 pages. The client portal remains available at /access/ and the project brief at /brief/.

## Run and build

- Preview: `python3 -m http.server 8765`
- Install the pinned build dependencies: `npm ci`
- Build the deployable allowlist and Identity client: `npm run build`
- Unit tests: `node --test tests/brief-core.test.cjs`
- Static checks: `python3 tests/check_site.py`
- JavaScript syntax: `node --check assets/js/site.js && node --check assets/js/brief-core.js && node --check assets/js/brief.js`

Netlify builds the site into `dist/`. Original historical files remain in Git and are excluded from the deployed allowlist unless expressly included by `build.py`.

## Current functionality

- Responsive Houston portfolio, printable kitchen example, network planner and quote flow. All languages use the Netlify form named `contact`. Check form detection and delivery to info@vasmedia.net in Netlify. A successful site build alone does not confirm notification delivery.
- Customer/owner access with managed Google sign-in when configured. A missing provider fails closed. The server verifies session and owner access; it does not trust a client role or email string.
- A generic, local-only project brief preview with validation, editable review, optional device-local persistence, plain-text download, copying and browser printing.
- Daily Desk links to its existing private development app; this website does not handle that app’s authentication.

The general brief preview is not the private customer questionnaire. It does not upload files, transmit answers, create accounts, synchronize devices or submit to Notion. Invitation-only Google authentication is a separate feature and requires the Identity provider to be enabled in Netlify. Browser local storage is not encrypted account storage. No credentials, identity provider configuration or customer-private content belong in this repository.

## Assets

Keep the skyline credit in `assets/Skyline-credit.txt` with the artwork. The credit identifies the original Houston photograph and license. Public fonts are listed in `style.css`. Portal fonts and notices live under `assets/fonts/`.
