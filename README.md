# Know Your Leaders

A source-led directory of where adult children of Indian political leaders studied. The public page opens on the verified adult profiles. The wider leader index is available as a separate view; an empty education field means **not verified**, not that a leader has no children.

There are **60 sourced adult education profiles across 44 leader records**. The country summary counts each named adult profile once, in the country of their last documented study. Earlier study countries remain in the education description but do not contribute to the chart or country filter. A study country does not establish where someone later settled. The table and evidence panel link the education and family relationship sources. News and forum discussions can identify candidates; published claims need confirmation in parliamentary biographies, election affidavits, university pages, official statements or established reporting. A forum post alone is not treated as evidence.

The optional index has **727 office records**: 30 names from the [Cabinet Secretariat roster dated 30 November 2026](https://cabsec.gov.in/about-us/council-of-ministers), 106 other Union Cabinet members with service overlapping December 2006–2024 from [Orgpedia's Cabinet Secretariat order data](https://github.com/orgpedia/cabsec), 494 chief, deputy chief and state cabinet minister records from [ForPublicOrg's 17 September 2026 state-government snapshot](https://github.com/ForPublicOrg/rankyourpolitician/blob/main/data/seed/state_government.json), 75 chief minister records in 20 states with terms overlapping December 2006–2022 from [TCPD-CMID](https://github.com/tcpd/cm-data-release), two separately sourced former Bihar and Telangana chief ministers, and 20 separately sourced party leaders. Each row links to its office source. The state snapshot is dated; it is not a claim that every listed minister still holds office today. Office records can repeat a person who held multiple roles.

**Coverage limit:** This is not a complete 20-year inventory of state cabinets or every prominent party figure. State cabinet archives are decentralized, and the TCPD release covers 20 states through 2022. The Union tenure dataset is derived from published appointment orders and may omit or duplicate intervals; we group its rows by person. The listed `period` for a Union leader is the first and last date in the matching data, not a claim of continuous service.

[Scroll's July 2026 investigation](https://scroll.in/article/1094109/education-crisis-in-india-puts-spotlight-on-cabinet-ministers-children-studying-abroad) helped identify several candidates, followed by individual source checks. This is not a review of every news source. We do not infer an adult child's education, residence, or citizenship from a politician's office record.

The [Orgpedia dataset](https://github.com/orgpedia/cabsec) and [ForPublicOrg project](https://github.com/ForPublicOrg/rankyourpolitician) are MIT licensed. TCPD-CMID is credited to the Trivedi Centre for Political Data, Ashoka University; see its [repository and citation instructions](https://github.com/tcpd/cm-data-release). The `sources/` files are selected fields from the three source downloads, with original CSV line numbers for the Union and chief minister records. Run `python3 build-leader-index.py` to reproduce the published `leader-index.js` snapshot.

## Run

```sh
npm start
```

Open <http://localhost:4173>. The local server retains the forum API prototype, but the public interface now focuses on the directory.

Set `PORT` to use a different port. `npm test` checks the server's API and moderation flow.

## Deploy on Vercel

Set the project **Root Directory** to the repository root and the Framework Preset to **Other**. The tracked `vercel.json` serves `public/` as the site and `api/data.js` supplies the directory data. Push this change and redeploy; no build command or environment variables are needed for the directory.

The hosted site displays the sourced directory. The old local forum API is not exposed in the public interface; Vercel Functions cannot persist its JSON file.

Vercel Web Analytics is loaded by the static HTML page. After enabling Analytics in the Vercel project, redeploy the latest commit; page views will then appear in the project's Analytics dashboard. The static site does not need an analytics npm package.

## Editorial rules

- Only adults may be named, and only when the relevant fact has already been reported by a reputable source or publicly disclosed by the person or institution.
- Every published education detail needs a direct public source.
- Do not publish schools of minors, precise addresses, contact details, live whereabouts, or rumours.

Before enabling a hosted forum, add persistent storage, abuse controls, account security, and a review process.
