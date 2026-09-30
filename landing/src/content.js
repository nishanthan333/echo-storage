import {
  Binary, FileX, ClockCounterClockwise, Key, Trash, Stack,
  Scales, TrayArrowDown, MagnifyingGlass, SignOut,
  PenNib, Cube, Factory, Megaphone, Certificate,
  HardDrives, Flask, Gavel,
} from '@phosphor-icons/react';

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
  entity: 'Field jacket, 1994 season',
  kind: 'Physical object',
  links: [
    { icon: PenNib, type: 'Design file', label: 'Pattern CAD, revision C' },
    { icon: Cube, type: '3D prototype', label: 'Scanned production sample' },
    { icon: Factory, type: 'Production run', label: '1994 manufacturing batch' },
    { icon: Megaphone, type: 'Campaign', label: 'Autumn catalogue shoot' },
    { icon: Certificate, type: 'Patent filing', label: 'Seam construction patent' },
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

// Size bands are placeholders: confirm with the business before launch
export const tiers = [
  { name: 'Growth', size: 'Up to 500 employees', body: 'Single-brand companies starting a formal heritage programme.' },
  { name: 'Enterprise', size: '500 to 5,000 employees', body: 'Multi-department organisations with active design and legal teams.', featured: true },
  { name: 'Global', size: '5,000+ employees', body: 'Multi-brand groups with collections across regions and business units.' },
];

export const sizeOptions = tiers.map(t => t.size);
export const hostOptions = ['AWS', 'Microsoft Azure', 'Google Cloud', 'Dedicated hosted environment', 'Not sure yet'];
export const roleOptions = ['CIO or IT leadership', 'Product design or R&D', 'Legal or compliance', 'Brand or marketing', 'Archivist or heritage manager', 'Other'];
