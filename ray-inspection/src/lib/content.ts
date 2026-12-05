export interface BrandInfo {
  name: string;
  descriptor: string;
  accentColor: string;
  phone: string;
  whatsapp: string;
  email: string;
}

export interface Chapter {
  id: string;
  label: string;
  headline: string;
  sub: string;
  start: number;
  end: number;
  snap: number;
}

export interface WhyPillar {
  title: string;
  description: string;
}

export interface CheckCategory {
  title: string;
  description: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  badge: string;
  description: string;
  detail: string;
  image: string;
  width: number;
  height: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  title: string;
  summary: string;
  points: string[];
  image: string;
  width: number;
  height: number;
}

export interface VisionPillar {
  title: string;
  description: string;
}

export const brand: BrandInfo = {
  name: "RAY",
  descriptor: "Building Inspection",
  accentColor: "#F5B301",
  phone: "+91 81256 45678",
  whatsapp: "918125645678",
  email: "hello@rayinspection.com",
};

export const FRAME_COUNT = 334;

export const chapters: Chapter[] = [
  {
    id: "entrance",
    label: "Villa Entrance",
    headline: "It looks perfect.",
    sub: "Every new home does on handover day.",
    start: 0,
    end: 0.085,
    snap: 0,
  },
  {
    id: "walls",
    label: "Wall Scan",
    headline: "Look past the doorway.",
    sub: "Behind clean paint and fresh finishes, hidden faults wait to be checked.",
    start: 0.085,
    end: 0.21,
    snap: 0.115,
  },
  {
    id: "problem",
    label: "The Problem",
    headline: "Hidden beneath the surface.",
    sub: "Thermal imaging exposes moisture pockets, pipe leaks and damp patches early.",
    start: 0.21,
    end: 0.5,
    snap: 0.405,
  },
  {
    id: "electrical",
    label: "Electrical",
    headline: "Where the heat hides.",
    sub: "RCCB tests, earthing checks and infrared scans.",
    start: 0.5,
    end: 0.67,
    snap: 0.56,
  },
  {
    id: "plumbing",
    label: "Plumbing",
    headline: "Follow the water.",
    sub: "Pressure, drainage slopes and concealed leaks.",
    start: 0.67,
    end: 0.8,
    snap: 0.72,
  },
  {
    id: "finishes",
    label: "Finishes",
    headline: "Finish, checked.",
    sub: "Flooring, kitchen, wardrobes and ceilings.",
    start: 0.8,
    end: 0.855,
    snap: 0.825,
  },
  {
    id: "openings",
    label: "Openings",
    headline: "Every seal. Every hinge.",
    sub: "Windows, doors, locks and gaskets tested.",
    start: 0.855,
    end: 0.92,
    snap: 0.885,
  },
  {
    id: "handover",
    label: "Handover",
    headline: "Now, nothing gets missed.",
    sub: "A documented snag list and a signed-off handover.",
    start: 0.92,
    end: 1,
    snap: 0.96,
  },
];

export const whyInspectionContent = {
  eyebrow: "Why an Inspection is Essential",
  title: "A critical safeguard before you sign the final handover or sale deed.",
  lead: "A thorough inspection is crucial for both buyers and sellers. Our comprehensive property inspection service ensures you receive exactly what you were promised by your builder. Before taking possession of your new property, our experts thoroughly examine all aspects using structured checklists derived from years of experience.",
  hyderabadContext:
    "Investing in a property in Hyderabad—whether it is a high-rise apartment in Kokapet, a villa in Tellapur, or a standalone property in Secunderabad—involves significant capital. Given the city’s rapid real estate expansion, monsoonal weather extremes, and varying construction standards, a professional inspection protects your investment before handover.",
  image: "/images/why-inspection.webp",
  imageWidth: 1000,
  imageHeight: 667,
  pillars: [
    {
      title: "Peace of Mind",
      description:
        "Gain confidence in your investment or sale with a comprehensive assessment.",
    },
    {
      title: "Cost Savings",
      description:
        "Identify minor issues before they become major, expensive repairs.",
    },
    {
      title: "Negotiation Power",
      description:
        "Leverage detailed findings for fair pricing discussions.",
    },
  ] satisfies WhyPillar[],
};

export const whatWeCheckContent = {
  eyebrow: "What We Check",
  title: "Primary inspection categories, end-to-end.",
  subtitle:
    "Our highly experienced team inspects your property end-to-end with all necessary equipment and devices, helping save lakhs of rupees on future home maintenance and repairs.",
  categories: [
    {
      title: "Structural Integrity",
      description:
        "Foundation, roof, and walls—splitting, cracks, slope issues, and other structural concerns.",
    },
    {
      title: "Electrical Systems",
      description:
        "Wiring, sockets, SLD, panels, outlets, and safety features across all electrical components.",
    },
    {
      title: "Plumbing Systems",
      description:
        "Pipes, faucets, closets, drains, valves, guards, fixtures, and water flow.",
    },
    {
      title: "Safety",
      description:
        "Railings, balconies, security features, and potential hazards.",
    },
    {
      title: "Fire Safety",
      description:
        "Smoke detectors, carbon monoxide detectors, and fire exits.",
    },
    {
      title: "Interior & Exterior",
      description:
        "Walls, ceilings, floors, doors, windows, siding, landscaping, and dimensions.",
    },
  ] satisfies CheckCategory[],
};

export const equipmentContent = {
  eyebrow: "Our Equipment",
  title: "Diagnostic precision beyond the naked eye.",
  subtitle:
    "High-precision thermal, radar, and moisture instruments uncover concealed defects without invasive drilling.",
  items: [
    {
      id: "thermal-imagers",
      name: "Thermal Imagers",
      badge: "35,200 MP Infrared",
      description:
        "High-accuracy 35,200 megapixel thermal imagers detect hidden issues invisible to the naked eye—internal and external water leakage, pipeline problems, and issues across electrical, plumbing, carpentry, and HVAC systems.",
      detail:
        "Locates exact positions of water leaks, pipes, electrical wires, circuits, and wooden or iron structure damages.",
      image: "/images/equipment-thermal.webp",
      width: 537,
      height: 332,
    },
    {
      id: "leak-detector",
      name: "Leak Detector (Bosch D-Tect 600)",
      badge: "Advanced Radar",
      description:
        "Advanced radar technology pinpoints exact locations of leaks and internal wall objects across floors, walls, bathrooms, and internal gas or pipeline routes.",
      detail:
        "Bosch D-Tect 600 detects concealed pipelines, wiring, and structural objects accurately before handover or interior work.",
      image: "/images/equipment-bosch-dtect.webp",
      width: 445,
      height: 275,
    },
    {
      id: "moisture-meter",
      name: "Moisture Meter",
      badge: "Dampness Assessment",
      description:
        "Detects elevated moisture levels in walls, floors, ceilings, and rooftops before hidden seepage turns into mold growth or structural decay.",
      detail:
        "Identifies the source of water intrusion or condensation and evaluates dampness across bathrooms, kitchens, and wet areas.",
      image: "/images/equipment-moisture.webp",
      width: 537,
      height: 332,
    },
  ] satisfies EquipmentItem[],
};

export const checklistsContent = {
  eyebrow: "Inspection Checklists",
  title: "Structured room-by-room verification.",
  subtitle:
    "Select an inspection trade to review the checks performed on site.",
  items: [
    {
      id: "electrical",
      label: "Electrical",
      title: "Electrical Inspections",
      summary:
        "Verifies that internal wiring, protection devices, and grounding comply with safety standards (IS 732 & CEA Regulations) to prevent short circuits, appliance damage, and fire or shock hazards before handover.",
      points: [
        "Main Distribution Board (DB) Safety: Tests RCCB/ELCB trip response times (30mA sensitivity), verifies MCB amperage ratings, ensures 3-phase load balancing, and checks loose terminals and blanking plates.",
        "Earthing & Grounding Integrity: Measures Earth-to-Neutral voltage (must be under 2V–3V) and earth loop impedance, including during DG or inverter backup.",
        "Socket Polarity & Switchboard Checks: Tests every 6A and 16A socket across all rooms for reversed Live/Neutral wiring, missing or dummy earth pins, and safe proximity to wet areas.",
        "Infrared Thermal Scanning: Uses a thermal imaging camera under full appliance load to detect concealed overheating, loose wire terminations, and overloaded breakers.",
        "Wiring Quality & Surge Protection: Confirms FRLS copper wiring with proper color coding, dedicated circuits for ACs and geysers, Surge Protection Devices (SPD), and IP65 outdoor/EV sockets.",
      ],
      image: "/images/checklist-electrical.webp",
      width: 1200,
      height: 800,
    },
    {
      id: "windows",
      label: "Windows",
      title: "Window Inspections",
      summary:
        "Ensures structural alignment, monsoon weatherproofing, and smooth operation to prevent water seepage, rattling, and dust entry.",
      points: [
        "Frame & Perimeter Sealing: Verifies plumbness of uPVC/aluminium frames and inspects exterior silicone sealant and wall joints for gaps or cracks.",
        "Drainage & Gaskets: Checks EPDM rubber gaskets for airtight compression and ensures track weep holes are clear to drain rainwater outward.",
        "Glass & Glazing: Inspects toughened or double-glazed (DGU) glass for scratches, chips, loose beading, or internal fogging.",
        "Hardware & Safety: Tests rollers, hinges, and multi-point locks for smooth alignment without jamming, and checks safety grills and mesh tracks for secure anchoring.",
      ],
      image: "/images/checklist-windows.webp",
      width: 375,
      height: 500,
    },
    {
      id: "flooring",
      label: "Flooring",
      title: "Flooring Inspections",
      summary:
        "Evaluates installation quality, structural bonding, and drainage slopes to prevent tile cracking, water pooling, and trip hazards.",
      points: [
        "Hollowness & Bonding: Uses a hollow-detection tapping rod to identify air pockets beneath tiles caused by uneven adhesive spread.",
        "Levelness & Lippage: Checks overall flatness with a spirit/laser level and inspects edges for uneven tile heights (lippage), chips, or surface scratches.",
        "Wet-Area Drainage Slopes: Conducts a water-flow test in bathrooms, balconies, and utility areas to ensure a positive slope toward floor traps without water stagnation.",
        "Grouting & Skirting: Inspects grout lines (especially epoxy grout in wet zones) for gaps or pinholes, and verifies flush wall skirting and clean threshold transitions.",
      ],
      image: "/images/checklist-flooring.webp",
      width: 738,
      height: 415,
    },
    {
      id: "doors",
      label: "Doors",
      title: "Door Inspections",
      summary:
        "Checks structural alignment, hardware security, and moisture resistance across main entrances, bedrooms, and washrooms.",
      points: [
        "Frame Alignment: Verifies wooden, WPC, or steel frames are plumb with uniform perimeter gaps and no wall-to-frame cracks.",
        "Shutter & Moisture Resistance: Checks shutters for warping, scratches, or delamination, ensuring waterproof sealing on bathroom doors to prevent swelling.",
        "Hardware & Locks: Tests hinges, mortise locks, deadbolts, and tower bolts for smooth engagement without jamming or sagging.",
        "Clearance & Sealing: Inspects acoustic/weather gaskets against rattling and verifies bottom floor clearance so shutters swing freely without scraping tiles.",
      ],
      image: "/images/checklist-doors.webp",
      width: 1400,
      height: 1050,
    },
    {
      id: "plumbing",
      label: "Plumbing",
      title: "Plumbing Inspections",
      summary:
        "Evaluates water supply pressure, drainage efficiency, and concealed piping integrity to prevent hidden leaks, dampness, and water damage.",
      points: [
        "Water Pressure & Flow: Runs multiple taps, showers, and flushes simultaneously to test for steady pressure and sudden drops across bathrooms and the kitchen.",
        "Concealed Leak Detection: Uses thermal imaging and moisture meters on wet walls and ceiling soffits to spot hidden pipe leaks or dampness behind tiles.",
        "Drainage & Traps: Tests floor traps, sinks, and balcony outlets for rapid drainage without clogging, backflow, or foul odours (verifying P-trap water seals).",
        "Fixtures & Piping: Checks wall-hung WCs, angle valves, mixers, geyser lines, and plumbing shafts for secure mounting, dripping joints, and intact silicone sealing.",
      ],
      image: "/images/checklist-plumbing.webp",
      width: 1400,
      height: 826,
    },
    {
      id: "walls",
      label: "Walls",
      title: "Wall Inspections",
      summary:
        "Evaluates structural stability, plastering accuracy, and surface finish quality to separate harmless cosmetic flaws from serious structural or moisture issues.",
      points: [
        "Structural vs. Wall Cracks: Uses crack gauges to separate hairline plaster/shrinkage cracks from deep structural cracks (diagonal shear cracks near beams/columns or stepped masonry cracks).",
        "Wall Undulations: Uses a straightedge, spirit level, and grazing light to catch plaster waves, bulges, hollow plaster, and out-of-square corners.",
        "Dampness & Efflorescence: Scans surfaces with a moisture meter and thermal camera to detect hidden seepage, bubbling paint, or white salt deposits behind fresh paint.",
        "Painting & Putty Finish: Inspects walls under oblique lighting for uneven coat coverage, roller marks, putty flaking, pinholes, and messy paint edges around skirting and frames.",
      ],
      image: "/images/checklist-walls.webp",
      width: 1400,
      height: 934,
    },
    {
      id: "kitchen-wardrobes",
      label: "Kitchen and Wardrobes",
      title: "Kitchen & Wardrobe Inspections",
      summary:
        "Verifies design compliance, moisture-resistant carcass grades, hardware fittings, alignment, and kitchen appliance/plumbing readiness.",
      points: [
        "Design & Material Quality: Matches dimensions with approved drawings, verifies BWP base carcass for wet kitchen areas (BWR/MR for wall cabinets), laminate/acrylic/PU finish, and edge banding.",
        "Workmanship, Hardware & Plumb: Checks clean joints, specified hardware brands (such as Hettich or Blum), soft-close mechanisms, uniform shutter gaps, and secure wall/floor anchoring.",
        "Kitchen Countertop, Sink & Appliances: Verifies countertop slope towards the sink, sealed joints, leak-free sink plumbing and trap, tandem boxes, chimney ducting, hob leveling, and electrical points.",
        "Wardrobe & Final Checks: Tests hanging rods, shelves, wardrobe locks, mirror/glass edge polish, ventilation gaps, snag documentation, and final sign-off.",
      ],
      image: "/images/checklist-kitchen.webp",
      width: 1400,
      height: 963,
    },
    {
      id: "false-ceilings",
      label: "False Ceilings",
      title: "False Ceiling Inspections",
      summary:
        "Covers gypsum, T-bar grid, PVC, and wooden false ceilings—checking framing spacing, levelness, board quality, MEP integration, and pre-closure documentation.",
      points: [
        "Design, Level & Framing: Verifies layout and ceiling drops against drawings, checks flatness with a spirit/laser level, and inspects GI channels/hangers (600 mm spacing for gypsum).",
        "Gypsum & Grid Ceilings: Checks 12.5mm gypsum boards filled with jointing compound and mesh tape, and 600×600 mm or 600×1200 mm T-grid alignment with serviceable mineral fiber tiles.",
        "PVC & Wooden Ceilings: Inspects PVC panels (supports ≤600 mm, corner trims, moisture sealing) and wooden/veneer/MDF ceilings (termite resistance, moisture check, uniform gaps, fire rating).",
        "MEP Coordination & Documentation: Ensures lights, sprinklers, smoke detectors, and speakers avoid clashes with HVAC ducts/conduits, with pre-closure photos, snag list, and 1–5 year warranties.",
      ],
      image: "/images/checklist-ceiling.webp",
      width: 1400,
      height: 894,
    },
    {
      id: "ac-copper-piping",
      label: "AC Copper Piping",
      title: "AC Copper Piping – Pre-Interior Checklist",
      summary:
        "Pre-interior residential and commercial checklist ensuring correct routing, nitrogen-purged brazing, separate insulation, drain slopes, and pressure/vacuum verification before concealment.",
      points: [
        "Pre-Installation Planning: Finalizes indoor/outdoor unit locations with approved HVAC shop drawings, coordinating pipe lengths, drain slopes, and false ceiling/wardrobe layouts.",
        "Piping & Brazing: Maintains gentle bends, keeps split unit distance within 15–30 m limits, uses brazing over flaring, and purges nitrogen during brazing to prevent internal oxidation.",
        "Insulation, Drain & Electrical Conduit: Insulates suction and liquid lines separately with closed-cell foam, runs a 25mm PVC/CPVC drain at a 1:100 slope, and routes 2.5–4 mm² cable in a separate conduit.",
        "Testing Before Concealment: Performs nitrogen pressure testing at 300–500 psi (20–35 bar) for 24 hours with zero pressure drop, followed by a <500-micron vacuum hold for 30–60 minutes.",
        "Pre-Closure & Commercial Handover: Provides pipe supports every 1–1.5 m, photographs piping, labels ends, and verifies VRV/VRF branch selector boxes, isolation valves, and fire-rated wall sealants.",
      ],
      image: "/images/checklist-ac.webp",
      width: 1400,
      height: 934,
    },
  ] satisfies ChecklistItem[],
};

export const visionContent = {
  eyebrow: "Our Vision",
  title: "Built on precision, accountability, and transparent pricing.",
  image: "/images/vision-compass.webp",
  imageWidth: 1024,
  imageHeight: 635,
  pillars: [
    {
      title: "Professional Quality",
      description:
        "We aim to revolutionize service standards by delivering professional quality without compromising on budget. Our innovative approach ensures hassle-free experiences with high-quality services.",
    },
    {
      title: "Expert Management",
      description:
        "Highly experienced managers oversee all projects to maintain consistent quality standards. Our permanent workforce is trained to deliver exceptional results every time.",
    },
    {
      title: "Competitive Pricing",
      description:
        "We offer competitive pricing with minimal company profit margins to make quality services accessible. By streamlining operations, we deliver exceptional value without breaking the bank.",
    },
  ] satisfies VisionPillar[],
};

export const ctaContent = {
  eyebrow: "Book an Inspection",
  title: "Ready to see what you can't from our inspection?",
  subtitle:
    "Reach out to discuss your property in Hyderabad, Vijayawada, or Visakhapatnam before final handover or interior fit-out.",
  propertyTypes: [
    "New Property (Handover)",
    "Pre-Purchase Inspection",
    "Existing Space",
    "Commercial Space",
  ],
  areaSuggestions: [
    "Kokapet",
    "Tellapur",
    "Secunderabad",
    "Hyderabad",
    "Vijayawada",
    "Visakhapatnam",
  ],
};
