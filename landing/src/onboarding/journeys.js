import { TShirt, Leaf, Bank, Bed, HardHat, Scroll } from '@phosphor-icons/react';

// Every onboarding crop by name (images/onboarding/NAME.webp and NAME-thumb.webp), made by scripts/onboarding-images.sh
// from the landing page photos plus five CC0 photos: tea-misty-hills, galle-lighthouse and galle-ramparts
// (WordPress Photo Directory), old-books (Wikimedia Commons, "Maastricht-course 2023 - Opening up old books (3)")
// and construction-site (Flickr, Amsterdam free photos). CC0 means no credit is required.
const crops = import.meta.glob('../../images/onboarding/*.webp', { eager: true, import: 'default' });
const crop = name => crops[`../../images/onboarding/${name}.webp`];

// One journey per domain in the mobile onboarding, in the order of DOMAIN_IDS (state.js).
// `label` must match an industry name in content.js. `accent` must keep 4.5:1 contrast on white.
// `scenePhotos` are the backdrops of scenes 3–5; `recordPhotos` fill the three
// record cards in scene 3, in the order of `records`.
// Every organisation, person and figure in `ask` is invented, like the chats on /ask.
export const JOURNEYS = [
  {
    id: 'apparel', label: 'Apparel and textiles', short: 'apparel', icon: TShirt,
    photo: crop('apparel'), thumb: crop('apparel-thumb'), photoAlt: 'Machinists at work in a garment factory, with stacks of cut fabric beside them',
    accent: '#be185d', glow: 'rgb(236 72 153 / .3)',
    scenePhotos: [crop('fabric-sampler'), crop('team-prototype'), crop('industrial')],
    recordPhotos: [crop('team-prototype-thumb'), crop('fabric-sampler-thumb'), crop('apparel-thumb')],
    hero: 'Every garment, linked to its tech pack.',
    sub: 'Design archives, print and fabric libraries, and every garment linked to its tech pack, production run and buyer.',
    risk: { title: 'Scattered across inboxes', body: 'Prints, tech packs and buyer approvals sit in email threads and old drives. When a buyer asks, nobody can find the original.' },
    records: ['Tech pack SS24-118', 'Print library', 'Buyer PO 4471'],
    ask: {
      company: 'Corvane Apparel',
      question: 'Why did our product costs go up for EU orders?',
      answer: 'From the 2023 season, EU buyers asked for verified emissions data on every trim, which added audit costs to each garment.',
      source: { title: 'EU buyer letter: Supplier requirements', meta: '2022 · page 1', cited: 'verified emissions data for every trim and component' },
    },
  },
  {
    id: 'tea', label: 'Tea and plantations', short: 'tea', icon: Leaf,
    photo: crop('tea'), thumb: crop('tea-thumb'), photoAlt: 'Terraced tea plantations on a hillside in Sri Lanka under a clear blue sky',
    accent: '#166534', glow: 'rgb(34 197 94 / .3)',
    scenePhotos: [crop('tea-factory'), crop('tea-misty-hills'), crop('ceylon-tea-tin')],
    recordPhotos: [crop('old-books-thumb'), crop('tea-factory-thumb'), crop('ceylon-tea-tin-thumb')],
    hero: 'Generations of estate records, one search away.',
    sub: 'Brand heritage, packaging history, estate records and export documents in one place.',
    risk: { title: 'Fading on paper', body: 'Estate ledgers, tin labels and export papers are fading in cupboards, and many exist as a single copy.' },
    records: ['Estate ledger 1921', 'Export permit', 'Tin label art'],
    ask: {
      company: 'Mistvale Tea',
      question: 'When did we first export to Russia?',
      answer: 'The first recorded shipment left Colombo in March 1958: 120 chests of BOP grade for a buyer in Moscow.',
      source: { title: 'Estate ledger, Mistvale Estate', meta: '1958 · page 42', cited: '120 chests BOP, shipped per SS Kelani for Moscow' },
    },
  },
  {
    id: 'bank', label: 'Banking and finance', short: 'banking', icon: Bank,
    photo: crop('bank'), thumb: crop('bank-thumb'), photoAlt: "The clock tower in Colombo Fort, the city's historic financial district",
    accent: '#1e3a8a', glow: 'rgb(59 130 246 / .35)',
    scenePhotos: [crop('colombo-skyline'), crop('team-contract'), crop('archive-drawers')],
    recordPhotos: [crop('team-contract-thumb'), crop('bank-thumb'), crop('archive-drawers-thumb')],
    hero: 'Records that stand up to the regulator.',
    sub: 'Tamper-proof records, full audit trails and deletion that stands up to regulators.',
    risk: { title: 'One deletion breaks the trail', body: 'A single file deleted without approval, and the audit trail no longer holds up with the regulator.' },
    records: ['Loan file 88-213', 'Board minutes', 'KYC archive'],
    ask: {
      company: 'Harbourline Bank',
      question: 'Who approved the 2019 write-off?',
      answer: 'The Board Credit Committee approved it on 14 November 2019, with two directors abstaining.',
      source: { title: 'Board Credit Committee minutes', meta: 'November 2019 · item 6', cited: 'approved the write-off of LKR 42.6M, with two directors abstaining' },
    },
  },
  {
    id: 'hotel', label: 'Hospitality and tourism', short: 'hospitality', icon: Bed,
    photo: crop('hotel'), thumb: crop('hotel-thumb'), photoAlt: 'A cafe entrance on a colonial street inside Galle Fort',
    accent: '#0e7490', glow: 'rgb(34 211 238 / .32)',
    scenePhotos: [crop('galle-ramparts'), crop('team-magazines'), crop('galle-lighthouse')],
    recordPhotos: [crop('galle-lighthouse-thumb'), crop('hotel-thumb'), crop('team-magazines-thumb')],
    hero: "Your hotel's story, ready for every campaign.",
    sub: 'Hotel history, architecture and marketing photography, ready for every campaign.',
    risk: { title: 'Lost on an old laptop', body: 'Opening-day photos and old menus sit on retired laptops and in boxes, just when a campaign needs them.' },
    records: ['Opening photos 1972', 'Menu archive', 'Press clippings'],
    ask: {
      company: 'Saltwind Hotel, Galle',
      question: 'Which of our events gets the most press?',
      answer: 'The Sunday jazz nights: they featured in 21 of the 38 articles about our events since 2024.',
      source: { title: 'Press coverage log', meta: '2024–2026', cited: '21 featured the Sunday jazz nights' },
    },
  },
  {
    id: 'arch', label: 'Architecture and construction', short: 'architecture', icon: HardHat,
    photo: crop('arch'), thumb: crop('arch-thumb'), photoAlt: 'An architect drawing a building plan by hand',
    accent: '#9a3412', glow: 'rgb(249 115 22 / .3)',
    scenePhotos: [crop('team-blueprint'), crop('construction-site'), crop('colombo-skyline')],
    recordPhotos: [crop('arch-thumb'), crop('team-contract-thumb'), crop('construction-site-thumb')],
    hero: 'Every drawing, every revision, never lost.',
    sub: 'Drawings, revisions, approvals and site photos, linked by project.',
    risk: { title: 'Which revision was approved?', body: 'Drawings go through dozens of revisions. Years later, nobody can prove which one the council signed off.' },
    records: ['Drawing A-102 rev F', 'Approval letter', 'Site photos'],
    ask: {
      company: 'Lattice Architects',
      question: 'Which revision did the council approve?',
      answer: 'Revision F of drawing A-102, approved on 3 June 2024 with one condition on the eastern setback.',
      source: { title: 'Planning approval letter', meta: 'June 2024 · page 2', cited: 'Drawing A-102 revision F is approved, subject to condition 4 on the eastern setback' },
    },
  },
  {
    id: 'public', label: 'Public sector and universities', short: 'public sector', icon: Scroll,
    photo: crop('public'), thumb: crop('public-thumb'), photoAlt: 'An open Sinhala palm-leaf manuscript bound with cord, its leaves etched with drawings and script',
    accent: '#6d28d9', glow: 'rgb(139 92 246 / .3)',
    scenePhotos: [crop('peradeniya'), crop('old-books'), crop('conservator-gloves')],
    recordPhotos: [crop('palm-leaf-atthakatha-thumb'), crop('archive-drawers-thumb'), crop('old-books-thumb')],
    hero: 'Manuscripts and records, kept for centuries.',
    sub: 'Records, manuscripts and research collections, kept to the modern standards the 2025 national archives policy encourages.',
    risk: { title: 'Formats that stop opening', body: 'Scans and records saved today may not open on the computers of 2045, unless someone checks them.' },
    records: ['Palm-leaf MS 0412', 'Senate minutes', 'Theses 1968'],
    ask: {
      company: 'Hillcrest University Library',
      question: 'Which manuscripts mention Kandy?',
      answer: '14 palm-leaf manuscripts mention Kandy. The oldest is a land grant from the 1790s.',
      source: { title: 'Catalogue entry, MS 0412', meta: 'Palm-leaf manuscript · leaf 3', cited: 'a grant of paddy land near Kandy, recorded on six leaves' },
    },
  },
];

export const OTHER = { id: 'other', label: 'Other' };

// Example version counts for the three records on the "Kept safe" scene (phone and desktop)
export const RECORD_VERSIONS = [4, 2, 7];

// The landing page's industries with the visitor's own industry first and featured
export function tailorIndustries(list, label) {
  const i = list.findIndex(x => x.name === label);
  if (i < 0) return list;
  const chosen = { ...list[i], featured: true, wide: false };
  return [chosen, ...list.filter((_, k) => k !== i).map(x => (x.featured ? { ...x, featured: false } : x))];
}

// The photo a scene shows: the main photo for scenes 1–2, then each scene's own backdrop
export const scenePhoto = (journey, n) => (n < 2 ? journey.photo : journey.scenePhotos[n - 2]);
