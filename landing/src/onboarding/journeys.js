import { TShirt, Leaf, Bank, Bed, HardHat, Scroll } from '@phosphor-icons/react';
// Portrait crops and picker thumbnails of the landing page photos, made by scripts/onboarding-images.sh
import apparelImg from '../../images/onboarding/apparel.webp';
import apparelThumb from '../../images/onboarding/apparel-thumb.webp';
import teaImg from '../../images/onboarding/tea.webp';
import teaThumb from '../../images/onboarding/tea-thumb.webp';
import bankImg from '../../images/onboarding/bank.webp';
import bankThumb from '../../images/onboarding/bank-thumb.webp';
import hotelImg from '../../images/onboarding/hotel.webp';
import hotelThumb from '../../images/onboarding/hotel-thumb.webp';
import archImg from '../../images/onboarding/arch.webp';
import archThumb from '../../images/onboarding/arch-thumb.webp';
import publicImg from '../../images/onboarding/public.webp';
import publicThumb from '../../images/onboarding/public-thumb.webp';

// One journey per domain in the mobile onboarding, in the order of DOMAIN_IDS (state.js).
// `label` must match an industry name in content.js. `accent` must keep 4.5:1 contrast on white.
// Every organisation, person and figure in `ask` is invented, like the chats on /ask.
export const JOURNEYS = [
  {
    id: 'apparel', label: 'Apparel and textiles', short: 'apparel', icon: TShirt,
    photo: apparelImg, thumb: apparelThumb, photoAlt: 'Machinists at work in a garment factory, with stacks of cut fabric beside them',
    accent: '#be185d', glow: 'rgb(236 72 153 / .3)',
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
    photo: teaImg, thumb: teaThumb, photoAlt: 'Terraced tea plantations on a hillside in Sri Lanka under a clear blue sky',
    accent: '#166534', glow: 'rgb(34 197 94 / .3)',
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
    photo: bankImg, thumb: bankThumb, photoAlt: "The clock tower in Colombo Fort, the city's historic financial district",
    accent: '#1e3a8a', glow: 'rgb(59 130 246 / .35)',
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
    photo: hotelImg, thumb: hotelThumb, photoAlt: 'A cafe entrance on a colonial street inside Galle Fort',
    accent: '#0e7490', glow: 'rgb(34 211 238 / .32)',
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
    photo: archImg, thumb: archThumb, photoAlt: 'An architect drawing a building plan by hand',
    accent: '#9a3412', glow: 'rgb(249 115 22 / .3)',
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
    photo: publicImg, thumb: publicThumb, photoAlt: 'An open Sinhala palm-leaf manuscript bound with cord, its leaves etched with drawings and script',
    accent: '#6d28d9', glow: 'rgb(139 92 246 / .3)',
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

// The landing page's industries with the visitor's own industry first and featured
export function tailorIndustries(list, label) {
  const i = list.findIndex(x => x.name === label);
  if (i < 0) return list;
  const chosen = { ...list[i], featured: true, wide: false };
  return [chosen, ...list.filter((_, k) => k !== i).map(x => (x.featured ? { ...x, featured: false } : x))];
}
