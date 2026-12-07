# Siam University Library: Book Preview

[![Tests](https://github.com/SUDARSUN-24/siam-library/actions/workflows/e2e.yml/badge.svg)](https://github.com/SUDARSUN-24/siam-library/actions/workflows/e2e.yml)

Students browse the library catalogue and read a short preview of each book: the cover, the
contents and the introduction. They see whether it is on the shelf and where, then borrow it in
person. Staff add books, upload page photos from a phone, mark books borrowed or returned and
print QR stickers. The site is in Thai and English.

| | |
| --- | --- |
| **What it is** | A book preview website for Siam University Library, built as my university project |
| **Live demo** | https://siam-library.vercel.app (the first load can take a few seconds) |
| **Case study** | https://sudasun.vercel.app/work/siam-library |
| **Stack** | Next.js 16, TypeScript, Tailwind CSS and shadcn/ui, PostgreSQL with Prisma, Auth.js, sharp, Playwright |
| **Run it** | See [Quick start](#quick-start-windows) below |
| **Tests** | 58 Playwright tests, each run at desktop and phone size. They run on GitHub Actions for every push and pull request |
| **What I built** | I built all of it myself: the design, the pages, the database, the staff area, the deployment and the tests |

![Home page: the headline 'Read before you borrow', a search box, three steps, and cards to browse by shelf](docs/screenshots/home.webp)

## Features

For students:
- Search by title, author, ISBN or the text inside the preview pages. Thai works too, even though it has no spaces between words.
- Browse by shelf, by category, or the whole catalogue with filters (available only, language, shelf, category) and sorting.
- Read a preview in a page viewer. Turn pages with buttons, the arrow keys, a swipe or the thumbnails.
- See if a book is available, which shelf and row it is on, and when a borrowed copy is due back.
- Switch between Thai and English. Dates use the Buddhist calendar in Thai.
- Scan the QR sticker on a book or shelf to open its page on a phone.

For library staff:
- Sign in with a password and two-step login (an authenticator app code, plus backup codes).
- Mark a book borrowed (due in 14 days) or returned with one button.
- Add and edit books. The next free book code on each shelf is suggested.
- Take preview page photos with the phone camera. A small document detector finds the page edges.
- Print an A4 sheet of QR stickers for books and shelves.
- Admins can delete books. New staff accounts are added with a command-line script.

![Catalogue: the search box, filters for availability, language and shelf, and a grid of book covers](docs/screenshots/catalogue.webp)

![A book page: details such as author, year and ISBN, the page viewer with thumbnails, and a QR code that opens the page](docs/screenshots/qr.webp)

## Architecture

- **Next.js app.** Every page is rendered on the server with React Server Components, so phones download little JavaScript. Small client components handle the page viewer, the photo upload and the filters. Forms save through Server Actions.
- **Prisma and PostgreSQL.** The data model is shelves, books, preview pages and users. A book's code (for example `A-001`) is the public ID in URLs and QR codes, so printed stickers keep working even if the database is rebuilt. Search uses the `pg_trgm` extension so small typos still find the book.
- **Auth.js.** Staff sign in with email and password, then a two-step code. Every admin page and every Server Action checks the user's role again on the server. Failed logins are rate-limited in the database.
- **Image upload.** The browser shrinks each photo first. The server checks the user and the file, then sharp rotates it, removes EXIF and GPS data and saves it as WebP with a random file name. Photos are private and only served through an API route that checks access.
- **QR stickers.** Each book and shelf page has a QR code made on the server with the `qrcode` package. The sticker sheet is a print layout with cut lines.
- **Hosting.** Vercel (Singapore region), Neon PostgreSQL and private Vercel Blob storage for the photos. A Dockerfile is included for a self-hosted server, but I have not tested it yet.

More detail, with diagrams, is in [REPORT.md](REPORT.md).

## Quick start (Windows)
```powershell
npm install
Copy-Item .env.example .env      # then edit secrets
npm run db:start                 # window 1: keep it open
npm run db:migrate; npm run db:seed; npm run dev   # window 2: http://localhost:3000
```
`npm run db:start` runs a real PostgreSQL server from npm, so you don't need to install
PostgreSQL or Docker. Staff area: `/admin`. Demo logins are in
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#6-demo-logins-local--docker-seed-only).

## Tests
58 end-to-end tests in Playwright. Each one runs at desktop Chrome size and at Pixel 7 phone
size, so a full run is 116 runs. 8 of those are skipped on purpose: phone-only checks skip at
desktop size and the other way round, and the Thai typo test only runs against the live Neon
database.

With the database running and the seed loaded:
```powershell
npx playwright install chromium    # first time only
npm run test:e2e
```
On GitHub Actions ([e2e.yml](.github/workflows/e2e.yml)) the tests run against a PostgreSQL
service container loaded with the same seed data.

## My role
This was my university project for the B.Sc. in Information Technology at Siam University.
I built it on my own: I planned it, designed the pages, wrote the front end and back end, set
up the database, deployed it and wrote the tests.

## Documentation
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): local setup, Vercel, Docker, backups, settings
- [docs/RUNBOOK.md](docs/RUNBOOK.md): what to do when something breaks
- [docs/STAFF_GUIDE.md](docs/STAFF_GUIDE.md): how library staff use the system
- [docs/PLAN.md](docs/PLAN.md): build phases
- [REPORT.md](REPORT.md): university project report
