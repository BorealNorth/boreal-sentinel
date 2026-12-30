# Boreal Sentinel / Sentinelle boréale

Independent watch on Canada's critical services: reported cyber incidents, power, gas, water, telecom, banks, cloud and CCCS alerts, in English and French.

## Put it online for free
1. **Settings > Pages > Source: GitHub Actions**.
2. **Actions > Refresh and publish > Run workflow**.

It then refreshes about every 5 minutes. To avoid keeping a machine idle, add a 4-minute wait timer: Settings > Environments > next-refresh. The page counts down to the next update and says so when one is late (`EVERY` and `LATE` in `site/app.js`). GitHub can pause scheduled jobs after
60 days without repository activity; re-enable it in the Actions tab.

## How it works
A scheduled job (about every 5 minutes; each run starts the next, with GitHub's timer as backup) reads official feeds and checks websites, then publishes static files. There is no server, login, database or cookie. Visits are counted with Cloudflare Web Analytics.
- `site/learn.html`: the Learn page (plain HTML, both languages). The step-by-step help guides are in `site/app.js`.
- `scripts/ai.mjs`: security announcements by AI companies (Google, OpenAI, Anthropic, Mistral) and flaws in Microsoft's AI products.
- `scripts/places.mjs`: services, cities and providers. `scripts/tech.mjs` and `scripts/parse.mjs`: how each feed is read.
- `site/`: the page. `data.json` and the feeds are generated on each run.

**Up** means a company reports no serious problem, or its website answers. **Down** means a website we can normally reach (90% of earlier checks) failed three checks in a row, or the company reports a critical outage.

## Security
- A strict content security policy: the page runs only its own script, plus one exception: Cloudflare Web Analytics, which counts visits without cookies.
- Outside text is shown as text, never as HTML, and links must be HTTPS.
- No dependencies. Workflow actions are pinned to exact commits, and the job that reads outside sites cannot publish or change code.

## Cyber status
The banner at the top reads public signals only (`cyber()` in `site/app.js`). Red: an attack in the news in the last 48 hours, or a status page naming one. Amber: attack news in the last 14 days, a serious federal alert in the last 7, or three or more key services down. It cannot detect attacks nobody has reported.

## Internet strip
Network health for seven providers comes from [IODA](https://ioda.inetintel.cc.gatech.edu/) (Georgia Tech). A main network below 40% of normal is down; a smaller one, or the whole below 80%, is a problem. It misses small regional outages and cannot see cell service.

## If the web address changes
Replace `https://borealsentinel.ca/` in `site/index.html`, `site/sitemap.xml`, `scripts/update.mjs`, `LICENSE` and `.github/workflows/publish.yml`. The domain is on Cloudflare (DNS only, not proxied) and set in Settings > Pages.

## Before commercial use
Hydro-Québec's open data licence is non-commercial (CC BY-NC 4.0). Check Global News' and Alert Ready's terms too.
Some power files sit behind the utilities' public maps and can change without notice; the page then says "could not check".

## Change it
- Add a city or provider: edit `scripts/places.mjs`, then run `node scripts/build-map.mjs <file>` with Natural Earth's `ne_50m_admin_1_states_provinces_lakes.geojson` (public domain).
- Add a technology provider: add a line to `TECH` in `scripts/places.mjs`. Any Atlassian Statuspage or incident.io page works as is.
- Check website addresses: run `CHECK=1 npm run update` to log where each one leads.
- Change what counts as an incident: `scripts/parse.mjs`.

## Run locally
After changing `site/app.js` or `site/style.css`, run `npm run stamp`.
`npm test`, `npm run update`, then `npm start` and open http://localhost:8080

## Copyright
© 2026 Boreal Sentinel. All rights reserved. See [LICENSE](LICENSE).
