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

The marketing site lives in [`landing/`](landing/) (Vite + React).

```bash
npm --prefix landing install
npm --prefix landing run dev      # http://localhost:5173
npm --prefix landing run build    # outputs landing/dist
```

### Deploying on Vercel

1. In Vercel, **Add New > Project** and import this GitHub repo.
2. Set **Root Directory** to `landing`. Build settings come from [`landing/vercel.json`](landing/vercel.json).
3. Deploy. Pushes to `main` go to production; other branches get preview URLs.

Before launch, set the Formspree form ID in `landing/src/WaitlistForm.jsx`.
