/**
 * Organisational facts: scale, positioning, quality system.
 *
 * No dates are asserted anywhere in this file. The reference material carries
 * achievements but not the years they occurred, and inventing a founding date
 * would be the one thing a credibility-led site cannot afford.
 */

export type Stat = {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  caption: string;
  /** Formatting hint for the count-up component. */
  decimals?: number;
};

/**
 * Headline scale (homepage hero band, About) and physical capacity
 * (Facilities, homepage site record).
 *
 * Both are empty. Every figure they held — 20,000+ GLP studies, 275+
 * clients, 50+ countries, 150,000 sq ft, 450+ instruments, 350+ staff,
 * 70+ clean rooms — was the reference organisation's (brfchennai.com), and
 * was removed on 27 Nov 2026 at the client's instruction. The bands that
 * render them hide while these are empty; enter NSRL's own audited figures
 * here and they return.
 */
export const scaleStats: Stat[] = [];

export const capacityStats: Stat[] = [];

/* -------------------------------------------------------------------------- */
/*  Positioning                                                               */
/* -------------------------------------------------------------------------- */

export const positioning = {
  eyebrow: "Contract research organisation",
  headline: "Complete preclinical research, start to finish.",
  lead: "NutriScience Research Laboratory provides multidisciplinary testing and research services to support the safety, quality and regulatory assessment of agrochemicals, industrial chemicals, and food and feed additives.",
  supporting:
    "Our seven scientific divisions bring complementary expertise to each project, coordinating study planning, testing and reporting with clear communication and documented sample handling.",
} as const;

export type Differentiator = {
  index: string;
  title: string;
  body: string;
  metric?: string;
};

export const differentiators: Differentiator[] = [
  {
    index: "01",
    title: "One custodian, seven divisions",
    body: "Most programmes fragment across three or four vendors, and every handover is a place where context is lost and timelines slip. Here, chemistry, toxicology, ecotoxicology, entomology and microbiology sit inside one building and one quality system.",
    metric: "7 divisions",
  },
  {
    index: "02",
    title: "Welfare treated as data quality",
    body: "An explicit 3Rs framework — extended with rehabilitation — is not a compliance overlay. A stressed animal is a poor model, and the welfare programme exists because the science depends on it.",
    metric: "3Rs + R",
  },
  {
    index: "03",
    title: "Evidence kept for a decade",
    body: "Raw data, blocks, slides and samples are archived for ten years on RAID servers held both on-site and off-site. A study is only defensible for as long as the material behind it survives.",
    metric: "10 years",
  },
];

/* -------------------------------------------------------------------------- */
/*  Study lifecycle — the process, not an invented history                    */
/* -------------------------------------------------------------------------- */

export type LifecycleStage = {
  index: string;
  /** Which part of the study this stage belongs to, for grouped layouts. */
  phase: "Before the study" | "During the study" | "After the study";
  title: string;
  body: string;
  detail?: string;
};

export const studyLifecycle: LifecycleStage[] = [
  {
    index: "01",
    phase: "Before the study",
    title: "Scope",
    body: "We start from the authority that will read the dossier, not from the study list. The endpoints, guidelines and species follow from that decision.",
    detail: "Regulatory strategy · guideline mapping · study design",
  },
  {
    index: "02",
    phase: "Before the study",
    title: "Receipt",
    body: "Test items enter through a controlled Test Item Control Office with separate storage zones for pharmaceutical and non-pharmaceutical products. Sponsors receive confirmation within 48 hours.",
    detail: "TSC / TICO · segregated storage · 48-hour receipt",
  },
  {
    index: "03",
    phase: "Before the study",
    title: "Characterise",
    body: "Identity, purity, concentration and stability are established in chemistry before a dose is prepared. Every number generated downstream depends on this step being right.",
    detail: "Identity · purity · stability guidance",
  },
  {
    index: "04",
    phase: "During the study",
    title: "Conduct",
    body: "Studies run with continuous in-life monitoring and veterinary oversight. Divisions run in parallel where the science allows, which is where the timeline is actually won.",
    detail: "GLP conduct · in-life monitoring · parallel divisions",
  },
  {
    index: "05",
    phase: "During the study",
    title: "Audit",
    body: "An independent Quality Assurance unit audits the study against the protocol and the GLP principles. QA reports to management, not to the study director.",
    detail: "Independent QA · protocol compliance · phase inspection",
  },
  {
    index: "06",
    phase: "After the study",
    title: "Report",
    body: "Data are compiled into a study report written for the submitting authority, with the raw data traceable from every conclusion back to the instrument that produced it.",
    detail: "Traceable reporting · regulatory format",
  },
  {
    index: "07",
    phase: "After the study",
    title: "Archive",
    body: "Raw data, specimens and reports are held for ten years with redundant backup on RAID servers, on-site and off-site.",
    detail: "10-year archive · on-site and off-site redundancy",
  },
];

/* -------------------------------------------------------------------------- */
/*  Quality system                                                            */
/* -------------------------------------------------------------------------- */

export const qualityPillars = [
  {
    title: "Ethical compliance",
    body: "Studies are planned and conducted within applicable ethical frameworks, with required reviews and approvals completed before work begins.",
  },
  {
    title: "Animal welfare",
    body: "Documented care procedures, veterinary oversight and health monitoring support animal welfare throughout the study.",
  },
  {
    title: "Employee safety",
    body: "Safe handling procedures, appropriate protective equipment and staff training support the safe management of chemicals and biological materials.",
  },
  {
    title: "Data security",
    body: "Controlled access, documented backups and organised archiving help protect study data, confidentiality and record traceability.",
  },
  {
    title: "Timely completion",
    body: "Realistic schedules, progress monitoring and clear communication support study completion within agreed timelines.",
  },
];

export const qualitySystems = [
  {
    title: "Test item management",
    subtitle: "Receipt & traceability",
    body: "Documented receipt, identification, storage and handling procedures support test item integrity and traceability throughout each study.",
  },
  {
    title: "Data management",
    subtitle: "Security & retention",
    body: "Controlled access, regular backups and organised archiving protect study records and support retrieval within agreed retention periods.",
  },
  {
    title: "Quality assurance",
    subtitle: "Independent review",
    body: "Independent inspections and documented reviews of procedures, records and reports support the quality of every study.",
  },
];

export const threeRs = [
  {
    letter: "R",
    word: "Replacement",
    body: "Use suitable non-animal methods, including in vitro and in silico approaches, wherever they can meet the study objectives and applicable requirements.",
  },
  {
    letter: "R",
    word: "Refinement",
    body: "Refine procedures, housing and handling to minimise pain and distress, supported by appropriate care, monitoring and humane endpoints.",
  },
  {
    letter: "R",
    word: "Reduction",
    body: "Use the minimum number of animals needed to produce scientifically reliable results through sound study design and appropriate analysis.",
  },
  {
    letter: "R",
    word: "Rehabilitation",
    body: "Consider post-study care and rehabilitation where appropriate, guided by veterinary assessment and applicable ethical requirements.",
  },
];

/**
 * Research and capabilities.
 *
 * These replace a set of superlative "firsts" — India's first
 * nano-fertiliser registration, India's largest ecotoxicology department,
 * reports accepted by the FDA and EMA. Those were claims about primacy and
 * scale that a reader cannot check; these describe what the laboratory
 * does, which they can.
 */
export const milestones = [
  {
    title: "Biopesticide registration support",
    body: "Study planning and safety data generation to support the assessment and registration of biopesticide products.",
  },
  {
    title: "Comprehensive ecotoxicology",
    body: "Environmental safety studies covering aquatic and terrestrial organisms, birds and pollinators.",
  },
  {
    title: "International regulatory support",
    body: "Technical reports and study documentation prepared to support submissions to relevant regulatory authorities.",
  },
];

/* -------------------------------------------------------------------------- */
/*  What every division shares                                                */
/* -------------------------------------------------------------------------- */

/**
 * The three things the homepage capability explorer draws as rails running
 * under every division.
 *
 * Every sentence is restated from statements already made above — the
 * `studyLifecycle` receipt, audit and archive stages and `qualitySystems` —
 * so the explorer introduces no claim the rest of the site does not make.
 * They are shared *infrastructure*, not steps: nothing here says a study
 * passes through the divisions in any order.
 */
export const sharedFoundations = [
  {
    id: "quality",
    title: "One quality system",
    short: "Quality system",
    body: "An independent Quality Assurance unit audits studies against the protocol and the GLP principles, and reports to management rather than to the study director.",
    detail: "Independent QA · protocol compliance",
  },
  {
    id: "record",
    title: "One sample record",
    short: "Sample record",
    body: "Test items enter through a controlled Test Item Control Office, with documented receipt, identification, storage and handling that keep them traceable throughout each study.",
    detail: "Test Item Control Office · segregated storage",
  },
  {
    id: "archive",
    title: "One archive",
    short: "Archive",
    body: "Raw data, specimens and reports are held for ten years, with redundant backup on RAID servers on-site and off-site.",
    detail: "10-year retention · on-site and off-site",
  },
] as const;
