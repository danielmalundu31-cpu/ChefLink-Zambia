# Hosting and operations

## Choose a host

<<<<<<< HEAD
Use a single Node.js 24 server with a writable persistent local disk and an HTTPS reverse proxy. Keep one application instance attached to that disk. The website saves enquiries, staff access, chef accounts, files, jobs, applications, traffic totals and published content to SQLite, so static-only hosting and temporary serverless filesystems will lose functionality or data. If you later need multiple servers, move the database, session store and rate limits to shared infrastructure first.

The public URL and hosting account belong to the site owner. This project does not publish anything automatically.

## Demo first

Read [the upgrade guide](UPGRADE.md) before using a host with temporary storage. In particular, redeploying may erase the previous demonstration database. The DEMO_MODE banner warns visitors to use fictional data. It does not technically block submissions. Use a restricted staging service for a private presentation.

=======
Use a single Node.js 24 server with a writable persistent local disk and an HTTPS reverse proxy. Keep one application instance attached to that disk. The website saves enquiries to SQLite, so static-only hosting and temporary serverless filesystems will lose functionality or data. If you later need multiple servers, move the database, session store and rate limits to shared infrastructure first.

The public URL and hosting account belong to the site owner. This project does not publish anything automatically.

>>>>>>> origin/main
## Configure the application

1. Upload the extracted source without local data or secrets. Run `npm test` before deploying. The project needs no build step or package downloads.
2. Create a private persistent directory, for example `/var/lib/cheflink`. Give only the application account and authorised administrators access. Keep it outside the public directory.
3. Set the environment variables below in the host dashboard or a local **.env** file. Use your real public domain. Do not commit the file.

```dotenv
NODE_ENV=production
SITE_URL=https://your-domain.example
HOST=0.0.0.0
PORT=3000
DATA_DIR=/var/lib/cheflink
AUTO_BACKUPS=1
TRUST_PROXY=0
```

4. If the host supplies PORT, use that value. When running behind a proxy on the same server, bind to `127.0.0.1`. If using a container, restrict incoming access to the host’s proxy or private network.
5. Set the start command to `npm start`. Use `/healthz` as the health check. Enable restart after a crash or reboot. Use a supported Node.js runtime and keep it patched.
6. After the persistent directory is mounted, open a private host shell with the same environment and run `npm run admin` once. Store the printed password securely. Avoid build logs, scripts or automatic restart hooks for this step. Running the command again invalidates the previous password and sessions.
7. Configure the domain, HTTPS certificate and HTTP-to-HTTPS redirect with your provider. The public URL must exactly match SITE_URL, including a nonstandard port if applicable. Omit a trailing slash and any path. Choose one canonical hostname, then redirect aliases to it.
8. Use the published domain to check the public home page and staff login. Production cookies require HTTPS. Test a fictitious enquiry, restart the application, and confirm the record remains in the staff inbox.

### Reverse proxy example

The following snippet fits inside an existing HTTPS Nginx server block. Adapt the port to your deployment. Keep request bodies, cookies and query strings containing contact details out of diagnostic logs.

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_http_version 1.1;
<<<<<<< HEAD
    client_max_body_size 8m;
}
```

With a single trusted proxy that always overwrites X-Real-IP and blocks direct access to the application, set TRUST_PROXY=1 so rate limits apply per visitor. Otherwise, keep it at 0. Behind a proxy with this setting off, visitors may share the proxy’s allowance. Throttling is local to the server process and resets on restart. The public form permits 12 attempts per 10 minutes per address. Staff sign-in permits eight. Chef registration and sign-in share a limit of twelve attempts per ten minutes. Adjust only after assessing real traffic. Where available, add host-level rate limiting.
=======
    client_max_body_size 32k;
}
```

With a single trusted proxy that always overwrites X-Real-IP and blocks direct access to the application, set TRUST_PROXY=1 so rate limits apply per visitor. Otherwise, keep it at 0. Behind a proxy with this setting off, visitors may share the proxy’s allowance. Throttling is local to the server process and resets on restart. The public form permits 12 attempts per 10 minutes per address. Sign-in permits eight. Adjust only after assessing real traffic. Where available, add host-level rate limiting.
>>>>>>> origin/main

### Optional Docker deployment

The included Dockerfile runs as the unprivileged node user. These commands assume a reverse proxy on the same host and a fresh named volume. Replace the example hostname before starting.

```sh
docker build -t cheflink-zambia .
docker volume create cheflink-data
docker run -d --name cheflink --restart unless-stopped -p 127.0.0.1:3000:3000 -e SITE_URL=https://your-domain.example -e TRUST_PROXY=1 -v cheflink-data:/app/data cheflink-zambia
docker exec -it cheflink npm run admin
```

Reuse the same named volume when upgrading. Keep the public domain on HTTPS. Exposing the raw application port to the internet would allow clients to supply their own proxy headers.

## Private records and backups

- The database file is `DATA_DIR/cheflink.sqlite`. SQLite may create additional WAL and SHM files during normal use. The database is created automatically, and staff access is disabled until credentials are set. The inbox supports one administrator credential. Keep it with the designated operator. Add individual accounts before giving wider staff access.
- Passwords are hashed with scrypt. A session lasts up to eight hours and sign-out revokes it. Application data is not encrypted inside SQLite. Use disk encryption and protect access to logs, exports and backups.
- The public form stores only website submissions. It uses an idempotency key for safe retries with unchanged content. WhatsApp opens a prefilled conversation through wa.me. The service guide uses client-side rules and keeps each conversation in memory.
- With SITE_URL set, automatic backups default to on. The application checks at startup and once an hour. The first check of each Lusaka calendar day creates a consistent SQLite snapshot in `DATA_DIR/backups`. Seven daily files are retained. For a separate snapshot use `npm run backup`. Manual snapshots do not rotate. A failed automatic backup logs an error, so monitor server logs and available disk space.
- Copy snapshots to encrypted, access-controlled storage on another system. A second file on the same disk cannot protect against disk loss. Test restore procedures periodically.
<<<<<<< HEAD
- To restore, stop the app, preserve the entire existing data directory and create an empty replacement directory. Copy the chosen snapshot there as `cheflink.sqlite`, restore private permissions and point DATA_DIR to that directory. Run `npm run admin` to replace restored credentials and revoke restored staff sessions. With the server stopped, clear the chef_sessions table using an authorised SQLite client before reopening restored data. Restart and verify known references. Keep the prior directory isolated until the restore is verified.
- Agree with the company on access, retention, deletion and backup rules before collecting real enquiries. Delete records from the inbox when no longer needed. Deletion does not remove previous exports or backups. Reflect the final policy in the privacy page. The contact form is intended for initial enquiries only. Chef CVs and portraits are stored as database blobs. Treat snapshots as confidential. Review all documents with appropriate malware protection and remove location metadata from photos. Include storage monitoring, new account abuse limits and retention reviews before production.
=======
- To restore, stop the app, preserve the entire existing data directory and create an empty replacement directory. Copy the chosen snapshot there as `cheflink.sqlite`, restore private permissions and point DATA_DIR to that directory. Run `npm run admin` to replace restored credentials and revoke restored sessions before opening the site. Restart and verify known references. Keep the prior directory isolated until the restore is verified.
- Agree with the company on access, retention, deletion and backup rules before collecting real enquiries. Delete records from the inbox when no longer needed. Deletion does not remove previous exports or backups. Reflect the final policy in the privacy page. The public form is intended for initial enquiries only.
>>>>>>> origin/main

## Launch checks

- Verify the WhatsApp destination on Android, iPhone and desktop. Review a draft without sending it. Get approval before sending any real test message.
- Try booking and career enquiries, incorrect data, repeat submission, staff login, status updates, exporting, sign-out and restoration on a staging copy.
- Check all four themes, the small-screen menu, keyboard navigation, text resizing, service guide, film controls, English captions and PDF download.
- Ask ChefLink to confirm names, roles, portrait permissions, logo use, contact numbers, creator details and the exact Facebook and TikTok URLs. Replace the search links when official profile URLs are available.
- Review the 30-second advert and commercial use rights for the supplied company materials. Confirm the current email and WhatsApp destination on the final frame before sharing it.
- Verify company approval of the public wording, privacy notice and procedures. Set up regular inbox checks and backups. No automated call, email or WhatsApp delivery is enabled.
