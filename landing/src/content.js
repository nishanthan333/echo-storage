import {
  Binary, FileX, ClockCounterClockwise, Key, Trash, Stack,
  Scales, TrayArrowDown, MagnifyingGlass, SignOut,
  PenNib, Cube, Factory, Megaphone, Certificate,
  HardDrives, Flask, Gavel, Tag, ChatCircleText, ImagesSquare, Scan,
  TShirt, Leaf, Bank, Buildings, Bed, Scroll, Clock, Receipt, FileArrowUp, MapPin,
} from '@phosphor-icons/react';
import teaRecordImg from '../images/tea1.png';

export const threats = [
  { icon: Binary, title: 'Bit rot', body: 'Storage media decays and flips bits. Files corrupt silently until someone opens them years later.', fix: 'Continuous fixity checks' },
  { icon: FileX, title: 'Format obsolescence', body: "Software stops opening yesterday's files, and nobody notices until it is too late.", fix: 'Format ID and migration' },
  { icon: ClockCounterClockwise, title: 'Context loss', body: 'Constant edits overwrite the original record and its history.', fix: 'Append-only versions' },
  { icon: Key, title: 'Permission loss', body: 'The data survives, but lost licences and scattered rules lock people out.', fix: 'Role-based access' },
  { icon: Trash, title: 'Accidental deletion', body: 'One click or one cleanup script, and years of work are gone.', fix: 'Two-person approval' },
  { icon: Stack, title: 'Departmental silos', body: 'Archives, design libraries and brand assets live in separate systems that never talk.', fix: 'One relational model' },
];

// Illustrative record for the object model section
export const exampleRecord = {
  image: teaRecordImg,
  imageAlt: 'Vintage tea tins handled with archival gloves, with tea terraces through the window',
  entity: 'Tea packaging design, 1972',
  kind: 'Physical object',
  links: [
    { icon: PenNib, type: 'Design file', label: 'Original label artwork scan' },
    { icon: Cube, type: 'Prototype', label: 'Tin caddy sample, 3D scan' },
    { icon: Factory, type: 'Production run', label: '1972 factory packing batch' },
    { icon: Megaphone, type: 'Campaign', label: 'Export trade fair display' },
    { icon: Certificate, type: 'Trademark filing', label: 'Brand mark registration' },
  ],
};

export const pillars = {
  govern: {
    icon: Scales, title: 'Govern', lede: 'Records that hold up in court and in audits.',
    items: ['Immutable log of every change, download and permission edit', 'Two-person approval for every deletion', 'Multi-month recovery window for defensible disposition', 'Write-once master files'],
  },
  acquire: {
    icon: TrayArrowDown, title: 'Acquire',
    items: ['API connectors, secure SFTP and web upload', 'Malware scanning on arrival', 'Embedded metadata extracted automatically'],
  },
  discover: {
    icon: MagnifyingGlass, title: 'Discover',
    items: ['Full-text, fielded and faceted search', 'Department-specific views', 'CCO-compliant taxonomies'],
  },
  exit: {
    icon: SignOut, title: 'Exit', lede: 'Your data is never held hostage.',
    items: ['Export the entire corpus at any time', 'Raw files and relational metadata', 'Hierarchies and complete audit logs', 'Open, standard format'],
  },
};

export const stakeholders = [
  { icon: HardDrives, role: 'CIOs', driver: 'Security and control', body: 'Proprietary data stays out of third-party SaaS and connects to your stack through APIs.' },
  { icon: Flask, role: 'Product design and R&D', driver: 'Innovation', body: 'Study how designs evolved and find inspiration without handling fragile originals.' },
  { icon: Gavel, role: 'Legal and compliance', driver: 'Risk reduction', body: 'Immutable audit logs, strict access controls and defensible deletion workflows.' },
  { icon: Megaphone, role: 'Brand and marketing', driver: 'Storytelling', body: 'Instant access to high-resolution heritage assets for faster campaign launches.' },
];

// Every AI feature has a manual equivalent, so AI can be switched off entirely
export const aiFeatures = [
  {
    icon: Tag, title: 'Metadata and tagging',
    on: 'Suggests titles, descriptions, materials, dates and CCO terms as files arrive. Nothing is saved until a person approves it.',
    off: 'Catalogue by hand with CCO-structured forms and controlled vocabularies.',
  },
  {
    icon: ChatCircleText, title: 'Search',
    on: 'Ask in plain language, like "red trainers from the 1990s with patent filings".',
    off: 'Full-text, fielded and faceted search across every record.',
  },
  {
    icon: ImagesSquare, title: 'Visual similarity',
    on: 'Find items that look alike, starting from an uploaded image or an existing record.',
    off: 'Browse through linked records, categories and filters.',
  },
  {
    icon: Scan, title: 'Text from scans and media',
    on: 'Pulls text from scans, labels and handwriting, and transcripts from audio and video.',
    off: 'Add transcriptions and notes manually, with full version history.',
  },
];

// Shown on the demo guide page (/demo)
export const demoChecklist = [
  'Upload items by drag-and-drop or bulk upload, and watch malware scanning and checksums run',
  "Re-verify an item's SHA-256 fingerprint to see fixity checking in action",
  'Catalogue items with CCO fields and controlled vocabularies',
  'Link an object to its design files, campaigns and documents',
  'Search with full-text, fielded and faceted filters',
  'Give your team roles and department-specific views',
  'Request a deletion, approve it as a second user, then restore it from recovery',
  'Review the audit log of everything your team did',
  'Export your demo items with their metadata and audit history',
];

// Sri Lankan sectors, in the order shown on the page. `featured` spans two columns, `wide` spans the full row.
export const industries = [
  { icon: TShirt, name: 'Apparel and textiles', body: 'Design archives, print and fabric libraries, and every garment linked to its tech pack, production run and buyer.', featured: true },
  { icon: Leaf, name: 'Tea and plantations', body: 'Brand heritage, packaging history, estate records and export documents in one place.' },
  { icon: Bank, name: 'Banking and finance', body: 'Tamper-proof records, full audit trails and deletion that stands up to regulators.' },
  { icon: Buildings, name: 'Diversified groups', body: 'One archive across every subsidiary, with views for each business.' },
  { icon: Bed, name: 'Hospitality and tourism', body: 'Hotel heritage, architecture and marketing assets ready for every campaign.' },
  { icon: Scroll, name: 'Public sector and universities', body: 'Records, manuscripts and research collections. We respond to tenders and can share a capability statement on request.', wide: true },
];

// "Made for Sri Lanka" points, beside the languages card
export const localPoints = [
  { icon: Clock, title: 'Support on Sri Lanka time', body: 'Help from a team working your hours, backed by the 1-year SLA.' },
  { icon: Receipt, title: 'Priced and invoiced in LKR', body: 'An annual licence in rupees, with purchase orders welcome.' },
  { icon: FileArrowUp, title: 'Help going digital', body: 'Starting from paper? We help you plan digitisation so your archive arrives ready to preserve.' },
  { icon: MapPin, title: 'Demo hosted close by', body: 'The free demo runs in a cloud region near Sri Lanka, so it stays quick to use.' },
];

// Ask your archive page (/ask): one example question per team, and what the answer contains
export const askJourneys = [
  {
    icon: Flask, team: 'Product design and R&D',
    question: 'Summarise every design change to our flagship range in 2020, and show the test reports that justified each one.',
    answer: ['A dated timeline of each material and design change', 'A chart of QA failures before and after the changes', 'Links to the change orders, meeting minutes and test reports behind them'],
  },
  {
    icon: Gavel, team: 'Legal and compliance',
    question: 'Compare the liability limits in all Tier 1 supplier contracts signed between 2015 and 2020.',
    answer: ['A table of suppliers and their liability caps', 'Clauses found by meaning, whatever wording each contract uses', 'A link to each original signed contract'],
  },
  {
    icon: Megaphone, team: 'Brand and marketing',
    question: 'Show how our logo changed across print ads in the 1990s, with the creative briefs behind each change.',
    answer: ['A timeline of the creative shifts', 'A gallery of the original ads', 'The briefs that guided each design'],
  },
  {
    icon: Factory, team: 'Operations and heritage',
    question: 'Put together the history of our 2005 factory launch: who was involved, what changed over the next decade, and the records that prove it.',
    answer: ['A table of the sponsors, engineers and contractors involved', 'A timeline of expansions and machinery upgrades', 'Links to the blueprints, board minutes and maintenance logs'],
  },
];
