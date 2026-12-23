# ChefLink Zambia · Phase 1

## Run the presentation privately

1. Extract the new ZIP into a separate folder. Open the folder that contains package.json in VS Code. Use Node.js 24. The app uses built-in SQLite and needs no dependency installation.
2. In a new terminal run `npm test`, then `npm run admin` once in this fresh folder. Save the generated password privately. Running the admin command again resets it.
3. Run `npm start`. Open [the website](http://127.0.0.1:3000) and open [staff sign-in](http://127.0.0.1:3000/admin) in another tab. Stop the server with Ctrl+C.
4. Use fictional names, a test-only password, example.org addresses and approved demonstration files. The database is created on first use. No test users, partner endorsements or applications are bundled.
5. To demonstrate on a laptop without a server, run `npm run preview` and open the generated HTML file. It contains the brochure pages, team, video and layouts. Use the Node application for search, accounts, applications, stored requests and reports.

## Walk through the main features

| Person | What to demonstrate |
| --- | --- |
| Chef | Open **Chef account → Register**, enter a profile and choose the directory consent setting. The optional CV is PDF up to 3 MB. The optional portrait is JPEG, PNG or WebP up to 2 MB. The email is the account name. |
| Staff | Open **Verification** in the staff area. Check identity, qualifications, portrait, consent and public text before approval. Keep unconfirmed profiles private. Revoke verification to remove a listing. |
| Client | On **Chef directory**, filter by skill, location, minimum years and availability. Expand a profile and select **Request This Chef**. An unavailable chef can still be visible, with an alternative link to find cover. |
| Client | Use **Request staff** to specify role, headcount, qualifications, budget, employment type, location and optional timing. The web submission returns a CL reference. Staff find it under **Enquiries**. Choosing WhatsApp instead opens a draft to +260 963 703 478. The client presses Send in WhatsApp. |
| Staff | Open **Jobs → Add vacancy**, enter a deadline and publish. An opening closes after the deadline day in Lusaka. Unpublish it earlier if it fills. |
| Chef | Sign in, open **Jobs**, choose a position and submit an introduction with permission to share the profile. A chef can apply privately. Each account can apply once per job. |
| Staff | Under **Applications**, review the introduction and current chef details. The application follows the current profile and CV. For an immutable record, implement application snapshots before relying on historical qualifications. |
| Chef | Change availability in **Chef account**. Untick consent and save to hide the profile and photo from the public immediately. Changing personal details, qualifications, portrait or CV requires another staff review. |
| Staff | Use **Partners → Add partner**. Enter the approved name, description, optional HTTPS address and an approved image up to 2 MB. Save as a draft or tick the publication box. Published partners appear near the bottom of the homepage. Unpublish to hide a logo and link. |
| Staff | Use **Publishing** to add a course, championship announcement, approved testimonial or news item. Published sections appear under Community. The three newest published entries also appear on the homepage. |

## Read the traffic report

Open **/admin → Traffic**. Select Today, 7, 30 or 90 days and use **Refresh**, **Export traffic CSV** or **Print or save as PDF**. The date boundaries use Lusaka time. Open the website in a separate browser tab, visit a few public pages, scroll to a published logo and wait one second. Refresh Traffic to see the results.

- **Page views** count public page loads, including reloads. The report excludes staff and account pages.
- **Estimated visits** use a timestamp in the browser tab. A newly opened tab or a gap of at least 30 minutes between page loads can start a new visit. Two tabs can count twice. These figures do not identify unique people.
- **Traffic sources** group referring websites into search, social, other sites or direct/unknown. Private apps and browsers can hide the source.
- **Impressions** count a profile card or a loaded partner logo once per page load when at least half stays visible for one uninterrupted second in a visible tab. Expanding a profile, choosing a chef and clicking a partner link are separate events.
- **Actions** include guide opens, video starts, WhatsApp drafts and direct WhatsApp link clicks. ChefLink cannot tell whether a draft was sent or a booking was made.
- **Accuracy** depends on browser support and network delivery. Blocking scripts, privacy preferences and automated activity can affect results. Use these figures as estimates. They start when this release runs. They cannot reconstruct older visits or search-engine impressions.
- **Privacy** — only counts by date, event and approved page, source or listing key are stored in the metrics table. Visitors can turn off reporting on Privacy. The app respects Do Not Track and Global Privacy Control. Hosting logs and recruitment records are separate.

## Keep the current GitHub project

Your deployment is unchanged until you publish an update. A new repository is unnecessary. Compare your current files first if you made changes after the original ZIP.

1. In the **original** Git folder run `git status`. Save any uncommitted work and back up the existing database with `npm run backup`. Keep a separate protected copy of your data and settings.
2. On a clean working tree create a feature branch.

```sh
git switch -c cheflink-phase-1
```

3. Copy the contents of the new ChefLink-Zambia folder into the existing folder containing server.js. Merge any local customisations. Keep the existing .git, .env and data directories. Do not put the new folder inside the old project as a second website.
4. Run `npm test` and review the changes with `git status --short`. Running the new server against an existing v1 database adds tables and preserves the inbox. Use a separate test database before upgrading real records. Keep the old code and its matching backup together for a rollback.
5. Stage the project files and inspect the list. Stop if it contains secrets, customer information, databases or exports.

```sh
git add README.md docs package.json package-lock.json public scripts src test server.js .env.example
git diff --cached --stat
```

6. When ready for review, save the update and send the new branch to your private repository.

```sh
git commit -m "Add ChefLink recruitment, traffic reports and partner publishing"
git -c http.version=HTTP/1.1 push -u origin cheflink-phase-1
```

Keep the demo on its existing branch until approved. Review the branch in GitHub before merging. A hosting service watching main may deploy as soon as you merge.

## Demonstration hosting

Keep a free service with temporary storage for demonstrations using fictional data only. A restart, redeploy or idle shutdown can erase records, accounts, uploads, partners and analytics. Export any reports you need before changing the service. CSV exports cannot restore the full database. Avoid collecting actual personal information on a public demo.

- For a separate demonstration service, choose the feature branch and use Node 24. Use `npm test` as the build check, `npm start` as the start command and `/healthz` as the health endpoint. Configure HOST as 0.0.0.0, NODE_ENV as production, and SITE_URL as the complete public HTTPS origin with no trailing slash. Leave the port to the host. Set DEMO_MODE to 1 for a warning banner.
- If your host has no private terminal, run `npm run host-admin` on your **own computer**. Save the password privately and copy only the separate verifier line into the host’s secret setting named ADMIN_VERIFIER. This initialises the first staff account when a database is empty. It never replaces an existing staff password. Do not put either value into Git, screenshots, chat or build logs.
- On a persistent installation, remove the bootstrap setting after setup. Use `npm run admin` in the host’s private shell for resets. The local and hosted databases are separate.
- For real use, follow [Hosting and operations](HOSTING.md), including durable storage, encrypted off-site backups, tested recovery, site access and upload limits. Confirm the roster and permissions in [Content notes](CONTENT.md). A public submission is not a booking or an employment guarantee.

## Delivery plan

**Phase 1 · Included.** Chef accounts and profiles, consent and staff verification, searchable directory, job publishing and application receipt, staffing requests, partner publishing, website analytics, official palette, office details, team sheet and the original media. The staff area currently has a single administrator. Verification is a human review.

**Phase 2 · Publishing is ready.** The editor supports Academy training and workshops, Championship announcements, partner logos, chef success stories, client testimonials and Newsroom updates. To populate it, collect approved partner details, quotes with permission, workshop outlines, dates, eligibility, official competition rules and application links. Course registration, competition entries, judging and event management remain future work.

**Phase 3 · Planned.** Add role-specific chef and client dashboards, application stages and history, internal messages, calendars and booking confirmations. Define cancellation and refund terms before integrating payments. Add digital contracts, opt-in notifications, staff roles and audit logs. Keep financial and signature providers in testing until the business approves the process.

**Before accepting real applicant records.** Arrange email ownership verification and password recovery, staff multi-factor protection, malware scanning and photo metadata removal, an account removal process, retention rules, encrypted storage and tested backups. Current file checks cover headers and size. No automatic malware scanner, email delivery, automated identity checks, payment processor or AI service is connected.

