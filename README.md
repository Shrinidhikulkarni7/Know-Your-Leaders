# Public Record India

A source-led public discussion site about publicly documented adult children of India's Union Cabinet ministers. The roster uses the [Prime Minister's Office list dated 25 July 2026](https://www.pmindia.gov.in/en/news_updates/portfolios-of-the-union-council-of-ministers-2/). An empty field means **not verified**, not that a minister has no children or that the answer is negative.

The directory currently has **23 sourced adult profiles across 15 ministers**. Its searchable table and adjacent evidence panel show education, study country, reported residence, foreign citizenship, and direct source links. On narrow screens, the table scrolls sideways and the evidence panel follows it. The other minister rows show sourced family context or the absence of children reported by a cited review. Two profiles have a publicly reported country of residence. No foreign-citizenship claim has passed the evidence standard. Education claims include the date or degree where the source provides it. The [July 2026 Scroll investigation](https://scroll.in/article/1094109/education-crisis-in-india-puts-spotlight-on-cabinet-ministers-children-studying-abroad) was used to identify candidates; targeted checks of university, employer, company, government, and other reporting followed. The latest review added [Pankaj Singh’s Delhi and Noida institutions](https://ndtv.in/india/up-election-rajnath-singhs-son-pankaj-singh-contest-election-from-noida-read-profile-here-2729860) and [Santosh Kumar Suman’s degrees in Delhi and Bodh Gaya](https://myneta.info/biharmlc/candidate.php?candidate_id=291). This is not a review of every news source.

## Run

```sh
npm start
```

Open <http://localhost:4173>. On first run, the server creates `.local-admin-token` and prints the token path. Submissions and comments remain pending until approved through **Review queue** using that token. Data is saved in `data/forum.json`.

Set `PORT` to use a different port. `npm test` checks the server's API and moderation flow.

## Deploy on Vercel

Set the project **Root Directory** to the repository root and the Framework Preset to **Other**. The tracked `vercel.json` serves `public/` as the site and `api/data.js` supplies the directory data. Push this change and redeploy; no build command or environment variables are needed for the directory.

The hosted site currently displays the sourced directory in read-only mode. Community submissions, comments, and moderation use a local JSON file and moderator token; Vercel Functions cannot persist that file. The hosted controls stay hidden until durable storage and hosted moderation are added. Local `npm start` keeps the full forum workflow.

Vercel Web Analytics is loaded by the static HTML page. After enabling Analytics in the Vercel project, redeploy the latest commit; page views will then appear in the project's Analytics dashboard. The static site does not need an analytics npm package.

## Editorial rules

- Only adults may be named, and only when the relevant fact has already been reported by a reputable source or publicly disclosed by the person or institution.
- Every factual claim needs a direct public source. Studying in a country, working there, or holding a visa does not prove settlement or citizenship.
- Do not post schools of minors, precise addresses, contact details, live whereabouts, or rumours.
- Submissions are a queue for review, not automatically published facts. Correct or remove disputed claims promptly.

Before enabling the hosted forum, add persistent storage, abuse controls, account security, and a review process.
