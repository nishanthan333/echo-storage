# echo-storage
Future-proofing institutional memory. A next-generation archival platform combining CCO metadata standards, automated integrity pipelines, and lossless zero-lock-in data governance.

# Institutional Digital Archive & Preservation Platform

A production-ready digital preservation system designed to protect institutional assets against bit-level failure, storage obsolescence, format loss, and administrative chaos. Built to bridge the gap between rigorous archival governance and modern cloud-native reliability.

## 🏛️ Core Architectural Pillars

*   **1. Flexible, Automated Ingestion:** Multi-modal entry points (drag-and-drop UI, bulk shared storage, and APIs) with automated pre-flight processing—including virus scans, checksum calculation for bit-level fixity, format identification, and CCO metadata indexing.
*   **2. Bulletproof Content Governance:** Comprehensive audit trails for all modifications, coupled with strict safety nets (such as mandatory two-person approval workflows and recovery windows) to prevent accidental deletions.
*   **3. Post-Google Discovery & Access:** Lightning-fast full-text and fielded search, faceted filtering, in-browser asset rendering, and role-based access control (RBAC) for both internal teams and external users.
*   **4. Zero Lock-In (System Exit):** Lossless export capabilities allowing institutions to extract their complete digital corpus, file hierarchies, metadata structures, and audit logs at any time.

## 🛠️ Standards & Compliance
*   **Metadata Framework:** Native support for **Cataloguing Cultural Objects (CCO)** standards.
*   **Data Integrity:** Continuous checksum verification and automated migration pathways to guard against format and storage obsolescence.

## Landing page

The marketing site lives in [`landing/`](landing/): Vite + React, plus one Vercel Function
([`landing/api/request-access.js`](landing/api/request-access.js)) that stores demo and licence requests
in Neon Postgres.

### Run locally

The repo root is linked to the `echo-storage-cloud` Vercel project, so `vercel dev` serves the site and the API together.

```bash
vercel link --project echo-storage-cloud     # once, at the repo root
vercel env pull landing/.env.local           # once, gets DATABASE_URL
npm --prefix landing install
npm --prefix landing run db:setup            # once, creates the access_requests table
vercel dev --listen 5173                     # http://localhost:5173
```

`npm --prefix landing run dev` also works for UI-only changes, but the request form needs `vercel dev`.

### Reviewing requests

Submissions land in the `access_requests` table (schema in [`landing/db/schema.sql`](landing/db/schema.sql)).
Open it from the Vercel dashboard under **Storage > echo-storage-db**, and update `status`
(`new`, `contacted`, `approved`, `rejected`) as you work through them. `demo_terms_at` records when a
demo requester confirmed the demo guide (no sensitive uploads).

Each new request also emails `nishanthan@echomuseum.space` and `nishanthan333@gmail.com` through Resend ([`landing/api/_notify.js`](landing/api/_notify.js), `RESEND_API_KEY`, sent from
`send.echomuseum.space`). Reply to the email to reach the requester directly. If sending fails, the request
is still saved and the error appears in the function logs.

### Demo guide

`/demo` is a shareable page for demo users: what the demo includes, what to try, how to use each AI feature
with and without AI, and the notice not to upload sensitive files (the demo runs in our environment).
Link to it in approval emails. It has a "Copy link" button, and the request form links to it too.

### Company details

Fill in [`landing/src/company.js`](landing/src/company.js) (legal name, registration number, address, phone,
WhatsApp, email) before launch. Anything left as `null` is hidden, so the footer contacts and the WhatsApp button
only appear once their values are set.

### Deploying on Vercel

The project uses **Root Directory** `landing`; build settings come from [`landing/vercel.json`](landing/vercel.json).
`DATABASE_URL` is set on the project by the Neon integration. Pushes to `main` go to production;
other branches get preview URLs.
