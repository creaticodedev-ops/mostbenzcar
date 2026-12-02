# MOST BENZ CAR local development

This project runs against its own database, `mostbenzcar_dev`. Do not point `MONGODB_URI` at another agency's database. The server refuses legacy database names and remote hosts unless `MBC_ALLOW_REMOTE_DB=true` is set for an independent MOST BENZ CAR database.

## Prerequisites

- Node.js 20 or newer
- npm
- On Windows PowerShell, call `npm.cmd` if script execution is disabled

MongoDB does not have to be installed separately. `npm run dev` downloads a local MongoDB 7 binary and stores data in `server/.mongo/`. If MongoDB is already listening on `127.0.0.1:27017`, that instance is used instead. The database name must be `mostbenzcar_dev`.

## First run

From the repository root:

```bash
npm.cmd install --ignore-scripts
npm.cmd install --prefix server
npm.cmd run dev
```

`npm run dev` prepares `server/.env`, starts MongoDB, seeds development data, starts the API on port 3000, and starts the site on port 5173 when it is not already running.

Temporary passwords are written only to `server/.dev-credentials.local`. That file is gitignored. Replace every password before production use. Running the seed again does not rotate passwords. Set `SEED_RESET_PASSWORDS=true` for one run if you need new passwords.

## Commands

| Action | Command |
| --- | --- |
| Full local stack | `npm.cmd run dev` |
| Prepare env and seed only | `npm.cmd run seed:dev` |
| MongoDB only | `npm.cmd run mongo:dev` |
| API only | `npm.cmd --prefix server run start` |
| Site only | `npm.cmd --prefix client run dev -- --host 127.0.0.1 --port 5173` |
| Local API checks | `npm.cmd --prefix server run test:local` |
| Frontend production build | `npm.cmd --prefix client run build` |

## URLs

- Public site: http://127.0.0.1:5173/
- API: http://127.0.0.1:3000/
- Health: http://127.0.0.1:3000/health
- Administration and staff login: http://127.0.0.1:5173/owner
- Super Admin login: http://127.0.0.1:5173/superadmin/login

## Accounts

The seed creates three development accounts for MOST BENZ CAR:

- Super Admin, role `superadmin`, platform access
- Agency owner, role `owner`, full agency access
- Staff, role `owner` linked to the agency owner, limited to dashboard, fleet, bookings, customers, locations, calendar, and contracts

There is no separate `staff` value in the user role enum. Staff uses the same `/owner` login and the agency's vehicles and reservations.

## Disabled integrations

ImageKit, SMTP, WhatsApp, Stripe, and analytics are empty by default. The public site, reservations, and dashboard still run. Uploading a new vehicle photo requires ImageKit. Email and WhatsApp are not sent. Payments in seeded data are offline cash records.

Seeded vehicles, prices, pickup points, customers, invoices, and contracts are fictional development data. They are not confirmed commercial offerings.

## Restart

Stop the process with Ctrl+C and run `npm.cmd run dev` again. The database files and the accounts remain.
