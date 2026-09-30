# Landing Page Design

**Goal:** pre-launch waitlist page to collect leads and open demo conversations.

**Positioning (from the Strategy & Architecture PDF):** white-label, self-hosted collections management and digital preservation platform for corporate collections. Buyers: CIOs, product design and R&D, legal and compliance, brand and marketing.

**Design:** Frosted Daylight. Light-only theme, web glassmorphism over a fixed blue/cyan glow layer, one blue accent, Geist + Geist Mono, Phosphor icons. Motion limited to hover/active, disabled under reduced motion.

## Build
- Vite + React in `landing/`. Content arrays in `src/content.js`.
- Deployed on Vercel with Root Directory `landing`; config in `landing/vercel.json`.
- Waitlist form posts to Formspree (`FORMSPREE_ID` placeholder).

## Sections
1. Glass pill nav.
2. Hero: headline, subline, email form; live SHA-256 fixity card (text or file, in-browser).
3. From passive archive to active collection: reduce risk vs create value.
4. Six threats, open grid.
5. Object model: entity vs asset, visual discovery, silo reduction; example linked record.
6. Four pillars bento (Govern featured).
7. Self-hosted and white-label deployment: clouds, Docker, Terraform/OpenTofu.
8. Teams: four stakeholders as glass tiles over a photo band.
9. Pricing: licensed by organisation size, 1-year support SLA included, no prices.
10. Zero lock-in card.
11. Waitlist form: email, company, size, hosting, role.

## Rules
- One CTA label ("Join the waitlist") everywhere.
- No fake logos, testimonials or invented metrics; example record is labelled.
- No em-dashes in page copy.
- Tier size bands and photo slots are placeholders until confirmed.
