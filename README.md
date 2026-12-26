# Boreal Sentinel / Sentinelle boréale

Independent watch on Canada's critical services: reported cyber incidents, power, gas, water, telecom, banks, cloud and CCCS alerts, in English and French.

## Put it online for free
1. **Settings > Pages > Source: GitHub Actions**.
2. **Actions > Refresh and publish > Run workflow**.

It then refreshes about every 30 minutes. GitHub can pause scheduled jobs after
60 days without repository activity; re-enable it in the Actions tab.

## What each check means
- **Azure, AWS, Google Cloud:** the provider's own public feed. AWS and Google count Canadian regions and global issues; AWS also counts us-east-1.
- **Microsoft 365:** a link only.
- **Provider websites:** whether the public website answers. "Stopped answering" needs a site that worked in the last day and then failed two checks in a row. It never proves a hack or a service outage.
- **What the government is saying:** recent CCCS statements, and its guide to digital disruptions.
- **Reported incidents:** recent Global News headlines filtered by keywords in `scripts/parse.mjs`. Reports, not confirmed status. Check their terms before commercial use.
- **Power:** live customer counts for BC Hydro, Hydro-Québec and Nova Scotia Power (called major at 10,000+, or 5,000+ in Nova Scotia); links elsewhere. These files sit behind the utilities' public maps and can change without notice. Hydro-Québec's open data licence is non-commercial (CC BY-NC 4.0): get permission before making money from the site.
- **Water and gas:** official links and safety advice only; there is no national live source.
- **CCCS alerts:** official titles and links. "For everyone" or "For IT teams" is a simple keyword rule in `scripts/parse.mjs`.

If a source fails, the page says "Could not check".

## Run locally
`npm test`, `npm run update`, then `npm start` and open http://localhost:8080
