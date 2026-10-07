import {
  Binary, FileX, ClockCounterClockwise, Key, Trash, Stack,
  Scales, TrayArrowDown, MagnifyingGlass, SignOut,
  PenNib, Cube, Factory, Megaphone, Certificate,
  Flask, Gavel, Tag, ChatCircleText, ImagesSquare, Scan,
  TShirt, Leaf, Bank, Buildings, Bed, Scroll, HardHat, Clock, Receipt, FileArrowUp, MapPin,
  ShieldCheck, LinkSimple, Lifebuoy, Translate,
} from '@phosphor-icons/react';
// Landing page media. Pexels licence (free, no attribution required) unless noted.
// Ceylon tea tin: CC0, Alf van Beem, via Wikimedia Commons.
import teaRecordImg from '../images/ceylon-tea-tin.jpg';
import textileImg from '../images/textile-factory.jpg';
import teaFactoryImg from '../images/tea-factory.jpg';
import clockTowerImg from '../images/colombo-clock-tower.jpg';
import skylineImg from '../images/colombo-skyline.jpg';
import galleImg from '../images/galle-fort.jpg';
import peradeniyaImg from '../images/peradeniya.jpg';
import architectureImg from '../images/architectural-drawing.jpg';
import prototypeImg from '../images/team-prototype.jpg';
import contractImg from '../images/team-contract.jpg';
import magazinesImg from '../images/team-magazines.jpg';
import blueprintImg from '../images/team-blueprint.jpg';
// Comparison page media. Manuscript: public domain (US National Library of Medicine, via Wikimedia Commons).
// Everything else: Pexels licence (free, no attribution required).
import manuscriptImg from '../images/palm-leaf-manuscripts.jpg';
import serverImg from '../images/server-blades.jpg';
import helpingImg from '../images/helping-colleague.jpg';
import conservatorImg from '../images/conservator-gloves.jpg';
import streetImg from '../images/pettah-street.jpg';
import catalogueVideo from '../videos/card-catalogue.mp4';
import cataloguePoster from '../images/card-catalogue-poster.jpg';

export const threats = [
  { icon: Binary, title: 'Bit rot', body: 'Storage media decays and flips bits. Files corrupt silently until someone opens them years later.', fix: 'Regular integrity (fixity) checks' },
  { icon: FileX, title: 'Format obsolescence', body: "Software stops opening yesterday's files, and nobody notices until it's too late.", fix: 'Format checks and migration' },
  { icon: ClockCounterClockwise, title: 'Context loss', body: 'Constant edits overwrite the original record and its history.', fix: 'Every version kept' },
  { icon: Key, title: 'Permission loss', body: 'The files survive, but lost licences and scattered access rules lock people out.', fix: 'Role-based access' },
  { icon: Trash, title: 'Accidental deletion', body: 'One click or one cleanup script, and years of work are gone.', fix: 'Two-person approval' },
  { icon: Stack, title: 'Departmental silos', body: 'Archives, design libraries and brand assets live in separate systems that never talk.', fix: 'One connected archive' },
];

// Illustrative record for the object model section
export const exampleRecord = {
  image: teaRecordImg,
  imageAlt: 'A vintage red Finest Ceylon Tea tin showing a steward carrying a cup of tea',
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
    items: ['A permanent log of every change, download and permission edit', 'Two people must approve every deletion', 'Deleted items stay recoverable for months', 'Master files can never be overwritten'],
  },
  acquire: {
    icon: TrayArrowDown, title: 'Acquire',
    items: ['Upload on the web, by secure file transfer (SFTP) or through the API', 'Every file scanned for malware on arrival', 'Dates, camera details and other embedded data read automatically'],
  },
  discover: {
    icon: MagnifyingGlass, title: 'Discover',
    items: ['Search by keyword, field or filter', 'A tailored view for each department', 'Catalogued to the CCO museum standard'],
  },
  exit: {
    icon: SignOut, title: 'Exit', lede: 'You can leave at any time, with everything.',
    items: ['Export your whole archive whenever you like', 'Files, catalogue records and folder structure', 'Complete audit logs and permissions', 'In an open, standard format, ready for whatever comes next'],
  },
};

// Every AI feature has a manual equivalent, so AI can be switched off entirely
export const aiFeatures = [
  {
    icon: Tag, title: 'Metadata and tagging',
    on: 'Suggests titles, descriptions, materials, dates and catalogue terms as files arrive. Nothing is saved until a person approves it.',
    off: 'Catalogue by hand with structured forms based on the CCO museum standard.',
  },
  {
    icon: ChatCircleText, title: 'Search',
    on: 'Ask in plain language, like "red trainers from the 1990s with patent filings".',
    off: 'Search every record by keyword, field or filter.',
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
  { icon: TShirt, name: 'Apparel and textiles', body: 'Design archives, print and fabric libraries, and every garment linked to its tech pack, production run and buyer.', featured: true, image: textileImg, imageAlt: 'Machinists at work in a garment factory, with stacks of cut fabric beside them' },
  { icon: Leaf, name: 'Tea and plantations', body: 'Brand heritage, packaging history, estate records and export documents in one place.', image: teaFactoryImg, imageAlt: 'A worker sorting fresh tea leaves in a Sri Lankan tea factory' },
  { icon: Bank, name: 'Banking and finance', body: 'Tamper-proof records, full audit trails and deletion that stands up to regulators.', image: clockTowerImg, imageAlt: 'The clock tower in Colombo Fort, the city\'s historic financial district' },
  { icon: Buildings, name: 'Diversified groups', body: 'One archive across every subsidiary, with a separate view for each business.', image: skylineImg, imageAlt: 'Modern high-rise buildings on the Colombo skyline' },
  { icon: Bed, name: 'Hospitality and tourism', body: 'Hotel history, architecture and marketing photography, ready for every campaign.', image: galleImg, imageAlt: 'A cafe entrance on a colonial street inside Galle Fort' },
  { icon: HardHat, name: 'Architecture and construction', body: 'Drawings, revisions, approvals and site photos, linked by project, so you can always show which version was signed off.', wide: true, image: architectureImg, imageAlt: 'An architect drawing a building plan by hand' },
  { icon: Scroll, name: 'Public sector and universities', body: "Records, manuscripts and research collections. Sri Lanka's first National Policy on Archives and Records Management, approved in 2025, encourages modern, standards-based record keeping. We respond to tenders and can share a capability statement on request.", wide: true, image: peradeniyaImg, imageAlt: 'A University of Peradeniya building on a grassy hill under a blue sky', link: { href: 'https://archives.gov.lk/home/nationalpolicy', label: 'Read the national policy' } },
];

// "Made for Sri Lanka" points, beside the languages card
export const localPoints = [
  { icon: Clock, title: 'Support on Sri Lanka time', body: 'Help from a team working your hours, with a 1-year support agreement (SLA).' },
  { icon: Receipt, title: 'Priced and invoiced in LKR', body: 'An annual licence in rupees, with purchase orders welcome.' },
  { icon: FileArrowUp, title: 'Help going digital', body: 'Starting from paper? We help you plan digitisation so your archive arrives ready to preserve.' },
  { icon: MapPin, title: 'Demo hosted close by', body: 'The free demo runs in a cloud region near Sri Lanka, so it stays quick to use.' },
];

// Ask your archive page (/ask): one example question per team, and what the answer contains
export const askJourneys = [
  {
    icon: Flask, team: 'Product design and R&D', image: prototypeImg, imageAlt: 'A designer holding a tablet showing a 3D model beside a 3D printer',
    question: 'Summarise every design change to our flagship range in 2020, and show the test reports that justified each one.',
    answer: ['A dated timeline of each material and design change', 'A chart of QA failures before and after the changes', 'Links to the change orders, meeting minutes and test reports behind them'],
  },
  {
    icon: Gavel, team: 'Legal and compliance', image: contractImg, imageAlt: 'A hand signing a printed contract on a clipboard', imagePosition: 'center 55%',
    question: 'Compare the liability limits in all Tier 1 supplier contracts signed between 2015 and 2020.',
    answer: ['A table of suppliers and their liability caps', 'Clauses found by meaning, whatever wording each contract uses', 'A link to each original signed contract'],
  },
  {
    icon: Megaphone, team: 'Brand and marketing', image: magazinesImg, imageAlt: 'A stack of open magazines with printed photographs', imagePosition: 'center 65%',
    question: 'Show how our logo changed across print ads in the 1990s, with the creative briefs behind each change.',
    answer: ['A timeline of the creative shifts', 'A gallery of the original ads', 'The briefs that guided each design'],
  },
  {
    icon: Factory, team: 'Operations and heritage', image: blueprintImg, imageAlt: 'A hard hat and a key resting on a building floor plan', imagePosition: 'center 72%',
    question: 'Put together the history of our 2005 factory launch: who was involved, what changed over the next decade, and the records that prove it.',
    answer: ['A table of the sponsors, engineers and contractors involved', 'A timeline of expansions and machinery upgrades', 'Links to the blueprints, board minutes and maintenance logs'],
  },
];

// Scripted chats on /ask, shown in one row. Every company, supplier, figure and document here is invented.
// Each turn reveals its blocks in order. A source's excerpt is split around the cited passage, which the preview highlights.
const YEARS_15_20 = ['2015', '2016', '2017', '2018', '2019', '2020'];
const YEARS_21_25 = ['2021', '2022', '2023', '2024', '2025'];
const QUARTERS_24_26 = ['Q4 24', 'Q1 25', 'Q2 25', 'Q3 25', 'Q4 25', 'Q1 26', 'Q2 26', 'Q3 26'];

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
          { type: 'flag', text: "* Laminor Lanka's 2016 contract has no cap on product recall costs. It is the only uncapped clause in the five." },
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
  {
    company: 'Saltwind Hotel, Galle',
    team: 'Events & F&B team',
    records: '2,417',
    turns: [
      {
        question: 'How did our Sunday jazz nights, Friday pool parties and Tuesday and Thursday yoga sessions perform over the last 2 years? Include bar sales and press coverage.',
        searching: 'Searching POS reports, event logs, press articles and guest reviews',
        found: '402 events, 104 bar reports and 38 articles matched',
        intro: 'Jazz nights earned the most per event and drew the most press. Pool parties brought crowds but suffered in the monsoon, and yoga mainly drove spa bookings and reviews.',
        blocks: [
          {
            type: 'table',
            columns: [{ label: 'Event' }, { label: 'Days' }, { label: 'Events', num: true }, { label: 'Bar sales per night (LKR)', short: 'Bar sales / night', num: true }, { label: 'Articles', num: true }],
            rows: [
              { cells: ['Jazz Night', 'Sun', '101', '486k', '21'] },
              { cells: ['Pool Party', 'Fri', '98', '312k', '9'] },
              { cells: ['Yoga & Wellness', 'Tue, Thu', '203', '41k', '8'] },
            ],
          },
          {
            type: 'charts',
            charts: [
              { kind: 'line', title: 'Jazz night bar sales per quarter (LKR)', labels: QUARTERS_24_26, values: [4.9, 5.4, 5.8, 6.1, 6.0, 6.7, 7.2, 7.9], unit: 'M', min: 0, max: 9, aria: 'Jazz night bar sales rose from LKR 4.9M in Q4 2024 to LKR 7.9M in Q3 2026.' },
            ],
          },
          { type: 'flag', text: 'Pool parties dip in the monsoon: 9 of 16 events from May to August were moved indoors or cancelled.' },
        ],
        sources: [
          { title: 'Bar sales report: Jazz Sundays', meta: 'Q3 2026 · page 2', before: 'Average bar takings on jazz Sundays reached ', cited: 'LKR 608,000 a night, our highest for any recurring event', after: '.' },
          { title: 'Coastline Travel magazine', meta: 'March 2026 · page 34', before: 'On Sunday nights the terrace at Saltwind ', cited: 'turns into the best live-jazz venue on the south coast', after: ', with tables booked weeks ahead.' },
          { title: 'Events calendar review', meta: 'August 2025 · page 5', before: 'Pool party attendance fell during the south-west monsoon, ', cited: 'with 9 of 16 events from May to August moved indoors or cancelled', after: '.' },
        ],
      },
      {
        question: 'Draft an email to the General Manager proposing a second jazz night on Wednesdays.',
        searching: 'Gathering figures and sources for the email',
        found: 'Drafted from 6 sources',
        intro: 'Here is a draft. Copy it into your email app and edit it as you like.',
        blocks: [
          {
            type: 'email',
            to: 'Dilani Wickramasinghe, General Manager',
            subject: 'Proposal: a second weekly jazz night from January',
            body: [
              'Hi Dilani,',
              'Over the last two years, our Sunday jazz nights have been our strongest recurring event. They averaged LKR 486,000 in bar sales a night, against LKR 312,000 for Friday pool parties, and earned 21 of the 38 press articles about our events.',
              'Demand is still growing. Jazz bar sales rose from LKR 4.9M to 7.9M a quarter, and Sunday tables are regularly booked out weeks ahead.',
              'I would like to propose a second jazz night on Wednesdays from January, as a three-month trial. If a Wednesday does 60% of a typical Sunday, it would add around LKR 3.8M in bar sales a quarter.',
              "Could we discuss this at next week's management meeting?",
              'Best regards,\n[Your name]',
            ],
          },
        ],
        sources: [
          { title: 'Bar sales summary', meta: 'FY2025–26 · page 1', before: 'Average bar sales per event night: ', cited: 'Jazz LKR 486,000, Pool Party LKR 312,000, Yoga LKR 41,000', after: '.' },
          { title: 'Press coverage log', meta: '2024–2026', before: 'Of 38 articles mentioning Saltwind events, ', cited: '21 featured the Sunday jazz nights', after: '.' },
          { title: 'Table bookings report', meta: 'Q3 2026 · page 3', before: 'Sunday terrace tables were ', cited: 'fully booked on 11 of 13 jazz nights this quarter', after: ', most of them two or more weeks in advance.' },
        ],
      },
    ],
  },
];

// Comparison page (/competitors). Alternatives are named by type only, never by company.
// `tile` picks the benefit's tile in the comparison page's grid (see .why-bento in styles.css)
export const whyBenefits = [
  { icon: Key, tile: 'own', title: 'You own everything', body: "Echo Spaces runs in your own AWS, Azure or Google Cloud account, with your encryption keys, your audit logs and your provider's multi-zone backups. Nothing sits on someone else's servers.", image: serverImg, imageAlt: 'Rows of server blades lit blue in a data centre' },
  { icon: Lifebuoy, tile: 'run', title: 'We can run it for you', body: 'No cloud team? We set up and manage your cloud account. The first year is free.', image: helpingImg, imageAlt: 'A colleague leaning in to help a man working on a laptop' },
  { icon: LinkSimple, tile: 'story', title: 'Every record connected to its story', body: 'A palm-leaf manuscript sits beside its scans, transcriptions and conservation notes, so context is never lost.', image: manuscriptImg, imageAlt: 'An open Sinhala palm-leaf manuscript bound with cord, its leaves etched with drawings and script' },
  { icon: ShieldCheck, tile: 'plain', title: 'Preserved, not just stored', body: 'Regular integrity checks catch silent corruption, ageing formats are flagged for migration, and nothing is deleted without two people approving it.', image: conservatorImg, imageAlt: 'Gloved hands of a conservator handling a fragile artefact on a work table' },
  { icon: ChatCircleText, tile: 'plain', title: 'Ask your archive', body: 'Ask a question in plain language and get an answer with links to the original records.', link: { href: '/ask', label: 'See example answers' }, video: catalogueVideo, poster: cataloguePoster },
  { icon: Translate, tile: 'local', title: 'Made for Sri Lanka', body: 'Catalogue and search in Sinhala, Tamil and English. Pay your licence in LKR, and get support on Sri Lanka time.', image: streetImg, imageAlt: 'A busy shopping street in Pettah, Colombo, lined with shop signs' },
];

// true = yes, false = not a standard feature, a string = partial or depends on the provider
export const compareColumns = ['Echo Spaces', 'Local storage services', 'Document management systems', 'Outsourced records services'];
export const compareRows = [
  { label: 'Runs in your own cloud account', values: [true, false, 'Varies', false] },
  { label: 'Automatic backups in more than one location', values: [true, true, 'Varies', 'Varies'] },
  { label: "Regular checks that files haven't changed", values: [true, 'Partly', 'Partly', false] },
  { label: 'Ageing file formats flagged for migration', values: [true, false, false, false] },
  { label: 'Objects linked to their designs, campaigns and filings', values: [true, false, 'Partly', false] },
  { label: 'Ask questions, get answers with sources', values: [true, false, 'Search only', 'Search only'] },
  { label: 'Catalogue in Sinhala and Tamil', values: [true, false, 'Varies', 'Varies'] },
  { label: 'Export everything in an open format', values: [true, 'Your files', 'Varies', 'Varies'] },
  { label: 'Run for you if you have no IT team', values: [true, true, 'Varies', true] },
];

export const goodToKnow = [
  { q: 'Where does my data live?', a: "In your own cloud account, in a region you choose. No major cloud provider has a Sri Lanka region yet, so most customers choose a nearby one such as Mumbai or Singapore. That also keeps a copy of your archive away from local power and flood risks. When a Sri Lanka region opens, we'll help you move your archive there." },
  { q: 'Is it allowed to store our data outside Sri Lanka?', a: "For most companies, yes. Sri Lanka's Personal Data Protection Act lets companies transfer personal data abroad when the right safeguards are in place. Government ministries, departments and local authorities have extra limits on some personal data. We'll walk you through it, and your legal adviser should confirm what applies to you." },
  { q: 'Is Echo Spaces ISO certified?', a: "Echo Spaces itself isn't. Your archive runs on AWS, Microsoft Azure or Google Cloud, whose infrastructure is independently certified to ISO/IEC 27001, 27017 and 27018 and audited under SOC 2. Echo Spaces adds its own controls on top: a permanent audit log, two-person approval for deletion and role-based access." },
  { q: 'Which currency will we pay in?', a: 'Your Echo Spaces licence is priced and invoiced in LKR. Your cloud provider bills separately, in US dollars, for the storage and computing you use. We help you size it during the licence call.' },
  { q: 'Do we need our own cloud team?', a: 'No. We can set up and run the cloud account for you. The first year is free, and after that it continues as an optional paid service. Prefer to run it yourselves? We deploy it and support your IT team for the first year.' },
  { q: 'What about records that are still on paper?', a: 'We help you plan digitisation, from what to scan first to how to describe it, so your archive arrives ready to preserve.' },
  { q: 'Can we leave?', a: 'Yes, at any time. One export packages your files, catalogue records, folder structure, audit logs and permissions in an open format. And because Echo Spaces already runs in your own account, nothing is held anywhere else.' },
];

// Comparison page trust section. Cloud providers appear as names only (their logo licences don't cover this use);
// tool logos are Simple Icons SVGs, shown to say what Echo Spaces is deployed with.
export const trustClouds = ['AWS', 'Microsoft Azure', 'Google Cloud'];
export const trustCertifications = ['ISO/IEC 27001', 'ISO/IEC 27017', 'ISO/IEC 27018', 'SOC 2'];
export const trustComplianceLinks = [
  { label: 'AWS', href: 'https://aws.amazon.com/compliance/programs/' },
  { label: 'Azure', href: 'https://learn.microsoft.com/en-us/azure/compliance/' },
  { label: 'Google Cloud', href: 'https://cloud.google.com/security/compliance' },
];
