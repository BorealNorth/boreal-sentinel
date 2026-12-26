# Boreal Sentinel / Sentinelle boréale

Independent watch on Canada's critical services: reported cyber incidents, power, gas, water, telecom, banks, cloud and CCCS alerts, in English and French.

## Put it online for free
1. **Settings > Pages > Source: GitHub Actions**.
2. **Actions > Refresh and publish > Run workflow**.

It then refreshes about every 30 minutes. GitHub can pause scheduled jobs after
60 days without repository activity; re-enable it in the Actions tab.

## What the page shows
- **Map:** electricity, gas and water providers for 55 cities (`scripts/places.mjs`), and whether each provider's website answers.
- **Cloud and technology:** 33 providers read from their own status feeds (`scripts/tech.mjs`), plus Canadian technology companies whose website we check.
- **What Canada depends on:** the 10 official critical infrastructure sectors and whether each service's website answers.
- **Government messages:** Cyber Centre news and guidance, plus cyber items from every department in the Canada.ca news feed.
- **Emergency alerts:** active, non-weather alerts from Alert Ready.
- **Reported incidents:** Global News headlines matched by keyword.
- **Power:** live counts for BC Hydro, Hydro One, Hydro-Québec and Nova Scotia Power.
- **For experts:** Cyber Centre advisories, CISA's exploited flaws, `data.json`, `feed-en.xml`, `feed-fr.xml` and `feed-tech.xml` (provider incidents).

The rules and limits are published on the page itself, under "Sources, rules and limits". Each run also publishes which sources worked.

## Before commercial use
Hydro-Québec's open data licence is non-commercial (CC BY-NC 4.0). Check Global News' and Alert Ready's terms too.
Some power files sit behind the utilities' public maps and can change without notice; the page then says "could not check".

## Change it
- Add a city or provider: edit `scripts/places.mjs`, then run `node scripts/build-map.mjs <file>` with Natural Earth's `ne_50m_admin_1_states_provinces_lakes.geojson` (public domain).
- Add a technology provider: add a line to `TECH` in `scripts/places.mjs`. Any Atlassian Statuspage or incident.io page works as is.
- Check website addresses: every run logs where each one led and its page title (Actions tab, "site |" lines).
- Change what counts as an incident: `scripts/parse.mjs`.

## Run locally
`npm test`, `npm run update`, then `npm start` and open http://localhost:8080
