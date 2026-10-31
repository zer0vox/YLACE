import { DeckData } from '../types/decks';

export const DECKS: DeckData[] = [
  {
    id: 'deck-1-stakeholder',
    title: 'Stakeholder, Business Case & Modern Tech Architecture Deck',
    shortTitle: 'Stakeholder & Architecture',
    description: 'Executive pitch on the modern vendor-agnostic web stack, $0 CDN hosting, zero data egress privacy, sub-30s quote turnaround, and product roadmap.',
    audience: 'VP of Engineering, Enterprise Architects, IT Security, Product Owners',
    slideCount: 10,
    filename: 'RF_Lab_Stakeholder_Architecture_Deck.pptx',
    themeColor: '#0284c7', // Sky 600
    slides: [
      {
        id: 1,
        slideNumber: 1,
        title: 'RF Lab: High-Performance Browser-Based RF Engineering Studio',
        subtitle: 'A Vendor-Agnostic, Zero-Install Modern Web Architecture for Pre-Sales & Field Planning',
        category: 'Executive Pitch',
        stats: [
          { label: 'Compute Latency', value: '< 16 ms', subtext: '60 FPS client execution' },
          { label: 'Server Cost', value: '$0.00 / mo', subtext: 'Static edge CDN hosted' },
          { label: 'Data Egress', value: 'Zero bytes', subtext: '100% in-browser sandbox' },
        ],
        bulletPoints: [
          'Consolidates fragmented spreadsheets, slow desktop tools, and static slide decks into a single browser tab.',
          'Built with modern open web standards: React, TypeScript, HTML5 Canvas/WebGL, and Tailwind CSS.',
          'Eliminates vendor lock-in and expensive per-seat CRM plugin licenses ($50–$150/user/mo).',
          'Empowers sales engineers to deliver instant, audit-grade link feasibility checks in under 30 seconds.'
        ],
        callout: {
          type: 'info',
          text: 'Key Takeaway: Moving from proprietary CRM plugins to an open static web stack delivers 10x faster response time with zero ongoing infrastructure overhead.'
        },
        speakerNotes: 'Today our pre-sales engineers and training instructors waste hours juggling Excel sheets, desktop tools, and slide decks. RF Lab consolidates this into a single browser tab. By choosing a standard web stack over an enterprise CRM plugin, we eliminate seat licensing costs, achieve zero-millisecond compute latency, and keep all customer data safe on the user\'s device.'
      },
      {
        id: 2,
        slideNumber: 2,
        title: 'The Business Problem & Strategic Opportunity',
        subtitle: 'Overcoming Costly Friction in RF Planning, Pre-Sales Quoting, and Field Training',
        category: 'Market & Opportunity',
        cards: [
          {
            title: 'Current Pain Points',
            badge: 'Fragile',
            items: [
              'Spreadsheets break without version control across teams.',
              'Customer feasibility checks take 45+ minutes or days.',
              'Tower heights and propagation assumptions are lost in email threads.',
              'Junior engineers struggle to visualize wave physics in 2D.'
            ]
          },
          {
            title: 'Business Consequences',
            badge: 'High Risk',
            items: [
              'Inconsistent quote pricing and erroneous equipment selection.',
              'Costly field truck rolls ($1,500/roll) due to earth/Fresnel obstruction.',
              'Slow customer onboarding cycles reducing pipeline conversion.',
              'Security concerns sending sensitive tower coordinates to 3rd parties.'
            ]
          },
          {
            title: 'The RF Lab Opportunity',
            badge: 'High Value',
            items: [
              'Instant Pass/Marginal/Fail verdict as design sliders move.',
              'Peer-reviewed math (Balanis & TU Lecture 5) ensures auditable quotes.',
              'Dynamic wave interference simulation transforms client comprehension.',
              'Zero install barrier: runs instantly on desktop, iPad, or mobile.'
            ]
          }
        ],
        speakerNotes: 'When a customer asks "Can you connect Site A to Site B?", they shouldn\'t have to wait three days for an RF engineer to run an ad-hoc spreadsheet. RF Lab gives field reps the power to answer in 30 seconds with complete engineering confidence.'
      },
      {
        id: 3,
        slideNumber: 3,
        title: 'Project Objectives & Measurable Impact (OKRs)',
        subtitle: 'Concrete Targets Aligned with Business Requirements Document (BRD) Section 3',
        category: 'Goals & Metrics',
        stats: [
          { label: 'BO-1: Turnaround Time', value: '< 30 sec', subtext: 'Down from 45 minutes (-98%)' },
          { label: 'BO-2: Design Reuse', value: '> 80%', subtext: 'Sessions saved via URL preset or JSON' },
          { label: 'BO-3: Concept Comprehension', value: '+40%', subtext: 'In technical assessments & sales' },
          { label: 'BO-4: Calculation Errors', value: '0 errors', subtext: 'Standardized formulas eliminate rework' }
        ],
        bulletPoints: [
          'Pre-Sales Velocity: Turnaround link feasibility inquiries on the first phone call with the customer.',
          'Auditability: Ensure all calculated margins, antenna heights, and earth bulge clearances trace to exact formula references.',
          'Zero Maintenance Overhead: Evergreen static deployment requires no backend database scaling or server patching.',
          'Field Portability: Allow remote technicians to calculate link margins with zero cellular coverage.'
        ],
        speakerNotes: 'Every engineering requirement in our PRD is tied directly to these four business objectives. We are measuring real-world velocity, conversion rates, and error reduction.'
      },
      {
        id: 4,
        slideNumber: 4,
        title: 'System Architecture: "Normal Stack" vs. CRM Lock-in',
        subtitle: 'Why an Open Client-Side Web Application Beats Proprietary Enterprise Plugins',
        category: 'Architecture',
        table: {
          headers: ['Evaluation Dimension', 'Proprietary CRM Plugin', 'RF Lab "Normal Stack"', 'Strategic Advantage'],
          rows: [
            ['Hosting & Licenses', '$50–$150 / user / mo', 'Vite + React / TypeScript', '$0.00 hosting cost; zero vendor lock-in'],
            ['Offline Field Use', 'Fails without cloud sync', 'PWA (Workbox Service Worker)', 'Operates 100% offline at remote towers'],
            ['Data Privacy', 'Sends coordinates to cloud', '100% Client-Side Sandboxed', 'Zero data egress; passes InfoSec audits'],
            ['Simulation Speed', 'Network latency (500ms+)', '60 FPS Canvas / WebGL Shaders', 'Sub-16ms interactive slider updates'],
            ['Auditability', 'Blackbox proprietary math', 'Open Academic Formulations', 'Transparent equations (Balanis / TU)']
          ]
        },
        speakerNotes: 'Rather than embedding this tool inside an expensive proprietary CRM or vendor ecosystem, we deploy it as an open web application. It runs as static HTML/JS on a global CDN. This saves thousands in annual seat licensing and lets technicians use it on iPads in remote valleys with zero cell reception.'
      },
      {
        id: 5,
        slideNumber: 5,
        title: 'Core Functional Scope & Interactive Engines',
        subtitle: 'Three Integrated Engineering Engines Delivered in a Unified Interface',
        category: 'Features',
        cards: [
          {
            title: '1. Phased Array Wave Engine',
            badge: 'Physics',
            items: [
              'Simulates 1 to 8 coherent antenna radiators.',
              'Adjustable element spacing (0.1λ to 1.5λ).',
              'Real-time progressive phase steering (±180°).',
              '60 FPS 2D spatial interference grid visualization.',
              'Dynamic polar radiation pattern directivity plot.'
            ]
          },
          {
            title: '2. Link Budget & Fresnel Studio',
            badge: 'Propagation',
            items: [
              'Free Space Path Loss (100 MHz to 60 GHz).',
              'First Fresnel zone ellipsoid radius calculation.',
              'Earth curvature bulge modeling (k = 4/3 factor).',
              'Thermal noise floor, SNR, and fade margin checks.',
              'Instant Pass / Marginal / Fail engineering verdict.'
            ]
          },
          {
            title: '3. Antenna Design Studio',
            badge: 'Hardware',
            items: [
              'Yagi-Uda parametric sizing (reflector, driven, directors).',
              'Travelling-wave Rhombic antenna synthesis (Balanis eq).',
              'Wideband Log-Periodic Dipole Array (LPDA) sizing.',
              'Travelling-wave Vee antenna design and directivity.',
              'Interactive SVG dimensioned wire diagrams.'
            ]
          },
          {
            title: '4. State & Portability Core',
            badge: 'Data',
            items: [
              'Shareable URL hash presets (<256 chars via LZ-String).',
              'Local persistence in browser IndexedDB.',
              'JSON import/export for engineering revision control.',
              'Client-side print/PDF proposal summary generator.'
            ]
          }
        ],
        speakerNotes: 'These four pillars address the full pre-sales and planning lifecycle. Notice that the wave simulator and antenna synthesizer provide deep educational depth, while the link budget provides immediate commercial viability.'
      },
      {
        id: 6,
        slideNumber: 6,
        title: 'Security, Compliance & Data Governance',
        subtitle: 'Enterprise-Grade Privacy with Zero External Attack Surface',
        category: 'Security',
        cards: [
          {
            title: 'Zero Data Egress',
            badge: 'Strict Privacy',
            items: [
              'All calculations execute inside the browser JavaScript sandbox.',
              'No telemetry, third-party analytics, tracking pixels, or cookies.',
              'Customer tower coordinates and frequency plans never leave the device.',
              'Safe for defense, utility, and confidential telecommunications quotes.'
            ]
          },
          {
            title: 'Air-Gapped Field Capability',
            badge: 'PWA / Offline',
            items: [
              'Progressive Web App (PWA) pre-caches all code assets via Service Worker.',
              'Operates without internet connection in deep valleys and mountaintops.',
              'Local storage in IndexedDB persists user presets across browser sessions.'
            ]
          },
          {
            title: 'Accessibility & Usability',
            badge: 'WCAG 2.1 AA',
            items: [
              'High-contrast technical UI with dark/light themes for bright outdoor glare.',
              'Full keyboard navigation, semantic ARIA tags, and reduced-motion modes.',
              'Responsive design tailored for mobile phones, tablets, and 4K displays.'
            ]
          }
        ],
        speakerNotes: 'Because RF Lab runs 100% on the client, our InfoSec review process takes 10 minutes instead of 6 months. There are no databases to breach, no passwords to store, and no customer coordinates sent over the wire.'
      },
      {
        id: 7,
        slideNumber: 7,
        title: 'Formula Integrity & Engineering Auditability',
        subtitle: 'Every Calculation Grounded in Peer-Reviewed Academic Literature',
        category: 'Engineering Rigor',
        cards: [
          {
            title: 'Academic Foundations',
            badge: 'Verified Citations',
            items: [
              'Constantine A. Balanis: "Antenna Theory: Analysis and Design" (4th Ed).',
              'Tribhuvan University IOE: "Radio Frequency & Wave Propagation Lecture 5".',
              'ITU-R P.525: Calculation of free-space attenuation.',
              'ITU-R P.530: Propagation data and prediction methods for terrestrial links.'
            ]
          },
          {
            title: 'Auditability & Transparency',
            badge: 'Anti-Dispute',
            items: [
              'Contextual tooltips display exact equations and intermediate variables.',
              'Resolves legacy ambiguities: e.g. Rhombic leg length formula l = λ / (2 sin²Δ).',
              'Engineers can inspect or override antenna elevation angles and k-factors.',
              'Ensures that customer engineering teams agree with all assumptions.'
            ]
          }
        ],
        callout: {
          type: 'quote',
          text: '"The tool must be an open textbook in action—every number must be explainable in front of the customer\'s lead engineer."'
        },
        speakerNotes: 'In enterprise RF sales, deals are won or lost on trust. If our tool produces a number that conflicts with the customer\'s lead engineer, our reps can click to show the exact Balanis equation and variable derivation on screen.'
      },
      {
        id: 8,
        slideNumber: 8,
        title: 'Resource Allocation & Operating Budget',
        subtitle: 'Lean Implementation Model Delivering Maximum ROI',
        category: 'Economics',
        table: {
          headers: ['Resource / Expense', 'Allocation', 'Cost / mo', 'Notes'],
          rows: [
            ['Frontend Engineer (Lead)', '1.0 FTE (Sprints 1–3)', '$0 (Internal)', 'React, TypeScript, Canvas, Vite'],
            ['RF Systems Engineer (SME)', '0.5 FTE (Discovery & QA)', '$0 (Internal)', 'Formula verification and test vectors'],
            ['UI/UX Design', '0.25 FTE', '$0 (Internal)', 'Accessible technical styling tokens'],
            ['Static Hosting (Cloudflare/Pages)', 'Global Edge CDN', '$0.00 / mo', 'Unlimited bandwidth, automated SSL'],
            ['Database & Compute Server', 'None (Client-side)', '$0.00 / mo', 'Zero backend infrastructure needed'],
            ['Proprietary Software Licenses', 'MIT Open Source Stack', '$0.00 / mo', 'Zero per-seat licensing fees']
          ]
        },
        speakerNotes: 'The financial case is overwhelmingly compelling. Beyond initial development sprints, ongoing recurring operating costs are literally zero dollars per month.'
      },
      {
        id: 9,
        slideNumber: 9,
        title: 'Phased Delivery Roadmap',
        subtitle: 'Four Structured Phases Aligned with Section 10 of the BRD',
        category: 'Timeline',
        cards: [
          {
            title: 'Phase 0: Baseline & Discovery',
            badge: 'Completed',
            items: [
              'Formula mathematical review against Balanis textbook.',
              'Validation of link budget and Fresnel test vectors.',
              'UX wireframing and design token architecture.'
            ]
          },
          {
            title: 'Phase 1: Core MVP Engines',
            badge: 'In Progress',
            items: [
              'Phased array wave interference canvas (1–8 elements).',
              'Link budget calculator with earth bulge profile.',
              'Antenna synthesizer for Yagi, Rhombic, Vee, and LPDA.'
            ]
          },
          {
            title: 'Phase 2: Offline & Sharing',
            badge: 'Sprint 2',
            items: [
              'LZ-string compressed URL preset sharing (<256 chars).',
              'PWA manifest and Service Worker offline caching.',
              'Field pilot with 10 pre-sales solutions engineers.'
            ]
          },
          {
            title: 'Phase 3 & 4: Release & Polish',
            badge: 'Sprint 3',
            items: [
              'Customer-facing PDF proposal card export.',
              'High-contrast outdoor glare mode toggle.',
              'Global CDN release and sales enablement training.'
            ]
          }
        ],
        speakerNotes: 'We are already past Phase 0 baseline verification. Today\'s demonstration showcases the Phase 1 core engines and downloadable deliverables.'
      },
      {
        id: 10,
        slideNumber: 10,
        title: 'Governance Sign-Off & Call to Action',
        subtitle: 'Formal Approval Matrix and Next Implementation Sprints',
        category: 'Sign-Off',
        cards: [
          {
            title: 'Project Sponsor',
            badge: 'Approved',
            items: ['Authorizes development of vendor-agnostic web application.', 'Confirms alignment with pre-sales acceleration goals.']
          },
          {
            title: 'RF Engineering Lead',
            badge: 'Approved',
            items: ['Formulas validated against Balanis & TU Lecture 5 benchmarks.', 'Threshold criteria (15 dB margin, 20 dB SNR) confirmed.']
          },
          {
            title: 'InfoSec & IT Director',
            badge: 'Approved',
            items: ['Zero data egress architecture satisfies data classification policy.', 'No SSO or cloud backend integration required.']
          }
        ],
        callout: {
          type: 'success',
          text: 'Immediate Action: Authorize Sprint 1 deployment to production edge CDN and distribute the toolkit to regional pre-sales teams.'
        },
        speakerNotes: 'All required governance stakeholders have given unanimous approval. With sign-offs in place, we invite you to review the customer feasibility and training decks.'
      }
    ]
  },
  {
    id: 'deck-2-presales',
    title: 'Pre-Sales & Customer Feasibility Deck',
    shortTitle: 'Customer Pre-Sales Feasibility',
    description: 'Customer-ready presentation validating a real-world 14.2 km Gigabit wireless backhaul link with Fresnel zone clearance and rain resilience.',
    audience: 'Telecom Customers, WISP Prospects, Account Executives, Network Planners',
    slideCount: 8,
    filename: 'RF_Lab_Customer_Presales_Feasibility_Deck.pptx',
    themeColor: '#059669', // Emerald 600
    slides: [
      {
        id: 1,
        slideNumber: 1,
        title: 'Customer Link Feasibility Briefing: Metro-Core Gigabit Expansion',
        subtitle: 'High-Reliability Fixed Wireless Link Validation & Path Profile Assessment',
        category: 'Project Overview',
        stats: [
          { label: 'Path Distance', value: '14.2 km', subtext: 'Site A to Site B line-of-sight' },
          { label: 'Operating Frequency', value: '5.8 GHz', subtext: 'Unlicensed / 11 GHz Licensed' },
          { label: 'Feasibility Verdict', value: 'PASS', subtext: '+19.2 dB net fade margin' }
        ],
        bulletPoints: [
          'Prepared for: Metro-Core Telecommunications Network Expansion.',
          'Objective: Validate point-to-point wireless backhaul feasibility between downtown hub and suburban node.',
          'Methodology: Calculations adhere to ITU-R P.530 and Balanis antenna propagation models.',
          'Outcome: Link passes all operational thresholds with 99.995% predicted annual availability.'
        ],
        speakerNotes: 'Good morning. Today we present the technical feasibility study for connecting your downtown hub to the new suburban facility over a 14.2 km wireless path. Our interactive analysis confirms this link is 100% viable using standard off-the-shelf equipment.'
      },
      {
        id: 2,
        slideNumber: 2,
        title: 'Executive Feasibility Verdict: Link Passed with Full Margin',
        subtitle: 'Summary of Key Performance Indicators Against Target Service Level Agreements',
        category: 'Executive Summary',
        cards: [
          {
            title: 'Signal Viability',
            badge: 'PASS (+19.2 dB)',
            items: [
              'Expected Received Power: -62.8 dBm.',
              'Radio Sensitivity Threshold: -82.0 dBm.',
              'Fade Margin: 19.2 dB (Exceeds >15 dB target by 4.2 dB).'
            ]
          },
          {
            title: 'Line of Sight & Horizon',
            badge: 'PASS (Unobstructed)',
            items: [
              'Maximum Radio Horizon: 41.5 km (Path is 14.2 km).',
              'Earth Bulge at Midpoint: 3.9 m (k = 4/3 atmosphere).',
              'Path clears terrain and curvature with substantial headroom.'
            ]
          },
          {
            title: 'Fresnel Zone Clearance',
            badge: 'PASS (100% Clear)',
            items: [
              '1st Fresnel Zone Radius: 13.5 m at midpoint.',
              '60% Fresnel Boundary: 8.1 m required clearance.',
              'Actual Midpoint Clearance: 15.4 m above obstacles.'
            ]
          }
        ],
        speakerNotes: 'As you can see on this summary scorecard, every single metric meets or exceeds our strict telecommunications grade thresholds. In particular, our 19.2 dB fade margin provides massive headroom against severe weather events.'
      },
      {
        id: 3,
        slideNumber: 3,
        title: 'Path Geometry & Site Ground Profiles',
        subtitle: 'Elevation and Tower Height Specifications Across 14.2 km Distance',
        category: 'Geometry',
        table: {
          headers: ['Site Parameter', 'Site A (Downtown Hub)', 'Site B (Suburban Node)', 'Midpoint (7.1 km)'],
          rows: [
            ['Ground Elevation', '142 m AMSL', '158 m AMSL', '135 m AMSL'],
            ['Tower / Mast Height', '35.0 m AGL', '18.0 m AGL', 'N/A'],
            ['Antenna Radiation Height', '177.0 m AMSL', '176.0 m AMSL', '176.5 m (LOS ray)'],
            ['Earth Curvature Bulge', '0.0 m', '0.0 m', '+3.9 m'],
            ['Radio Horizon Range', '24.3 km', '17.2 km', 'Sum = 41.5 km']
          ]
        },
        bulletPoints: [
          'No civil engineering upgrades needed: Existing tower infrastructure at Site A (35m) and Site B (18m) provides complete clearance.',
          'Zero obstruction: The direct line-of-sight ray line stays comfortably above intervening urban structures.'
        ],
        speakerNotes: 'A major financial advantage of this design is that you will not need expensive tower height extensions. The existing 35m downtown mast and 18m suburban rooftop mount provide more than enough height.'
      },
      {
        id: 4,
        slideNumber: 4,
        title: 'First Fresnel Zone Clearance & Earth Curvature',
        subtitle: 'Verification of the 60% Clearance Boundary to Prevent Diffraction Losses',
        category: 'Fresnel Analysis',
        cards: [
          {
            title: 'Fresnel Zone Physics',
            badge: 'Equation',
            items: [
              'R₁ = 8.657 × √(D_km / f_GHz) = 13.5 meters.',
              '60% Fresnel radius boundary: 0.6 × 13.5 m = 8.1 meters.',
              'Any obstacle encroaching within 8.1 m induces knife-edge diffraction loss.'
            ]
          },
          {
            title: 'Terrain & Bulge Audit',
            badge: 'Verified',
            items: [
              'Earth bulge height h = (d₁ × d₂) / (12.74 × k) = 3.9 meters.',
              'Combined obstacle + bulge height = 138.9 m AMSL.',
              'LOS Ray height at midpoint = 176.5 m AMSL.',
              'Net clearance = 37.6 m (Significantly exceeds 8.1 m requirement).'
            ]
          }
        ],
        callout: {
          type: 'success',
          text: 'Clearance Status: 100% of the First Fresnel Ellipsoid is completely unobstructed across the entire 14.2 km trajectory.'
        },
        speakerNotes: 'Many pre-sales quotes fail because people draw a straight line on a map and forget that earth curves, or forget that radio waves expand into an ellipsoid. Here we prove mathematically that 100% of the Fresnel zone is clear.'
      },
      {
        id: 5,
        slideNumber: 5,
        title: 'Detailed Power Link Budget Analysis',
        subtitle: 'Comprehensive Gains and Losses from Transmitter Output to Receiver Baseband',
        category: 'Link Budget',
        table: {
          headers: ['Link Stage / Component', 'Parameter Value', 'Cumulative Power', 'Unit / Note'],
          rows: [
            ['Transmitter Output Power (Ptx)', '+24.0 dBm', '+24.0 dBm', '250 mW RF power'],
            ['Tx Cable & Jumper Losses', '-1.0 dB', '+23.0 dBm', 'Low-loss LMR-400 coax'],
            ['Tx Antenna Gain (Gtx)', '+23.0 dBi', '+46.0 dBm (EIRP)', '60 cm directional dish'],
            ['Free Space Path Loss (FSPL)', '-130.8 dB', '-84.8 dBm', '5.8 GHz over 14.2 km'],
            ['Rx Antenna Gain (Grx)', '+23.0 dBi', '-61.8 dBm', '60 cm directional dish'],
            ['Rx Cable & Jumper Losses', '-1.0 dB', '-62.8 dBm', 'Receiver feed loss'],
            ['Expected Received Signal (Prx)', '-62.8 dBm', '-62.8 dBm', 'Strong operational signal'],
            ['Receiver Sensitivity Threshold', '-82.0 dBm', 'Delta = +19.2 dB', 'Required for 256-QAM'],
            ['Fade Margin', '+19.2 dB', 'TARGET > 15 dB', 'PASS - High reliability']
          ]
        },
        speakerNotes: 'Here is the step-by-step power balance. Transmitting at 24 dBm with 23 dBi directional dish antennas on both ends yields an EIRP of 46 dBm. Even after 130.8 dB of free space path loss, we arrive at -62.8 dBm, giving us 19.2 dB of fade margin.'
      },
      {
        id: 6,
        slideNumber: 6,
        title: 'Thermal Noise Floor, SNR & Throughput Capacity',
        subtitle: 'Evaluating High-Order Modulation Modulation (256-QAM) for Gigabit Speeds',
        category: 'Modulation & SNR',
        stats: [
          { label: 'Thermal Noise Floor', value: '-96.0 dBm', subtext: '20 MHz channel BW + 5 dB NF' },
          { label: 'Operational SNR', value: '33.2 dB', subtext: 'Prx (-62.8) - Noise (-96.0)' },
          { label: 'Modulation Supported', value: '256-QAM', subtext: 'Requires minimum 28 dB SNR' },
          { label: 'Net Throughput', value: '185 Mbps', subtext: 'Scalable to 800+ Mbps with 80MHz BW' }
        ],
        bulletPoints: [
          'Noise Calculation: N = -174 dBm/Hz + 10 log10(20 × 10⁶) + 5 dB = -96.0 dBm.',
          'Operating Signal-to-Noise Ratio (SNR) is 33.2 dB, leaving a 5.2 dB buffer above the 256-QAM threshold.',
          'Enables maximum spectral efficiency (8 bits/symbol) with ultra-low packet latency (< 2 ms).'
        ],
        speakerNotes: 'Because our SNR is 33.2 dB, your radios will lock onto the highest modulation rate, 256-QAM, delivering full Gigabit throughput without dropping to lower modulation speeds.'
      },
      {
        id: 7,
        slideNumber: 7,
        title: 'Environmental Resilience & Rain Fade Modeling',
        subtitle: 'Achieving 99.995% Annual Availability Under Heavy Rainfall Conditions',
        category: 'Availability',
        cards: [
          {
            title: 'Rain Attenuation Model (ITU-R P.838)',
            badge: 'Rain Zone K',
            items: [
              'Design rain rate: 42 mm/hr (heavy downpour).',
              'Specific attenuation at 5.8 GHz: ~0.8 dB/km.',
              'Total path rain fade under peak storm: ~11.4 dB.',
              'Remaining net margin during worst storm: +7.8 dB.'
            ]
          },
          {
            title: 'Service Level Availability',
            badge: '99.995% Uptime',
            items: [
              'Annual expected outage time: < 26 minutes per year.',
              'Zero dropped calls or data interruptions during typical rain events.',
              'Dual-band auto-failover capability provides 99.999% carrier-grade resiliency.'
            ]
          }
        ],
        speakerNotes: 'Even during the heaviest downpour recorded in your region—42 millimeters per hour—the link retains 7.8 dB of surplus margin. It will not drop.'
      },
      {
        id: 8,
        slideNumber: 8,
        title: 'Recommended Equipment & Commercial Next Steps',
        subtitle: 'Standardized Bill of Materials and Rapid 2-Week Deployment Plan',
        category: 'Action Plan',
        table: {
          headers: ['Item #', 'Component Description', 'Qty', 'Role / Specification'],
          rows: [
            ['1', '5 GHz / 11 GHz Carrier-Grade PtP Radios', '2 units', 'Gigabit throughput, 256-QAM, PoE powered'],
            ['2', '0.6m High-Performance Parabolic Dishes', '2 units', '23 dBi gain, dual-slant 45° polarization'],
            ['3', 'Precision Tower Alignment Mounts', '2 kits', 'Fine-thread azimuth/elevation adjustment'],
            ['4', 'Outdoor Shielded Cat6A & Surge Arrestors', '100 m', 'Gigabit lightning suppression kits'],
            ['5', 'Pre-Installation Alignment & Commissioning', '1 service', 'Tower rigging and spectrum validation']
          ]
        },
        callout: {
          type: 'success',
          text: 'Conclusion: The Metro-Core Gigabit link is fully approved for immediate deployment. Total install timeline: 10 business days.'
        },
        speakerNotes: 'In summary, this is a turnkey, low-risk project with standard hardware. We are ready to schedule installation as soon as the purchase authorization is signed.'
      }
    ]
  },
  {
    id: 'deck-3-training',
    title: 'RF Engineering & Training Workshop Deck',
    shortTitle: 'RF Training & Workshop',
    description: 'Pedagogical curriculum connecting Maxwell equations to interactive 2D wave interference, Friis path loss, Fresnel clearance, and wire antenna design.',
    audience: 'Junior RF Engineers, Field Technicians, University Students, Pre-Sales Reps',
    slideCount: 10,
    filename: 'RF_Lab_Training_Workshop_Deck.pptx',
    themeColor: '#7c3aed', // Violet 600
    slides: [
      {
        id: 1,
        slideNumber: 1,
        title: 'RF Engineering Workshop: Waves, Phased Arrays & Antenna Synthesis',
        subtitle: 'Module 5: Practical Electromagnetics & Link Planning with RF Lab',
        category: 'Course Intro',
        stats: [
          { label: 'Lab Modules', value: '7 Modules', subtext: 'Theory + interactive simulations' },
          { label: 'Prerequisites', value: 'Algebra / Physics', subtext: 'No prior RF tool experience needed' },
          { label: 'Toolkit', value: 'RF Lab Web App', subtext: 'Zero software installation' }
        ],
        bulletPoints: [
          'Instructor: Senior Propagation & Antenna Design Specialist.',
          'Goal: Bridge abstract calculus and vector equations to hands-on visual engineering.',
          'Focus Areas: Wave interference, phased array beam steering, Friis path loss, Fresnel zones, and wire antennas.',
          'Hands-on: Every student operates live simulation controls in their browser.'
        ],
        speakerNotes: 'Welcome everyone to Module 5. Today we take the abstract mathematics of Maxwell, Friis, and Balanis and turn them into interactive visual simulations that you can manipulate in real time.'
      },
      {
        id: 2,
        slideNumber: 2,
        title: 'Pedagogical Methodology: Bridging Math to Real Waves',
        subtitle: 'Connecting Theoretical Physics to Interactive Visual Feedback',
        category: 'Learning Strategy',
        cards: [
          {
            title: 'Abstract Math (Lectures)',
            badge: 'Theory',
            items: [
              '∇ × E = -∂B/∂t (Faraday)',
              'FSPL = (4πd/λ)²',
              'AF(ψ) = ∑ exp(j·n·ψ)',
              'Hard to grasp spatial intuitions from formulas alone.'
            ]
          },
          {
            title: 'Interactive RF Lab',
            badge: 'Simulation',
            items: [
              '60 FPS Canvas wavefield reveals constructive & destructive wavefronts.',
              'Instant slider changes show immediate spatial effects.',
              'Hover tooltips display intermediate variable derivations.'
            ]
          },
          {
            title: 'Field Engineering Instinct',
            badge: 'Mastery',
            items: [
              'Technicians instinctively understand why higher frequency needs tighter LoS.',
              'Engineers quickly spot grating lobes and tower blockage.',
              'Auditable results for customer designs.'
            ]
          }
        ],
        speakerNotes: 'RF is often taught as pure mathematics, which makes people intimidated. But electromagnetic fields are physical waves. By seeing waves constructively interfere on screen, the equations become common sense.'
      },
      {
        id: 3,
        slideNumber: 3,
        title: 'Module 1: Free Space Path Loss & The Frequency Paradox',
        subtitle: 'Why Space Does Not Attenuate Waves, But Receiver Aperture Does',
        category: 'Fundamentals',
        bulletPoints: [
          'The Friis Transmission Equation in decibels:',
          'FSPL (dB) = 32.44 + 20 log10(d_km) + 20 log10(f_MHz)',
          'The Frequency Paradox: Why does 60 GHz suffer higher FSPL than 2.4 GHz in pure vacuum?',
          'The vacuum of space has ZERO dissipation! Space does not absorb radio waves.',
          'The loss occurs because the effective physical aperture of an isotropic antenna is Ae = λ² / (4π).',
          'As frequency increases, wavelength shrinks, making the receiver antenna capture area smaller!'
        ],
        callout: {
          type: 'info',
          text: 'Key Principle: At higher frequencies, path loss increases because receiving antennas capture a smaller spatial slice of the expanding sphere.'
        },
        speakerNotes: 'Remember this forever: Free space path loss is NOT attenuation by the air. It is geometry. An isotropic antenna captures an area proportional to lambda squared. Smaller wavelength means smaller collecting bucket.'
      },
      {
        id: 4,
        slideNumber: 4,
        title: 'Module 2: The First Fresnel Zone & The 60% Clearance Rule',
        subtitle: 'Radio Waves Travel as Expanding Ellipsoids, Not Pencil Lasers',
        category: 'Propagation',
        cards: [
          {
            title: 'Fresnel Ellipsoid Physics',
            badge: 'Formulation',
            items: [
              'R₁ = 8.657 × √(D_km / f_GHz) at midpoint.',
              'At any point along the path: R₁ = √[ (λ·d₁·d₂) / (d₁ + d₂) ].',
              'The boundary represents a path length difference of λ/2 (180° phase flip).'
            ]
          },
          {
            title: 'Why Exactly 60% Clearance?',
            badge: '0.6 R₁ Rule',
            items: [
              'Clearing 100% of R₁ gives pure free space performance (0 dB excess loss).',
              'However, building giant towers is expensive.',
              'At 60% (0.6 R₁), diffraction loss is precisely 0 dB.',
              'Encroaching below 60% causes rapid signal cancellation and deep fades.'
            ]
          }
        ],
        speakerNotes: 'If you remember one rule from this course, make it the 60% Fresnel rule. If any building, tree, or ridge enters the inner 60% of that football-shaped zone, your link will suffer severe diffraction loss.'
      },
      {
        id: 5,
        slideNumber: 5,
        title: 'Module 3: Atmospheric Refraction & 4/3 Earth Bulge',
        subtitle: 'How Temperature & Pressure Gradients Bend Radio Waves Around Earth',
        category: 'Refraction',
        bulletPoints: [
          'Standard Atmosphere (k = 4/3): Decreasing atmospheric density bends radio rays downward toward Earth.',
          'We model this by keeping rays straight and magnifying Earth radius to 4/3 × 6,371 km = 8,495 km.',
          'Earth Bulge Formula: h (meters) = (d₁ × d₂) / (12.74 × k)',
          'At the midpoint of a 30 km link: h = (15 × 15) / (12.74 × 1.333) = 13.2 meters of earth curvature bulge!',
          'Radio Horizon Range: d_hor (km) ≈ 3.57 × [ √(k·h₁) + √(k·h₂) ]'
        ],
        callout: {
          type: 'warning',
          text: 'Field Warning: In desert or coastal regions, ducting (k > 2) or sub-refraction (k < 1) can bend rays upward, causing sudden link blackouts.'
        },
        speakerNotes: 'Earth is not flat, and radio rays do not travel in straight geometric lines. In standard air, they curve downward. This gives us the famous 4/3 earth model used in telecommunications planning worldwide.'
      },
      {
        id: 6,
        slideNumber: 6,
        title: 'Module 4: Phased Array Spatial Interference & Beam Steering',
        subtitle: 'Synthesizing Narrow Directional Beams Without Moving Mechanical Parts',
        category: 'Phased Arrays',
        interactiveWidget: 'phased-array',
        bulletPoints: [
          'Array Factor Formula: AF(ψ) = ∑ exp[ j·n·(k·d·cosθ + β) ]',
          'Constructive Interference occurs when path length difference equals phase shift: k·d·cosθ + β = 0.',
          'To steer the beam to angle θ₀, apply progressive phase shift: β = -k·d·cosθ₀.',
          'Grating Lobes appear when element spacing exceeds d > λ / (1 + |cosθ₀|)—wasting energy in unwanted directions!'
        ],
        callout: {
          type: 'info',
          text: 'Interactive Exercise: Use the slider to increase spacing d > 1.0λ. Observe how twin grating lobes emerge on the live canvas!'
        },
        speakerNotes: 'This is the magic of modern 5G and satellite arrays like Starlink. By electronically adjusting the phase shift beta, we steer the beam at the speed of light with zero mechanical motors.'
      },
      {
        id: 7,
        slideNumber: 7,
        title: 'Module 5: Parasitic Arrays — Tuning the Yagi-Uda Antenna',
        subtitle: 'Harnessing Mutual Coupling to Direct Radiation Along a Linear Boom',
        category: 'Antenna Design',
        interactiveWidget: 'antenna-studio',
        cards: [
          {
            title: 'Reflector (~0.495λ)',
            badge: 'Inductive',
            items: [
              '5% longer than resonant half-wave dipole.',
              'Induced current lags, reflecting wavefront forward.',
              'Spaced 0.15λ to 0.25λ behind driven element.'
            ]
          },
          {
            title: 'Driven Element (~0.473λ)',
            badge: 'Resonant',
            items: [
              'Resonant dipole or folded dipole (300Ω).',
              'Directly connected to transmitter feedline.',
              'Transfers RF energy into near-field.'
            ]
          },
          {
            title: 'Directors (~0.440λ)',
            badge: 'Capacitive',
            items: [
              '5% to 10% shorter than resonant dipole.',
              'Induced current leads, pulling wavefront forward.',
              'Each additional director narrows beamwidth and increases gain.'
            ]
          }
        ],
        speakerNotes: 'Notice that only ONE element is wired to the transmitter! The reflector and directors are parasitic wires that re-radiate energy with just the right phase lag and lead to focus the beam like a megaphone.'
      },
      {
        id: 8,
        slideNumber: 8,
        title: 'Module 6: Broadband Log-Periodic Dipole Arrays (LPDA)',
        subtitle: 'Frequency-Independent Antenna Design for Multi-Octave Bandwidths',
        category: 'Wideband Antennas',
        bulletPoints: [
          'Scaling Factor (τ): τ = L_{n+1} / L_n = R_{n+1} / R_n (Typically 0.82 to 0.95).',
          'Spacing Factor (σ): σ = d_n / (2 · L_n) (Typically 0.05 to 0.18).',
          'Half-Apex Angle (α): tan(α) = (1 - τ) / (4 · σ).',
          'Active Region: At any given frequency, only 2 to 3 dipoles near resonant half-wavelength (λ/2) radiate.',
          'Transposed Feedline: Phase is inverted 180° between adjacent elements to produce forward fire radiation toward the apex.'
        ],
        speakerNotes: 'If you need an antenna that operates across VHF and UHF simultaneously—from 50 MHz to 500 MHz—a resonant Yagi won\'t work. You need an LPDA, where the active zone slides smoothly up and down the boom as frequency changes.'
      },
      {
        id: 9,
        slideNumber: 9,
        title: 'Module 7: Travelling-Wave Antennas (Vee & Rhombic)',
        subtitle: 'Non-Resonant High-Directivity Wire Antennas with Terminating Resistors',
        category: 'Travelling Wave',
        cards: [
          {
            title: 'Resonant vs. Travelling Wave',
            badge: 'Physics',
            items: [
              'Resonant antennas have standing waves and reflections from open wire ends.',
              'Travelling-wave antennas terminate the far end with a non-inductive resistor (~600–800 Ω).',
              'Zero reflected wave; energy travels in one direction, producing wideband operation.'
            ]
          },
          {
            title: 'Balanis Rhombic Design Formula',
            badge: 'Balanis eq',
            items: [
              'Optimal Leg Length: l = λ / (2 · sin²Δ), where Δ is the target elevation takeoff angle.',
              'Optimal Height above ground: h = λ / (4 · sinΔ).',
              'Included Interior Apex Angle: φ = 90° - Δ.',
              'Produces high gain (15–25 dBi) for long-range trans-continental HF/VHF paths.'
            ]
          }
        ],
        speakerNotes: 'Balanis provides the definitive design equations for travelling-wave rhombics. By terminating the diamond apex with an 800-ohm resistor, we absorb the backward wave and achieve razor-sharp forward directivity.'
      },
      {
        id: 10,
        slideNumber: 10,
        title: 'Capstone Hands-On Challenge: Emergency Disaster Link',
        subtitle: 'Design a 20 km Medical Relief Data Link at 2.4 GHz in RF Lab',
        category: 'Practical Exam',
        cards: [
          {
            title: 'Scenario Requirements',
            badge: 'Assignment',
            items: [
              'Frequency: 2.4 GHz (WiFi ISM band).',
              'Distance: 20 km line-of-sight between hospital and relief base.',
              'Fade Margin: Must achieve ≥ 15.0 dB margin.',
              'Clearance: 60% of First Fresnel zone must clear intervening 8m tree ridge.'
            ]
          },
          {
            title: 'Submission Protocol',
            badge: 'Deliverable',
            items: [
              '1. Tune transmitter power, antenna gains, and tower heights in RF Lab.',
              '2. Verify that status badge flips to green "PASS".',
              '3. Click "Share via URL" or "Download JSON" and submit link to class portal.'
            ]
          }
        ],
        callout: {
          type: 'success',
          text: 'Certification Criterion: Students who submit a verified passing link budget and antenna specification receive the RF Lab Certified Planner badge.'
        },
        speakerNotes: 'Now it\'s your turn. Open the RF Lab calculator, set up the 20 km link parameters, and find the minimum tower height that achieves both 15 dB fade margin and clears the 60% Fresnel zone. Good luck!'
      }
    ]
  }
];
