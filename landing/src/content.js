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

// Scripted chats on /ask, shown side by side. Every company, supplier, figure and document here is invented.
// Each turn reveals its blocks in order. A source's excerpt is split around the cited passage, which the preview highlights.
const YEARS_15_20 = ['2015', '2016', '2017', '2018', '2019', '2020'];
const YEARS_21_25 = ['2021', '2022', '2023', '2024', '2025'];

export const askChats = [
  {
    company: 'Mistvale Tea',
    team: 'Legal team',
    records: '1,284',
    turns: [
      {
        question: 'Compare the liability limits in all Tier 1 packaging supplier contracts signed between 2015 and 2020.',
        searching: 'Searching contracts, amendments and supplier files',
        found: '5 contracts matched across 1,284 records',
        intro: 'Mistvale Tea signed five Tier 1 packaging contracts in that period. Liability caps more than doubled once suppliers moved from plastic to plant-based materials.',
        blocks: [
          {
            type: 'table',
            columns: [{ label: 'Supplier' }, { label: 'Signed', num: true }, { label: 'Material' }, { label: 'Liability cap (LKR)', short: 'Liability cap', num: true }],
            rows: [
              { cells: ['Polvane Packaging', '2015', { badge: 'Plastic', tone: 'grey', text: 'Nylon mesh tea bags' }, '18.5M'] },
              { cells: ['Laminor Lanka', '2016', { badge: 'Plastic', tone: 'grey', text: 'Foil and plastic pouches' }, '22M'], flag: true },
              { cells: ['Greenstrand Fibres', '2018', { badge: 'Plant-based', tone: 'green', text: 'Abaca paper tea bags' }, '47.5M'] },
              { cells: ['Kandara Board Mills', '2019', { badge: 'Plant-based', tone: 'green', text: 'Recycled board cartons' }, '61M'] },
              { cells: ['Verdell Biofilms', '2020', { badge: 'Plant-based', tone: 'green', text: 'Compostable cellulose film' }, '52.8M'] },
            ],
          },
          { type: 'flag', text: "Laminor Lanka's 2016 contract has no cap on product recall costs. It is the only uncapped clause in the five." },
        ],
        sources: [
          { title: 'Supply agreement, Polvane Packaging', meta: '2015 · page 11, clause 14.2', before: "The Supplier's total liability under this Agreement shall not exceed ", cited: 'LKR 18,500,000 in any contract year', after: ', save for liability arising from fraud or wilful default.' },
          { title: 'Supply agreement, Laminor Lanka', meta: '2016 · page 8, clause 9.4', before: 'The limitation in clause 9.1 shall not apply to ', cited: 'costs arising from a product recall, which the Supplier shall bear in full', after: ', together with any associated regulatory penalties.' },
          { title: 'Supply agreement, Greenstrand Fibres', meta: '2018 · page 14, clause 12.1', before: "The Supplier's aggregate liability shall be limited to ", cited: 'LKR 47,500,000, inclusive of recall and food-contact claims', after: ', reviewed annually against order volume.' },
        ],
      },
      {
        question: 'How did dropping plastic affect quality complaints?',
        searching: 'Searching QA reports, complaint logs and board minutes',
        found: '23 QA reports and 6 sets of minutes matched',
        intro: 'Complaints rose for one year during the switchover, then fell well below their plastic-era level.',
        blocks: [
          {
            type: 'charts',
            charts: [
              { kind: 'line', title: 'Plastic share of packaging', labels: YEARS_15_20, values: [100, 94.6, 78.2, 41.7, 12.3, 4.8], unit: '%', min: 0, max: 100, aria: 'Plastic share of packaging fell from 100% in 2015 to 4.8% in 2020.' },
              { kind: 'bar', title: 'Quality complaints per 100k packs', labels: YEARS_15_20, values: [14.2, 15.1, 13.6, 21.4, 9.8, 7.3], max: 24, highlight: 3, note: 'Switchover', aria: 'Complaints per 100,000 packs: 14.2 in 2015, a peak of 21.4 at the 2018 switchover, down to 7.3 in 2020.' },
            ],
          },
          {
            type: 'bullets',
            items: [
              'The 2018 spike was mostly split or unsealed paper tea bags from the first heat-seal batch.',
              'It was fixed in March 2019, after Greenstrand Fibres lowered its sealing temperature.',
              'By 2020, complaints were 49% lower than in 2015.',
            ],
          },
        ],
        sources: [
          { title: 'QA report: Seal integrity review', meta: 'Q3 2018 · page 3', before: 'Of 412 complaints logged this quarter, ', cited: '61% relate to split or unsealed paper bags from batch GS-0418', after: '. Root cause under investigation with the supplier.' },
          { title: 'Board minutes', meta: 'March 2019 · item 6', before: 'The Board noted that ', cited: 'Greenstrand Fibres has reduced its sealing temperature, and seal failures have returned to normal levels', after: '. No further action required.' },
          { title: 'QA annual summary', meta: '2020 · page 2', before: 'Complaints per 100,000 packs fell to ', cited: '7.3, against 14.2 in 2015', after: ', the lowest since records began.' },
        ],
      },
    ],
  },
  {
    company: 'Corvane Apparel',
    team: 'Sourcing team',
    records: '3,906',
    turns: [
      {
        question: 'Which button manufacturers have we used in the last 5 years, and what margins did we make from changing suppliers?',
        searching: 'Searching supplier contracts, purchase orders and margin reports',
        found: '4 suppliers and 212 purchase orders matched',
        intro: 'Corvane Apparel bought buttons from four manufacturers since 2021. Moving from metal and resin to recycled and corozo buttons cut emissions from 8.6 kg to under 2 kg per 1,000 buttons.',
        blocks: [
          {
            type: 'table',
            columns: [{ label: 'Supplier' }, { label: 'Material' }, { label: 'Used' }, { label: 'LKR each', short: 'Price (LKR)', num: true }, { label: 'kg CO₂e / 1k', short: 'kg CO₂e / 1,000', num: true }],
            rows: [
              { cells: ['Brightcast Fasteners', { badge: 'Metal', tone: 'grey', text: 'Zinc alloy' }, '2021–23', '4.20', '8.6'] },
              { cells: ['Halcyon Resin Works', { badge: 'Resin', tone: 'grey', text: 'Polyester' }, '2021–24', '1.85', '4.1'] },
              { cells: ['Verda Trims', { badge: 'Recycled', tone: 'green', text: 'Recycled polyester' }, '2023–now', '2.35', '1.9'] },
              { cells: ['Nutleaf Corozo', { badge: 'Natural', tone: 'green', text: 'Corozo nut' }, '2024–now', '3.10', '0.7'] },
            ],
          },
          {
            type: 'charts',
            charts: [
              { kind: 'line', title: 'Gross margin on EU orders', labels: YEARS_21_25, values: [31.4, 30.8, 28.9, 30.2, 32.6], unit: '%', min: 26, max: 34, all: true, highlight: 2, note: 'Supplier switch', aria: 'Gross margin on EU orders: 31.4% in 2021, a low of 28.9% in 2023 during the supplier switch, up to 32.6% in 2025.' },
            ],
          },
        ],
        sources: [
          { title: 'Supply agreement, Brightcast Fasteners', meta: '2021 · page 4, clause 3.1', before: 'Unit price for 18L zinc-alloy shank buttons shall be ', cited: 'LKR 4.20 per piece, fixed for 24 months', after: ', exclusive of plating surcharges.' },
          { title: 'Supply agreement, Nutleaf Corozo', meta: '2024 · page 9, clause 7.2', before: 'The Supplier declares cradle-to-gate emissions of ', cited: '0.7 kg CO₂e per 1,000 buttons, verified annually by a third party', after: ', and shall share audit results with the Buyer.' },
          { title: 'Margin report', meta: 'FY2025 · page 4', before: 'Gross margin on EU orders reached ', cited: '32.6%, up from 28.9% in FY2023', after: ', driven by the sustainability premium agreed with three EU buyers.' },
        ],
      },
      {
        question: 'Why did our product costs go up for EU orders?',
        searching: 'Searching buyer letters, emissions audits and cost sheets',
        found: '14 cost sheets, 9 letters and 3 audits matched',
        intro: 'EU buyers began requiring verified supplier emissions data. Meeting that, and switching to cleaner buttons, raised button costs per garment by 41% between 2021 and 2024.',
        blocks: [
          {
            type: 'charts',
            charts: [
              { kind: 'bar', title: 'Button cost per garment (LKR)', labels: YEARS_21_25, values: [18.4, 19.1, 21.6, 22.8, 22.1], stack: [0, 0.6, 2.3, 3.1, 2.7], legend: ['Buttons', 'Emissions data and audits'], max: 28, aria: 'Button cost per garment rose from LKR 18.4 in 2021 to LKR 25.9 in 2024, of which LKR 3.1 was emissions data and audits, then eased to LKR 24.8 in 2025.' },
            ],
          },
          {
            type: 'bullets',
            items: [
              "From 2022, EU buyers asked for verified emissions data on every trim, to meet the EU's sustainability reporting rules (CSRD).",
              'Third-party audits and data collection added up to LKR 3.10 per garment by 2024.',
              'Costs peaked while old and new suppliers overlapped. A 6% premium agreed with three EU buyers lifted margins in 2025.',
            ],
          },
        ],
        sources: [
          { title: 'EU buyer letter: Supplier requirements', meta: '2022 · page 1', before: 'From the 2023 season, all suppliers must provide ', cited: 'verified emissions data for every trim and component', after: ', to support our reporting under the EU Corporate Sustainability Reporting Directive.' },
          { title: 'Emissions audit, Verda Trims', meta: '2023 · page 6', before: 'Recycled polyester buttons: ', cited: '1.9 kg CO₂e per 1,000 buttons, a 54% reduction against the resin baseline', after: '.' },
          { title: 'Board minutes', meta: 'September 2024 · item 4', before: 'The Board approved ', cited: 'a 6% sustainability premium agreed with three EU buyers from the 2025 season', after: ', offsetting higher trim and audit costs.' },
        ],
      },
    ],
  },
];
