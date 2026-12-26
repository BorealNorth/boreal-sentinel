# Boreal Sentinel / Sentinelle boréale

Independent watch on Canada's critical services: reported cyber incidents, power, gas, water, telecom, banks, cloud and CCCS alerts, in English and French.

## Put it online for free
1. **Settings > Pages > Source: GitHub Actions**.
2. **Actions > Refresh and publish > Run workflow**.

It then refreshes about every 30 minutes. GitHub can pause scheduled jobs after
60 days without repository activity; re-enable it in the Actions tab.

## What the page shows
- **Map:** electricity, gas and water providers for 21 cities (`scripts/places.mjs`), and whether each provider's website answers.
- **Government messages:** Cyber Centre news and guidance, plus cyber items from every department in the Canada.ca news feed.
- **Emergency alerts:** active, non-weather alerts from Alert Ready.
- **Reported incidents:** Global News headlines matched by keyword.
- **Power:** live counts for BC Hydro, Hydro-Québec and Nova Scotia Power.
- **For experts:** Cyber Centre advisories, CISA's exploited flaws, `data.json`, `feed-en.xml` and `feed-fr.xml`.

The rules and limits are published on the page itself, under "Sources, rules and limits". Each run also publishes which sources worked.

## Before commercial use
Hydro-Québec's open data licence is non-commercial (CC BY-NC 4.0). Check Global News' and Alert Ready's terms too.
Some power files sit behind the utilities' public maps and can change without notice; the page then says "could not check".

## Change it
- Add a city or provider: edit `scripts/places.mjs`, then run `node scripts/build-map.mjs <file>` with Natural Earth's `ne_50m_admin_1_states_provinces_lakes.geojson` (public domain).
- Change what counts as an incident: `scripts/parse.mjs`.

## Run locally
`npm test`, `npm run update`, then `npm start` and open http://localhost:8080
