<<<<<<< HEAD
# ChefLink Zambia · Phase 1

**Upgrading from the first ZIP?** Read [the upgrade and presentation guide](docs/UPGRADE.md) before changing your existing GitHub folder or Render service. Start in a separate folder and use fictional details.

A server-rendered website for a culinary staffing agency in Lusaka, Zambia. The project includes the company profile, a captioned 30-second film, a local service guide, a WhatsApp message builder and a private staff area backed by SQLite. Chefs can register, update profiles and apply for jobs. Staff can approve directory listings, publish vacancies and partner logos, and view traffic reports. The public site, admin area and API run in one Node.js process.
=======
# ChefLink Zambia

A server-rendered website for a culinary staffing agency in Lusaka, Zambia. The project includes the company profile, a captioned 30-second film, a local service guide, a WhatsApp message builder and a private enquiry inbox backed by SQLite. The public site, admin area and API run in one Node.js process.
>>>>>>> origin/main

## Start here in VS Code

1. Extract the ZIP. Open **File → Open Folder** and select **ChefLink-Zambia**, the folder containing **package.json** and **server.js**.
2. Install Node.js 24 LTS if needed. Open **Terminal → New Terminal** and run `node -v`. Use version 24 or later. The project uses the built-in SQLite module and has no third-party runtime packages.
3. Create the staff password once. Copy the generated password into a password manager. Every subsequent run generates a replacement password and signs out existing staff sessions.

```sh
npm run admin
```

4. Start the website in that terminal.

```sh
npm start
```

5. Open [the website](http://127.0.0.1:3000) and [the staff inbox](http://127.0.0.1:3000/admin). Keep the terminal running. Press Ctrl+C to stop the server.

If PowerShell blocks the npm script, use `npm.cmd run admin` and `npm.cmd start` or select Command Prompt as the VS Code terminal. The message about a missing optional .env file is harmless during local development. If the port is occupied, copy **.env.example** to **.env**, change PORT to 3001, restart and use that port in the URL.

**Use the Node server for the complete website.** Opening a template directly or using the VS Code Live Server extension skips the server routes and database. For a portable front-end demonstration, run `npm run preview` and open **ChefLink-Preview.html** in a browser. The preview has WhatsApp draft links, embedded media and public pages only. Staff login and website submissions require the Node server.

## Try the main journeys

<<<<<<< HEAD
- Go to **Get in touch**, choose an event and write a test message. **Continue to WhatsApp** opens a draft addressed to **+260 963 703 478**. Check the number and wording. Press Send inside WhatsApp only when you intend to deliver the message. This route does not create an inbox record.
- For a local database test, choose **Send via website** with a fictional contact such as `demo@example.org`. Keep the returned CL reference. Open **/admin**, search for that reference, change the status, export the list or delete the test item. The team needs to check this inbox for website enquiries. There is no external mail or WhatsApp notification service.
- Try **Chef account → Register**, then **Staff → Verification**, **Chef directory** and **Request staff**. Open **Jobs** to apply, and **/admin → Applications** to review submissions. A submission does not confirm a job or a booking.
- Open **/admin → Traffic** for reports. Use **Partners** to publish approved logos, descriptions and links. Read [the guide](docs/UPGRADE.md) for the complete walkthrough.
- Open the chat icon and try “chef for my wedding”, “cover for staff leave” or “I’m looking for work”. The guide uses local matching rules, including one first-visit welcome. It has no AI subscription, no chat logs and no connection to private enquiries.
- Select the palette icon to change between ChefLink classic, Royal blue, Warm orange and Midnight. On phones look under **Menu → Appearance**.
=======
- Go to **Hire a chef**, choose an event and write a test message. **Continue to WhatsApp** opens a draft addressed to **+260 963 703 478**. Check the number and wording. Press Send inside WhatsApp only when you intend to deliver the message. This route does not create an inbox record.
- For a local database test, choose **Send via website** with a fictional contact such as `demo@example.org`. Keep the returned CL reference. Open **/admin**, search for that reference, change the status, export the list or delete the test item. The team needs to check this inbox for website enquiries. There is no external mail or WhatsApp notification service.
- Try **For chefs → Register your interest**. This starts a career enquiry. A submission does not confirm a job or a booking.
- Open the chat icon and try “chef for my wedding”, “cover for staff leave” or “I’m looking for work”. The guide uses local matching rules, including one first-visit welcome. It has no AI subscription, no chat logs and no connection to private enquiries.
- Select the palette icon to change between Classic orange, Garden green, Wild berry and Midnight. On phones look under **Menu → Appearance**.
>>>>>>> origin/main
- Select **Watch our story**. English captions are available in the video controls. The company profile PDF is linked in the footer and on the About and Contact pages.

## Owner’s quick reference

| Purpose | Where to look |
| --- | --- |
| Edit services, business contact details, executive roster or the creator line | `src/content.js` |
<<<<<<< HEAD
| Public page layouts and copy | `src/pages.js`, `src/ui.js`, `src/portal.js` |
| Colour themes, mobile layout and typography | `public/style.css`, `public/platform.css`, `public/appearance.js` |
| Guide, WhatsApp, account forms, tracking and video controls | `public/site.js`, `public/platform.js` |
| Staff inbox and reporting | `public/admin.js`, `public/staff.js` |
| HTTP routes, public file allowlist and API protections | `server.js` |
| Database, validation and session logic | `src/database.js`, `src/platform.js` |
=======
| Public page layouts and copy | `src/pages.js` and `src/ui.js` |
| Colour themes, mobile layout and typography | `public/style.css` and `public/appearance.js` |
| Guide, WhatsApp draft, mobile navigation and video controls | `public/site.js` |
| Staff inbox interface | `public/admin.js` |
| HTTP routes, public file allowlist and API protections | `server.js` |
| Database, validation and session logic | `src/database.js` |
>>>>>>> origin/main
| Automatic backups | `src/snapshots.js` |
| Photos and original profile portraits | `public/images/` |
| Advert, captions and the nine-page company profile | `public/media/` |
| Deployment, data handling, backups and launch checks | [Hosting guide](docs/HOSTING.md) |
| Source mapping, contacts and advert script | [Content notes](docs/CONTENT.md) |

The WhatsApp number also appears in the film’s final frame. If it changes, update the film, site configuration and affected tests together. Keep the creator credit below the company’s footer information.

## Maintenance commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Restart the local server after changes to imported server modules |
| `npm test` | Run the built-in test suite with temporary databases and a simulated visitor form |
| `npm run backup` | Create a manual snapshot in your data folder’s backups directory |
| `npm run admin` | Create or replace the single staff password and revoke existing sessions |
| `npm run preview` | Rebuild the optional self-contained HTML demonstration from your current source |

Before launch, check the company contacts, user permissions, real devices and hosting configuration in [docs/HOSTING.md](docs/HOSTING.md). This archive includes no staff password, private database, real enquiries or hosting credentials.
