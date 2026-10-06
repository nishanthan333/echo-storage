# Echo Spaces brand guidelines: voice and messaging

The source of truth for how Echo Spaces sounds and what it says. Visual identity (colour tokens, type, logo) lives in `landing/src/styles.css` and `landing/images/logo.svg`.

## Who we're talking to

Sri Lankan enterprises that hold collections they can't afford to lose: apparel and textile groups, tea and plantation companies, banks, diversified conglomerates, hotel groups, universities and public bodies.

| Reader | What keeps them up at night | What they need to hear |
|---|---|---|
| CIO / IT head | Data leaving the company, vendor lock-in, another SaaS to secure | It runs in our cloud account, deploys as code, and we can leave with everything |
| Legal and compliance | Evidence that won't hold up, deletions nobody can explain | Every change is logged, nothing is deleted without two people, records stay authentic |
| Brand and marketing | Heritage assets scattered or lost, slow campaigns | Find any heritage asset in seconds, with its story attached |
| Product design and R&D | Repeating past mistakes, fragile originals | Study how designs evolved, with the evidence, without touching the originals |
| Archivist / records lead | Bit rot, obsolete formats, standards | Fixity checks, format migration, CCO-standard cataloguing |

The buyer is usually the CIO or a business head. The champion is usually the archivist, brand lead or legal lead. Write the headline for the business reader and keep the technical proof one level down.

## Positioning

**Echo Spaces is the collections and preservation platform for Sri Lankan enterprises that want their company history kept safe and put to work, because it runs inside their own cloud, proves every record is authentic, and lets anyone ask the archive a question.**

Value proposition: for Sri Lankan enterprises whose history is scattered across drives, cabinets and departments, Echo Spaces is a collections management and digital preservation platform that keeps every record authentic and makes it useful to every team. Unlike cloud storage or overseas SaaS archives, it runs in the customer's own cloud, works in Sinhala, Tamil and English, and never holds their data hostage.

## Message architecture

**Primary message:** Your company's history, kept safe and put to work.

| # | Key message | Reader need | Proof points (all true today) |
|---|---|---|---|
| 1 | **Kept safe, and provably so.** Every record stays authentic for decades. | Risk, compliance, evidence | Continuous fixity checks; write-once master files; immutable audit log; two-person approval for deletion; recovery window; format identification and migration |
| 2 | **Put to work.** History becomes something teams use, not just store. | Value, speed, inspiration | Objects linked to their design files, campaigns and filings; department views; Ask your archive answers with cited sources |
| 3 | **Yours, entirely.** Your cloud, your rules, your exit. | Control, security, lock-in | Deploys into the customer's AWS, Azure or Google Cloud with Terraform/OpenTofu; AI runs inside the deployment; full export in an open format at any time |
| 4 | **Made for Sri Lanka.** Built for how Sri Lankan organisations work. | Fit, support, procurement | Sinhala, Tamil and English; priced and invoiced in LKR, purchase orders welcome; support on Sri Lanka time with a 1-year SLA; demo hosted nearby |

Order on the page: lead with 1 and 2 together (the promise), prove 1, show 2, reassure with 3, close with 4 and pricing.

### Elevator pitches

- **10 seconds:** Echo Spaces keeps your company's history safe and puts it to work, inside your own cloud.
- **30 seconds:** Most companies keep decades of designs, contracts and brand history in drives nobody trusts and cabinets nobody opens. Echo Spaces preserves every record so it stays authentic, links it to the story around it, and lets any team ask it questions. It runs in your own cloud account, in Sinhala, Tamil and English.
- **60 seconds:** add the proof: fixity checks and two-person deletion for legal; cited answers from Ask your archive for brand and R&D; deployment as code and a full open-format export for IT; one flat-price licence in LKR.

## Voice

We are a careful custodian with a practical streak: the archivist you trust with the originals, who also knows how to get things done.

| Trait | What it means | Do | Don't |
|---|---|---|---|
| **Assured** | We state what the product does, plainly, without hype | "Every change is logged." | "Revolutionary, best-in-class audit capabilities." |
| **Plain-spoken** | Business words first, technical terms only where the reader needs them, explained once | "Checks every file regularly to catch silent corruption (fixity checks)." | "Continuous fixity verification via cryptographic hashing." in a headline |
| **Concrete** | Show real objects, real teams, real outcomes | "A 1972 tea label, linked to its print run and trademark filing." | "Unlock the value of your data assets." |
| **Respectful of heritage** | History matters; we treat it with care, never as "content" | "Your company's history" | "Your legacy data" |
| **Grounded in Sri Lanka** | Local detail where it's true and useful | "Invoiced in LKR, supported on Sri Lanka time." | Generic "global enterprise" language |

### Tone by context

| Context | Tone |
|---|---|
| Headlines | Short, confident, a clear promise. Often a fragment. |
| Body copy | Plain, specific, one idea per sentence. |
| Risk and compliance | Calm and precise. Never fear-mongering. |
| AI | Matter-of-fact and in control: AI helps, people decide, it can be switched off. |
| Pricing and forms | Direct and reassuring. Say exactly what happens next. |

## Word list

| Use | Avoid | Why |
|---|---|---|
| Echo Spaces (possessive: Echo Spaces') | echo-storage, EchoSpaces | Product name; repo names stay technical |
| your company's history, your collection, records, items | legacy data, content, assets (alone) | Respect for what's being kept |
| kept safe, preserved, authentic | secured (alone), backed up | Preservation is more than storage |
| your own cloud, your cloud account | on-prem, self-hosted (in headlines) | Accurate and readable |
| one flat-price licence | per seat, tiers, plans by size | Pricing is never by organisation size |
| demo | trial | The free tier is a demo on request |
| AI suggests, people approve | AI decides, automatic | People stay in charge |
| catch, check, prove | leverage, unlock, seamless, elevate, empower, revolutionise | Concrete verbs beat filler |

Technical terms we keep, explained on first use: fixity (regular checks that a file hasn't changed), CCO (the cataloguing standard museums use), audit log, Terraform/OpenTofu (for IT readers only).

## Rules

- Sentence case for headings and buttons.
- British spelling (organisation, catalogue, licence as a noun).
- Numbers as numerals; LKR before the amount.
- Don't repeat the demo limits in more than three places on a page.
- Never claim zero hallucination or perfect accuracy for AI. Say answers cite their sources.
- Never imply price varies by organisation size or seats.
