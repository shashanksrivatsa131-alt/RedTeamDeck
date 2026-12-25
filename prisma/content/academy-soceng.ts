import type { CourseSeed } from "./types";

/**
 * Social Engineering path — SOC-101..103.
 * Every lesson task answer is DERIVED by applying the taught method to data
 * supplied IN THE TASK PROMPT (a pretext message, an incident description,
 * raw mail headers, a log excerpt, a scenario). Answers never appear verbatim
 * in the prompts or hints; all targets, domains and companies are synthetic.
 */
export const SOCENG_COURSES: CourseSeed[] = [
  {
    slug: "SOC-101",
    code: "SOC-101",
    title: "Social Engineering Psychology",
    level: "easy",
    summary:
      "Why the human layer folds: the influence levers every pretext weaponizes, the delivery vectors that carry them, and how to map an organization's human attack surface before you ever write a word of pretext.",
    hours: 3,
    lessons: [
      {
        id: "SOC-101-L1",
        idx: 1,
        title: "Cialdini's Levers: Authority, Scarcity, Reciprocity, Urgency",
        brief: "Name the lever a message pulls before you judge its content.",
        theory: [
          {
            type: "p",
            text: "Social engineering attacks the decision loop, not the stack. Under cognitive load, people trade slow reasoning for fast heuristics — the shortcuts Robert Cialdini catalogued as influence principles. Every pretext you will ever read pulls at least one lever, and most pull three; learning to name them within seconds is the difference between analysis and vibes.",
          },
          {
            type: "table",
            head: ["Lever", "The shortcut it abuses", "Classic line shape"],
            rows: [
              ["Authority", "Titles, badges and uniforms imply the request is pre-vetted", "This is Chris from Tier-2 support"],
              ["Scarcity", "Limited supply manufactures value and fear of missing out", "Only three license slots remain"],
              ["Reciprocity", "A favor received creates felt obligation to repay", "I covered your shift last Friday"],
              ["Urgency", "A shrinking window forces action before checking", "Reply within the hour or it lapses"],
              ["Social proof", "Everyone else did it, so it must be fine", "Your whole team has already enrolled"],
              ["Liking", "Familiar, similar people get easy compliance", "Remember me from the floor above?"],
            ],
          },
          {
            type: "p",
            text: "**Urgency versus scarcity** is the distinction people blur: scarcity limits the resource, urgency limits the time — and they stack, because both push the decision out of deliberate thinking and into reflex. The phrase \"only three seats, closing tonight\" is both levers in five words, which is why it survives in every phishing kit on earth.",
          },
          {
            type: "list",
            items: [
              "Authority + urgency: a VP plus a deadline is the single most common executive-pretext pairing",
              "Reciprocity + liking: the friendly favor from a colleague opens doors badges cannot",
              "Scarcity + urgency: quota and window closing together, the subscription-scam classic",
              "Social proof + authority: 'your manager already approved it' borrows one identity to certify another",
            ],
          },
          {
            type: "p",
            text: "The professional habit is the **remove-it test**: when several levers appear, mentally strip each one and see which deletion makes the request refusable. That lever is the load-bearer — the principle actually weaponized — and the rest are accelerants that only speed the compliance the load-bearer earns. Naming the load-bearer, not the loudest pressure, is what a serious analyst does.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The defensive mirror",
            text: "Awareness training that names the lever in a live sample outperforms generic 'be careful' by a wide margin — because it gives the target a label to attach mid-decision, and labeling is what re-engages deliberate thinking. This table is that checklist in both directions.",
          },
        ],
        task: {
          prompt:
            "A message hits a lab employee's phone (synthetic scenario):\n\n'Sorry to bug you — it's Marta from two floors up. I covered your Friday shift when you had the dentist, so I hate to ask twice, but I locked myself out this morning and left my badge at home. Could you meet me at the east entrance and let me through the staff door? Two minutes and I'll bring coffee around.'\n\nRun the remove-it test. Which Cialdini lever does the message weaponize — the one that, removed, makes the request feel refusable? Reply with that principle's name.",
          format: "A single lowercase word — the principle's name.",
          example:
            "e.g. a message leaning on 'your manager already signed off' would be answered with the authority lever's name",
        },
        answer: {
          type: "input",
          accepted: ["reciprocity"],
          explain:
            "The engine of the message is the stated favor — 'I covered your Friday shift' — which converts refusal into felt ingratitude: that is reciprocity, obligation created by a prior gift. Delete that one sentence and the ask collapses into a stranger at a door; the coffee offer merely doubles the same lever.",
        },
        hints: [
          "Ask what the message reminds the target that they already owe the sender — the felt debt is doing the work.",
          "Run the remove-it test: delete the mention of the covered shift and feel how the request changes in weight.",
          "The lever in play creates obligation out of a prior favor — not out of a title, a countdown, or a limited supply.",
        ],
        guidewalk: [
          "Read the message and mark every pressure it applies — favors, roles, clocks, limits.",
          "Run the remove-it test on each marked pressure in turn.",
          "Identify which single removal makes the ask refusable, and name that principle.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "SOC-101-L2",
        idx: 2,
        title: "Attack Vectors: Phishing, Vishing, Smishing, Impersonation",
        brief: "Classify a delivery vector from the channel and the impersonated role.",
        theory: [
          {
            type: "p",
            text: "A vector is three things: channel, payload, impersonation. Email carries phishing — spray or spear. SMS carries smishing, where shortened links and delivery lures thrive because phones hide preview detail. Live voice carries vishing, where a skilled caller converts in real time and caller-ID spoofing sets the stage. In-person contact carries impersonation tradecraft — the uniform, the clipboard, the vendor badge.",
          },
          {
            type: "table",
            head: ["Vector", "Channel", "Typical lure", "ATT&CK anchor"],
            rows: [
              ["Phishing (spray)", "Email at scale", "Credential pages, invoice lures", "T1566"],
              ["Spearphishing", "Email at one person", "Recon-aware role language, named docs", "T1566.001 / T1566.002"],
              ["Smishing", "SMS", "Package held, customs fee, parking fine", "Link-only payload, no preview"],
              ["Vishing", "Live voice call", "Helpdesk callback, stranded executive", "T1566.004"],
              ["Quishing", "QR code in any medium", "Parking sign, menu, email badge", "URL never appears as text"],
            ],
          },
          {
            type: "p",
            text: "The **payload ladder** matters as much as the channel: a credential-harvest page asks for one factor; an OAuth consent abuse page asks for a token; a push-bombing campaign asks only for a tired thumb; a malicious document (User Execution, T1204) asks for a click that runs code. The vector decides which rungs are reachable — SMS cannot deliver a macro document, and a QR code cannot carry a convincing invoice layout.",
          },
          {
            type: "p",
            text: "Classification discipline: the channel names the vector; the impersonated role names the pretext. A phone call claiming to be payroll is a voice vector wearing a payroll pretext — the two axes are orthogonal, and every report that confuses them teaches the SOC to watch the wrong telemetry.",
          },
          {
            type: "list",
            items: [
              "Throughput: email scales to millions; voice converts best but one target at a time",
              "Evidence: email persists on servers and gateways; voice evaporates unless recorded",
              "Preparation: voice demands live skill; email demands infrastructure and patience",
              "Interception risk: QR and SMS lures ride personal devices your mail gateway never sees",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Vector decides who gets notified",
            text: "Mail-gateway alerts, call-recording logs, MDM device telemetry — each vector lands in a different defender's hands. Classifying the vector correctly is not bookkeeping; it routes the incident to whoever actually holds the evidence.",
          },
        ],
        task: {
          prompt:
            "An authorized awareness exercise logs this incident for classification:\n\n'A staff member reports a call received by the internal service desk — not placed by her. The caller, posing as a sales director stranded at a client site with a dead phone, talked a junior technician into reading out the one-time code texted to the director's number, claiming the login was needed to rescue a stuck invoice before end of day.'\n\nClassify the delivery vector — the channel plus impersonation type — with the single standard term.",
          format: "One lowercase word — the vector's name.",
          example: "e.g. a mass email with a fake login page would be answered with the email vector's name",
        },
        answer: {
          type: "input",
          accepted: ["vishing"],
          explain:
            "The delivery channel was a live phone call with an impersonated executive role — the definition of voice-based spearphishing. The stranded-phone story and the one-time-code relay are the pretext's payload, not the vector; classify the channel first and the taxonomy answers itself.",
        },
        hints: [
          "Name the channel first: how did the contact physically reach the target organization?",
          "The email and SMS families are ruled out by the medium itself — this contact was synchronous and audible.",
          "Live voice plus an impersonated role has its own vector name in the taxonomy table.",
        ],
        guidewalk: [
          "Identify the channel the contact arrived on.",
          "Separate the impersonated role and the story (the pretext) from the delivery mechanism.",
          "Map the channel to its vector name in the taxonomy.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "SOC-101-L3",
        idx: 3,
        title: "Human Attack-Surface Mapping and Pretext Foundations",
        brief: "Measure the human surface and build pretexts that fit it.",
        theory: [
          {
            type: "p",
            text: "An organization's human attack surface is roles times processes times channels: who can grant what, through which door. Helpdesk can reset credentials and MFA. HR can change payroll data. Facilities controls badges. Finance approves payment changes. Mapping which roles hold which grants — and which channels they answer on — is the entire groundwork of every pretext that follows.",
          },
          {
            type: "table",
            head: ["Role", "What they can grant", "Natural channel"],
            rows: [
              ["Helpdesk", "Password and MFA resets, unlock accounts", "Phone, chat, ticketing"],
              ["HR", "Payroll changes, PII disclosure", "Email, portal, forms"],
              ["Facilities", "Badge issuance, physical access", "In person, rarely verified"],
              ["Finance / AP", "Vendor bank-detail changes, payment release", "Email approval chains"],
              ["Recruiter", "Resume intake, PII collection", "Public-facing email"],
            ],
          },
          {
            type: "p",
            text: "A **pretext** stands on four legs: a role, a reason, a plausible need, and an exit. The reason must reference a process the target already believes exists ('the migration', 'the audit', 'the onboarding wave'); the need must be something the role plausibly requires; the exit spares the target the burden of verifying — or offers a fake verification path that fails harmlessly. Weak pretexts fail on the reason leg more often than any other.",
          },
          {
            type: "p",
            text: "Measuring the surface is what authorized awareness campaigns are for: click rates per department, report rates, retry behavior. The numbers behave like vulnerability scores — they tell you where training budget pays back fastest, and finance departments reliably out-click engineering by multiples wherever it is measured.",
          },
          {
            type: "list",
            items: [
              "Out-of-office autoreplies leak names, roles, schedules and backup contacts — pretext gold",
              "Conference talk bios and job postings reveal internal tooling and process names to mirror",
              "Mail signature formats tell you exactly how an internal request should look",
              "Org charts identify who trusts whom — the approval path a fake request should ride",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Mapping is read-only",
            text: "Human attack-surface mapping is OSINT against the engagement's authorized list — no contact happens during it, which is precisely what keeps it groundwork rather than attack. Contact belongs to the authorized, scheduled phase with its pretexts pre-approved in writing.",
          },
        ],
        task: {
          prompt:
            "An authorized awareness campaign at a synthetic firm measured two departments. Finance: the lure reached 25 staff and 4 clicked the simulated credential page. Engineering: the lure reached 20 staff and 1 clicked. Express finance's susceptibility as the campaign's standard integer percentage (clicks divided by reached — it comes out exact, no rounding needed).",
          format: "A single integer (the percent value, no symbol).",
          example: "e.g. 3 clicks among 15 recipients would be answered as 20",
        },
        answer: {
          type: "input",
          accepted: ["16"],
          explain:
            "Finance clicked 4 of 25: four divided by twenty-five is 0.16 — sixteen percent, roughly triple engineering's five percent. That gradient is the classic finance-first susceptibility pattern awareness programs exist to measure and correct.",
        },
        hints: [
          "The metric divides the department's clicks by the number of staff the lure actually reached.",
          "Finance's denominator is the twenty-five reached; the numerator is the four who clicked.",
          "Scale the resulting fraction to a whole-number percentage — it lands exactly, no rounding.",
        ],
        guidewalk: [
          "Pick out the finance row: clicks and reached count.",
          "Divide the clicks by the reached count.",
          "Express the result as a whole-number percentage with no symbol.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "SOC-101-L4",
        idx: 4,
        title: "Capstone: Dissect a Pretext",
        brief: "Triage a full pretext message to the one lever that carries it.",
        theory: [
          {
            type: "p",
            text: "Full-message triage is the capstone skill: inventory the pressures, sort them into levers, run the remove-it test on each, and name the surviving load-bearer. It is the same workflow a mail analyst uses to write the awareness debrief — structured, fast, and explainable to a manager in one sentence.",
          },
          {
            type: "p",
            text: "**Message forensics**: read the sender identity claim (role, seniority, internal or external), the ask (what action, on what clock, with what secrecy), the verification resistance ('no need to call back'), and the process references ('the audit', 'the migration'). Each claim in those four zones maps to exactly one lever, and the load-bearer almost always lives in the identity claim.",
          },
          {
            type: "table",
            head: ["Signal in the message", "The lever it serves"],
            rows: [
              ["Senior title in the signature or opener", "Authority — the claim that the request outranks you"],
              ["Countdown phrases, 'within the hour'", "Urgency — collapse the checking window"],
              ["Remaining-slot counts, 'last window'", "Scarcity — manufacture value and loss"],
              ["Prior-favor reminders", "Reciprocity — convert refusal into ingratitude"],
              ["'Everyone else already has'", "Social proof — borrow the crowd's consent"],
              ["Shared-team familiarity, in-jokes", "Liking — similarity reads as safety"],
            ],
          },
          {
            type: "list",
            items: [
              "Mark every pressure phrase before interpreting any of them",
              "Tag each phrase with its lever from the triage table",
              "Run the remove-it test on the two strongest candidates",
              "Write the debrief line: lever, evidence, control",
            ],
          },
          {
            type: "p",
            text: "The debrief sentence has a fixed shape — \"the message weaponizes X by doing Y; the control is Z\" — because vague debriefs train nobody. The control almost always writes itself once the lever is named: authority routes to out-of-band verification, urgency to a cooling-off rule, scarcity to a supply check through the real channel.",
          },
          {
            type: "p",
            text: "Where the load-bearer sits tells you where to write the debrief: identity claims dominate executive pretexts, deadline claims dominate subscription scams, and favor claims dominate colleague impersonation. The location of the lever also predicts the control the debrief will recommend — verification through the management chain, a cooling-off rule, or a quick check with the real colleague respectively.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Triage like an analyst",
            text: "Speed with structure: a practiced analyst classifies a full pretext in under a minute and can defend the call. The skill compounds — every real phishing sample your team forwards becomes a training artifact once you can name its load-bearer.",
          },
        ],
        task: {
          prompt:
            "The lab's mail sampler captured this internal-looking message (all names and domains synthetic):\n\nFrom: 'Elena Vasquez, VP Finance' <e.vasquez@fin-ext.trainlab.example>\nTo: payments@trainlab.example\nSubject: Audit close — sign-off needed in the next hour\n\nTeam — the external auditors close the books at 14:00 today and your approval profile is the last blocking item on their list. I have already spoken with your manager and they assumed you would handle it; we only have the one window before the auditors leave. Send the confirmation codes for the vendor queue to my external address so I can show them before the call — and let's keep this between us until the announcement.\n\nRun the remove-it test: which single lever, if removed, makes the request refusable? Reply with that principle's name.",
          format: "One lowercase word — the lever's name.",
          example: "e.g. a message whose engine is a countdown would be answered with the urgency lever's name",
        },
        answer: {
          type: "input",
          accepted: ["authority"],
          explain:
            "Every accelerant is stacked — the 14:00 clock (urgency), the single window (scarcity), the manager's blessing (social proof), the secrecy request — but strip the VP title and the audit-room claim, and a payments clerk owes a stranger nothing. The compliance rests on the sender's claimed rank: authority is the load-bearer, and the out-of-band verification rule is its named control.",
        },
        hints: [
          "Inventory the pressures first: the title, the clock, the single window, the manager claim, the secrecy request.",
          "Run the remove-it test on each in turn — which deletion makes a refusal feel safe rather than career-risky?",
          "The countdown and the scarcity only accelerate the decision; ask what the message claims the sender IS.",
        ],
        guidewalk: [
          "List every pressure phrase the message contains.",
          "Tag each phrase with its lever from the triage table.",
          "Apply the remove-it test to the two strongest candidates.",
          "Name the lever whose removal breaks the ask, and submit its name.",
        ],
        xp: 120,
        minutes: 35,
      },
    ],
    assessment: {
      title: "SOC-101 Certification Check",
      questions: [
        {
          q: "'Only three enrollment slots remain' is which lever?",
          options: ["Authority", "Scarcity", "Reciprocity", "Liking"],
        },
        {
          q: "A live phone call impersonating a traveling executive is which vector?",
          options: ["Phishing", "Smishing", "Vishing", "Quishing"],
        },
        {
          q: "Which control most reliably defeats urgency pressure?",
          options: [
            "Longer passwords",
            "Verifying out-of-band on a known channel before acting",
            "Replying to ask the sender if it is real",
            "Enabling read receipts",
          ],
        },
        {
          q: "A pretext's four required elements are:",
          options: [
            "Role, reason, plausible need, exit",
            "Domain, certificate, relay, gateway",
            "Timing, tone, font, logo",
            "Payload, encoder, packer, loader",
          ],
        },
        {
          q: "What does the remove-it test identify in a stacked message?",
          options: [
            "The phishing kit's vendor",
            "The one lever whose removal makes the ask refusable",
            "The malware family attached",
            "The sender's real IP address",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Limited supply manufactures value and fear of missing out — scarcity's signature." },
        { idx: 2, why: "Voice channel plus impersonated role — vishing, ATT&CK T1566.004." },
        { idx: 1, why: "The pause plus known-channel verification breaks the in-the-moment decision the lever attacks." },
        { idx: 0, why: "Role and reason make the ask natural; the need justifies it; the exit spares verification." },
        { idx: 1, why: "It isolates the load-bearing influence principle from the accelerants stacked around it." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "SOC-102",
    code: "SOC-102",
    title: "Phishing Infrastructure & Detection Avoidance",
    level: "medium",
    summary:
      "How phishing mail is built, authenticated and filtered — taught so defenders can tear it apart: message anatomy across SPF, DKIM and DMARC, the infrastructure layer of lookalike domains and redirectors, and the evasion concepts your mail gateway must be ready for.",
    hours: 5,
    lessons: [
      {
        id: "SOC-102-L1",
        idx: 1,
        title: "Anatomy of a Phishing Email",
        brief: "Trace the trust path from the envelope sender to the visible From.",
        theory: [
          {
            type: "p",
            text: "A phishing email has two bodies: what the user sees — the From display name, subject, body, links — and what the mail infrastructure sees — the envelope sender, the header chain, the authentication results. Phishing lives in the gap between the two: the display whispers 'IT Service Desk' while the envelope confesses a bulk mailer on a rented address.",
          },
          {
            type: "p",
            text: "**SPF** is the first check: the sending domain publishes a DNS TXT record listing the IPs allowed to send as it, and the receiving MTA checks the connecting server against that list. The identity SPF validates is the ENVELOPE sender — the Return-Path / MAIL FROM domain — not the display From: line the user actually reads. A message can sail through SPF for a junk domain while visually impersonating your bank.",
          },
          {
            type: "p",
            text: "**DKIM** is the cryptographic check: the sender signs selected headers plus a body hash with a private key, and publishes the matching public key in DNS at a name built from two signature tags — the selector under the _domainkey sub-domain of the signing domain. The receiver rebuilds and verifies. The d= tag names the claimed signing domain; tampering with the body or any signed header breaks the signature.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A DKIM-Signature dissected: d= claims the signer, s= picks the DNS key, h= lists what is covered",
            code: `DKIM-Signature: v=1; a=rsa-sha256; d=mailer.corp.example; s=mail23;
                h=from:to:subject:date; bh=QkFTRTY0=; b=U0lHTkFUVVJF=`,
          },
          {
            type: "p",
            text: "**DMARC** is the policy layer that ties the human-visible identity to the machine-validated ones: it checks ALIGNMENT — the display From: domain must match (relaxed: same organization) the domain that passed SPF or the domain in DKIM's d= — and then applies the published policy p=none, quarantine, or reject. A lookalike sender passes SPF for its own junk domain and can even DKIM-sign it correctly, and still fails alignment against the brand it imitates. That failure is the detection.",
          },
          {
            type: "table",
            head: ["Check", "What it validates", "Where it lives", "Typical failure"],
            rows: [
              ["SPF", "Envelope sender's domain vs connecting IP", "TXT at the sending domain", "legitimate SaaS senders trip it constantly"],
              ["DKIM", "Signature integrity and the d= claim", "selector._domainkey records", "stale selectors, broken canonicalization"],
              ["DMARC", "From alignment plus policy", "_dmarc TXT", "alignment miss on lookalike domains"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Read the chain, not the display",
            text: "Received headers are stamped bottom-up by every hop, each with time, address and TLS state. That chain — never the display name — is what forensics trusts. One look at Return-Path versus From: settles most 'is this real' questions before any tooling runs.",
          },
        ],
        task: {
          prompt:
            "Your gateway captured this signed header set from a suspected campaign message (synthetic domains):\n\nDKIM-Signature: v=1; a=rsa-sha256; d=trainlab.example; s=sel2024;\n                h=from:to:subject; bh=QkFTRTY0=; b=U0lHTkFUVVJF=\n\nThe receiver wants to fetch the public key before deciding anything else. At exactly which DNS record owner name does it look?",
          format: "The full DNS record owner name.",
          example: "e.g. for d=corp.example and s=mail23 the answer would be mail23._domainkey.corp.example",
        },
        answer: {
          type: "input",
          accepted: ["sel2024._domainkey.trainlab.example"],
          explain:
            "DKIM key records always live at the selector under the _domainkey sub-domain of the signing domain: the s= tag (sel2024) joins the d= tag (trainlab.example) into sel2024._domainkey.trainlab.example, queried as TXT — assembling that name from the header is the muscle this drill builds.",
        },
        hints: [
          "The name is assembled from two values already sitting in the signature header — the tag that selects the key and the tag that names the signer.",
          "The pattern is always the selector, then the underscore-prefixed domainkey label, then the signing domain.",
          "Read the s= and d= tags from the header and join them into that standard lookup shape.",
        ],
        guidewalk: [
          "Locate the selector and signing-domain tags inside the signature header.",
          "Recall which tag picks the key record and which names the signing domain.",
          "Assemble the DNS owner name in the taught pattern.",
          "Submit the full record owner name.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "SOC-102-L2",
        idx: 2,
        title: "Infrastructure: Lookalikes, Redirectors, Gateways",
        brief: "Triage newly seen sending domains with a rule score.",
        theory: [
          {
            type: "p",
            text: "A campaign's infrastructure layer has three components: sending domains (fresh registrations or aged purchases), redirectors (open redirects on trusted sites, URL shorteners, compromised CMS pages), and gateways — reverse-proxy phishing nodes that front a real login, the Adversary-in-the-Middle pattern (T1557) that captures credentials AND the session cookie, defeating one-time passcodes.",
          },
          {
            type: "table",
            head: ["Lookalike trick", "Shape it takes", "Detection tell"],
            rows: [
              ["Twin TLD / hyphen swap", "trainlab-example.com vs trainlab.example", "string distance on labels"],
              ["Homoglyph IDN", "Cyrillic а inside a Latin label", "punycode xn-- appearing in logs"],
              ["Sub-domain cloak", "portal.trainlab.example.sessions.io", "read the last two labels — the real registrable domain"],
              ["Plural or case twin", "TrainLabs.example", "normalization before comparison"],
            ],
          },
          {
            type: "p",
            text: "**Certificate transparency** closes the timing gap: every TLS certificate issued for a lookalike domain appears in public CT logs, so crt.sh-style monitors flag hostile names at issuance — often days before the first phish. Newly-registered-domain feeds do the same for the DNS layer. Infrastructure takes days to build; legitimate senders are almost never brand-new.",
          },
          {
            type: "p",
            text: "The redirector's value is borrowed trust: the first hop's hostname is a real, reputable site carrying an open redirect, so a link scanner that checks reputation on the visible hostname passes it — the true destination rides in the parameter. This is why detection belongs at click-time follow-through, not at reputation lookup alone.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A SpamAssassin-style evidence score — the numbers drive triage queue order, not verdicts",
            code: `+2  label matches a protected tenant or brand (lookalike)
+5  domain registered within 30 days
+3  TLS certificate first seen within 30 days
+1  no DMARC record published on the sender domain
+4  SPF hardfail on first observed connection
+3  display From domain differs from envelope domain`,
          },
          {
            type: "list",
            items: [
              "Scores order a manual review queue — they never auto-block on their own",
              "High scores trigger temporary holds and retro-hunts through mail logs",
              "Every triaged domain feeds back into the lookalike watchlist",
              "Registration age is the strongest single signal in practice",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Why this is defensive",
            text: "The score model taught here is the same one mail gateways have used for decades: named rules, additive weights, explainable totals. When you can compute one by hand, gateway verdicts stop being magic and start being evidence you can argue with.",
          },
        ],
        task: {
          prompt:
            "The lab feed hands you this record for a newly seen sender (synthetic domain, authorized exercise):\n\n- hostname: fin-trainlab.example (label twin of the protected tenant)\n- domain registered: 3 days ago\n- TLS certificate first seen: 9 days ago\n- DMARC record: none published\n- SPF result on first connection: softfail (record ends ~all)\n- display From domain differs from envelope domain\n\nApply the triage rule table exactly as taught. What total score does the record earn?",
          format: "A single integer.",
          example:
            "e.g. a plain non-lookalike domain, 200 days old, with DMARC published and an aligned From would score 0",
        },
        answer: {
          type: "input",
          accepted: ["14"],
          explain:
            "Five rules fire: lookalike label +2, registration under 30 days +5, fresh certificate +3, no DMARC +1, and the From/envelope mismatch +3 — a total of 14. The SPF softfail earns nothing: that rule requires the harder failure mode, and a ~all record does not meet it. Reading the rule's condition precisely is the whole exercise.",
        },
        hints: [
          "Walk the rule list one line at a time and mark which conditions the record actually satisfies.",
          "Careful with the SPF line — the rule demands the stricter failure mode, and a tilde-all record does not meet it.",
          "Five rules fire; add their weights from the table.",
        ],
        guidewalk: [
          "Check each rule's condition against the record's fields, one by one.",
          "Skip any rule whose condition is only partially met — mind the SPF distinction.",
          "Sum the weights of the rules that fire.",
          "Submit the total as a bare integer.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "SOC-102-L3",
        idx: 3,
        title: "Filters and Evasion Fundamentals (Defensive Lens)",
        brief: "Know the gap each evasion aims at — and the detector that closes it.",
        theory: [
          {
            type: "p",
            text: "The modern mail-gateway stack is a pipeline of independent sensors: IP and domain reputation, header anomaly checks, content classifiers, attachment detonation in sandboxes, URL rewriting with post-delivery re-scanning, and — as the final sensor — the human clicking report. Every evasion in the wild aims at a specific gap in that pipeline, which is why you learn them as gaps, not as tricks.",
          },
          {
            type: "table",
            head: ["Evasion concept", "The gap it exploits", "The detector that closes it"],
            rows: [
              ["Link inside an attached image", "scanners cannot reliably OCR an image", "QR/image heuristics plus user reporting"],
              ["QR code in the body (quishing)", "the URL never appears as text", "gateway QR decoding and rendering"],
              ["Homoglyph lookalike domain", "visual match, byte mismatch", "confusable normalization, punycode logging"],
              ["Open-redirect first hop", "reputation checks see the trusted host", "click-time destination follow-through"],
              ["Time-bombed redirect", "clean at scan time, hostile at click time", "post-delivery URL re-scans"],
              ["AiTM reverse-proxy gateway", "MFA passes — the session cookie is stolen", "session anomaly detection, token binding"],
            ],
          },
          {
            type: "p",
            text: "The **scan/click delta** is the timing weapon: detonation happens at delivery, when the gateway's sandbox fetches the link from a datacenter IP; a human clicks hours later from an office subnet. A redirect that serves benign content to datacenter address space and the credential page to the target's region defeats any point-in-time check — which is exactly why re-writing links and re-checking at click time exists.",
          },
          {
            type: "list",
            items: [
              "Post-delivery re-scan on every click, not just on delivery",
              "Quarantine retroactively when a URL's verdict changes after delivery",
              "Pull delivered copies of a message once a campaign is identified",
              "Feed every triaged sample back into classifier retraining",
            ],
          },
          {
            type: "p",
            text: "The defender's asymmetry is structural and worth stating precisely: the filter gets one automated look at delivery, while the attacker gets unlimited retries against every human in the company. That asymmetry is the argument for the controls that sit outside the gateway — user reporting buttons, out-of-band verification habits, and session-anomaly detection on the identity provider.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Evasion knowledge is detection knowledge",
            text: "This material is taught so you can write detectors and policies, name the gap in a debrief, and pressure-test your own gateway with authorized simulations. Reproducing any of it against systems you do not own is a different profession — the illegal one.",
          },
        ],
        task: {
          prompt:
            "A gateway log from an authorized lab campaign records one URL's verdict history:\n\n13:20  sandbox fetch from the gateway's datacenter IP: HTTP 200, static placeholder page, no form\n15:35  user click from the office subnet: HTTP 200, credential form rendered\n\nHow many minutes passed between the clean detonation and the malicious redirect — the window the time-bomb relied on?",
          format: "A single integer of minutes.",
          example: "e.g. a clean scan at 09:00 and a phishing click at 09:45 would be 45",
        },
        answer: {
          type: "input",
          accepted: ["135"],
          explain:
            "From 13:20 to 15:35 is two hours and fifteen minutes — 135 minutes of scan/click delta. That is exactly the gap post-delivery re-scanning exists to close: the verdict changed after delivery passed, and only a re-check at click time (or a retroactive pull of delivered mail) catches it.",
        },
        hints: [
          "Subtract the two timestamps — borrow carefully across the hours and minutes.",
          "Two full hours plus a quarter of one — convert both parts into minutes.",
          "Compute the later clock stamp minus the earlier one as hours times sixty plus the minute remainder.",
        ],
        guidewalk: [
          "Write both timestamps down in order.",
          "Convert each into minutes past midday.",
          "Subtract the scan time from the click time.",
          "Submit the delta in minutes.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "SOC-102-L4",
        idx: 4,
        title: "Capstone: Header Forensics",
        brief: "Condemn or clear a message from its raw headers alone.",
        theory: [
          {
            type: "p",
            text: "Full header forensics is a fixed workflow: read the Received chain bottom-up, compare Return-Path against the visible From:, check what the DKIM d= claims, and reason through the three checks in order. The discipline that makes it forensic is that you derive the verdict from the raw headers yourself — Authentication-Results lines are opinions rendered by other gateways, and gateways disagree.",
          },
          {
            type: "code",
            lang: "text",
            caption: "The decision ladder, in order, using only what the headers give you",
            code: `1. Envelope layer: is the connecting IP authorized for the Return-Path domain?
2. Signature layer: does the signature verify for the d= domain?
3. Policy layer: does the visible From domain align with EITHER passing identity?`,
          },
          {
            type: "p",
            text: "The classic lookalike shape resolves beautifully through the ladder: SPF passes — the spammy sender genuinely IS authorized for its own junk domain; DKIM passes — it signs its own mail with its own key; and the message still fails the policy layer, because the From: display domain aligns with neither passing identity. Two green checks and one red is the most common verdict in real campaigns — and the red one is the detection.",
          },
          {
            type: "table",
            head: ["Header pair you observe", "What it means"],
            rows: [
              ["Return-Path junk domain + From tenant domain", "alignment failure — quarantine per policy"],
              ["Received chain through unexpected geography", "aged infrastructure rented for the campaign"],
              ["Reply-To on a different domain than From", "reply hijack — responses leave the brand"],
              ["Envelope and display domains matching, SPF failing", "outright spoofing of a domain with strict SPF"],
            ],
          },
          {
            type: "list",
            items: [
              "Preserve the full header set before touching anything — it is the evidence",
              "Note the connecting IP from the bottom-most Received hop",
              "State the alignment verdict and the exact check it failed",
              "Attach the DNS records you fetched, so the verdict is reproducible",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Never conclude from Authentication-Results alone",
            text: "Gateways stamp verdicts with different policies and different vintages of DNS cache. Derive from the raw headers and the live DNS yourself — the disagreement between two gateways' stamped results is itself evidence worth noting in the report.",
          },
        ],
        task: {
          prompt:
            "The gateway hands you the raw headers of a captured campaign message, plus two facts you cannot derive from headers alone (all domains synthetic):\n\nReceived: from mail-out.bounce-mailer.example (203.0.113.99)\n          by mx.trainlab.example with ESMTPS id 4Xk19z\nReturn-Path: <news@bounce-mailer.example>\nDKIM-Signature: v=1; a=rsa-sha256; d=bounce-mailer.example; s=sel01;\n                h=from:to:subject; bh=QkFTRTY0=; b=U0lHTkFUVVJF=\nFrom: \"IT Service Desk\" <no-reply@it.trainlab.example>\nTo: alice@trainlab.example\nSubject: Mailbox deactivation notice\n\nFact one: bounce-mailer.example publishes the SPF record 'v=spf1 ip4:203.0.113.99 -all'.\nFact two: the DKIM signature above verifies cleanly — body intact, signed headers intact.\n\nWork the three checks in their taught order and reply with the NAME of the single check this message fails.",
          format: "One lowercase word — the failing check's name.",
          example: "e.g. if the signature did not verify, you would answer with the signature layer's name",
        },
        answer: {
          type: "input",
          accepted: ["dmarc"],
          explain:
            "SPF passes: the connecting IP 203.0.113.99 is authorized by the published record for the envelope domain. DKIM passes: the signature's d= is bounce-mailer.example and it verifies. But the visible From: reads it.trainlab.example, which aligns with neither passing identity — that alignment failure is the DMARC check failing, and it is precisely the break the lookalike display trick relies on. Two passes, one fail, and the failed layer is the reportable finding.",
        },
        hints: [
          "Evaluate the three layers in their taught order using the two facts you were handed.",
          "The envelope sender and the signing domain are the same junk domain, and both of their checks succeed on it.",
          "The remaining layer compares the visible display domain against the two identities that just passed — and neither matches.",
        ],
        guidewalk: [
          "Check the envelope layer against the supplied DNS record.",
          "Check the signature layer against the supplied verification fact.",
          "Ask what the policy layer compares, and compare it yourself.",
          "Name the one layer whose check fails and submit its name.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "SOC-102 Certification Check",
      questions: [
        {
          q: "SPF validates which identity?",
          options: [
            "The display From: domain",
            "The envelope sender (Return-Path) domain against the connecting IP",
            "The recipient's mail domain",
            "The DKIM d= domain, always",
          ],
        },
        {
          q: "DMARC alignment compares:",
          options: [
            "The visible From: domain against the SPF or DKIM validated domains",
            "Reply-To against Return-Path",
            "The subject against the body hash",
            "The Message-ID against the MX record",
          ],
        },
        {
          q: "Where is a DKIM public key published?",
          options: [
            "_dmarc.domain as TXT",
            "selector._domainkey.domain as TXT",
            "The MX record for the domain",
            "The SPF ip4 mechanism list",
          ],
        },
        {
          q: "Why does an open redirect on a trusted site help a link survive point-in-time scanning?",
          options: [
            "It encrypts the final destination",
            "The visible hostname is trusted, so reputation checks may pass it",
            "It forges the DKIM signature",
            "It hides the email's sender from the gateway",
          ],
        },
        {
          q: "Which control most directly stops exact-domain spoofing of your brand at other MTAs?",
          options: ["SPF with softfail", "DKIM key rotation", "DMARC with p=reject", "Adding a second MX"],
        },
      ],
      answers: [
        { idx: 1, why: "SPF is an envelope-level IP authorization check for the sending domain, not the display identity." },
        { idx: 0, why: "Alignment ties the human-visible sender to an IP- or cryptographically-validated identity." },
        { idx: 1, why: "The selector tag joins the _domainkey label under the signing domain — that TXT record holds the key." },
        { idx: 1, why: "Reputation keys on the visible host; the true destination rides in the redirect parameter." },
        { idx: 2, why: "A reject policy blocks unaligned use of your domain at every receiving MTA that honors it." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "SOC-103",
    code: "SOC-103",
    title: "Vishing, Impersonation & Physical Pretexts",
    level: "medium",
    summary:
      "The voice and physical layers of the human attack surface: vishing script structure, the concept-level physics of tailgating and badge attacks, MFA fatigue and helpdesk pretexts, deepfake voice awareness — and the OPSEC discipline to respond correctly when you are the target.",
    hours: 4,
    lessons: [
      {
        id: "SOC-103-L1",
        idx: 1,
        title: "Vishing Script Structure and Impersonation Tradecraft",
        brief: "Break a call into its beats and time the compliance pump.",
        theory: [
          {
            type: "p",
            text: "Vishing scripts are engineered, not improvised. Every effective one runs the same beat structure: an opener that anchors identity and authority, an emotional frame that raises the stakes, a micro-ask — something trivially easy to agree to — and then the escalation to the real request, closed with an exit that defuses verification. Learn the beats and you can annotate any transcript in one read.",
          },
          {
            type: "table",
            head: ["Beat", "Purpose", "The shape it takes"],
            rows: [
              ["Opener", "Anchor identity, role and legitimacy", "This is Chris, Tier-2 support, ticket 88012"],
              ["Emotional frame", "Raise the stakes emotionally", "We are about to lose the session"],
              ["Micro-ask", "Start the compliance ladder with something trivial", "Just read me the six digits on your screen"],
              ["Escalation", "Convert small compliance into the real ask", "I will need the full reset code now"],
              ["Close", "Defuse verification and end the call", "No callback needed — I will close the ticket myself"],
            ],
          },
          {
            type: "p",
            text: "**Impersonation tradecraft** is mostly mirroring: internal jargon harvested from job postings, support portals and conference talks makes the caller sound native, and sounding native substitutes for being known. Fake verification offers are a signature move — 'call the desk, I will hold' builds trust while the caller plans to talk past it. Caller-ID spoofing sets the stage on VoIP, which is the argument for STIR/SHAKEN-style caller authentication frameworks on the defensive side.",
          },
          {
            type: "p",
            text: "The counter-structure defenders drill is short: hang up and call back on the known number, verify the ticket in the real system, and never share codes — a policy stated absolutely, so no social pressure can negotiate with it. The same three rules are what an authorized role-player must hold to: the pretext is approved in writing, the exercise is time-boxed, and an abort word ends it on demand.",
          },
          {
            type: "list",
            items: [
              "Anchor details offered unprompted are a scripted tell, not proof of legitimacy",
              "Stacked urgency across beats marks the escalation the script is designed for",
              "Verification deflection in the close is the beat that betrays the whole design",
              "Elapsed-time analysis of beats shows the warm-up window the caller buys",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Authorized role-play only",
            text: "Unannounced vishing against real staff outside a written, authorized exercise is a career-ending event and, in most jurisdictions, a crime. Every beat table in this lesson exists so defenders and authorized teams can recognize and measure the pattern — not so anyone can freestyle it against a stranger's service desk.",
          },
        ],
        task: {
          prompt:
            "During an authorized exercise, the target recorded the call's beat timeline (timestamps are elapsed call time):\n\n00:00  Opener: 'Chris, Tier-2 support, ticket 88012'\n01:15  Micro-ask: 'Just read me the six digits on your screen'\n02:30  Escalation: 'We'll lose the session — I need the full reset code'\n04:05  Close: 'No need to call the desk back, I'll close the ticket'\n\nHow many seconds elapse between the opener and the first credential request?",
          format: "A single integer of seconds.",
          example: "e.g. an opener at 00:00 and an ask at 02:10 would be 130",
        },
        answer: {
          type: "input",
          accepted: ["75"],
          explain:
            "The first credential request is the micro-ask at 01:15 — one minute and fifteen seconds, i.e. 75 seconds past an opener that costs nothing on the clock. That seventy-five-second warm-up is the trust-building window the script buys before it ever asks for anything sensitive.",
        },
        hints: [
          "Find the beat where the caller first asks for something secret, and take its timestamp.",
          "Convert that timestamp fully into seconds past the start of the call.",
          "The opener sits at zero elapsed time, so the gap equals the ask's own offset in seconds.",
        ],
        guidewalk: [
          "Locate the beat that first requests credential material.",
          "Read its elapsed timestamp.",
          "Convert minutes and seconds into a total in seconds.",
          "Submit the gap from the opener.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "SOC-103-L2",
        idx: 2,
        title: "Physical Access: Tailgating and Badge Concepts",
        brief: "Reason about the physical controls without touching them.",
        theory: [
          {
            type: "p",
            text: "The physical layer honors no firewall: a door held open is authentication bypassed by courtesy. This lesson is deliberately concept-level — what the controls are, why they fail socially, and how authorized physical-penetration exercises measure them. No construction or operational detail belongs here, and none is given.",
          },
          {
            type: "table",
            head: ["Technique (concept)", "Why it works on people", "The countermeasure"],
            rows: [
              ["Tailgating / piggybacking", "Nobody wants to slam a door on a colleague", "mantraps, badge-plus-PIN doors, escort policy"],
              ["Badge cloning (legacy proximity formats)", "Old unauthenticated card formats can be replayed", "smartcard migration, encrypted reader protocols"],
              ["USB drops", "Curiosity beats policy in a hallway", "device allowlisting, port lockdown"],
              ["Shoulder-surfing a PIN pad", "Sightlines are not access control", "privacy shields, PIN rotation"],
            ],
          },
          {
            type: "p",
            text: "**Door telemetry** is the physical layer's logging: access controllers badge every entry, and an ajar or forced-door alarm measures how long a door stays open. The propped-door window is the physical equivalent of a session timeout — it is the interval during which one badge can admit several bodies, and the metric facilities teams report on is exactly that open-window in seconds.",
          },
          {
            type: "list",
            items: [
              "Policy beats hardware: the challenge-without-contact rule ('badge, please') costs nothing and works",
              "No-shared-doors policy removes the courtesy loophole entirely",
              "Visitor badges visually distinct from staff badges make anomalies visible",
              "Authorized exercises measure dwell time and doors tested, then report both",
            ],
          },
          {
            type: "p",
            text: "What authorized physical testing looks like on paper: written scope naming which doors and which buildings, escort and no-force clauses, a count of doors tested, dwell-time measurements, and a debrief that maps each failure to a specific control gap. The output is the same as any other engagement — a finding a facilities manager can act on, not a war story.",
          },
          {
            type: "p",
            text: "Metrics are what turn physical testing from theater into engineering: doors tested, dwell time, propped-window totals, and per-entrance failure rates belong in the same report as any network finding. A facilities manager can act on a number; they cannot act on an anecdote — and the number is what survives the meeting where budgets get decided.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Deliberately non-actionable",
            text: "This course explains control concepts and their social failure modes for defense and exercise design. Building, carrying or using cloning hardware against any real facility without written authorization is out of scope here and unlawful almost everywhere.",
          },
        ],
        task: {
          prompt:
            "The lobby controller at a synthetic facility logged:\n\n08:22:10  DOOR-C  AJAR alarm raised (door held open)\n08:24:04  DOOR-C  AJAR alarm cleared (door closed)\n\nThe facility's propped-door metric is the open-window in seconds. What does this event contribute?",
          format: "A single integer of seconds.",
          example: "e.g. raised at 09:10:00 and cleared at 09:10:52 would be 52",
        },
        answer: {
          type: "input",
          accepted: ["114"],
          explain:
            "From 08:22:10 to 08:24:04 is one minute and fifty-four seconds — 114 seconds of propped door. That window is long enough to pass several people through one badge swipe, which is why ajar alarms above a threshold page security and end up in the facilities report.",
        },
        hints: [
          "The window runs from the alarm's raise stamp to its clear stamp — subtract the earlier from the later.",
          "Borrow across the minutes carefully: one whole minute plus the seconds between :10 and :04 past the next minute.",
          "Convert the interval into seconds only — minutes times sixty plus the leftover seconds.",
        ],
        guidewalk: [
          "Take the raise timestamp and the clear timestamp.",
          "Subtract the earlier from the later, handling the minute borrow.",
          "Express the interval in seconds.",
          "Submit the open-window value.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "SOC-103-L3",
        idx: 3,
        title: "MFA Fatigue, Helpdesk Pretexts and Deepfake Voice",
        brief: "Read the push log like a beacon and hold the reset line.",
        theory: [
          {
            type: "p",
            text: "**MFA fatigue** (push bombing) is an arithmetic attack on patience: an attacker holding a valid password spams approval pushes until the user taps approve just to stop the buzzing. ATT&CK tracks it as Multi-Factor Authentication Request Generation (T1621). Number matching defeats the accidental tap; rate limiting defeats the spam; FIDO2 passkeys remove the push target from the board entirely.",
          },
          {
            type: "p",
            text: "**Helpdesk pretexts** target the verification step rather than the password: the MFA-reset story — new phone, wiped authenticator, urgent deadline — works because knowledge-based verification leaks through OSINT, and the helpdesk's whole job is to be helpful. The control that holds is a callback to the employee's manager or a video verification with a challenge phrase, enforced as policy so kindness cannot route around it.",
          },
          {
            type: "table",
            head: ["Attack on the human factor", "The weakness it uses", "The control that holds"],
            rows: [
              ["Push bombing", "Interruption fatigue", "number matching, push throttling"],
              ["MFA-reset pretext", "Helpfulness plus trust in distress", "verified callback, manager approval"],
              ["Deepfake executive call", "Audio alone reads as identity", "out-of-band callback, code words"],
              ["One-time-code relay ('read me the code')", "Cooperation under pressure", "never-share policy, no exceptions"],
            ],
          },
          {
            type: "p",
            text: "**Deepfake voice** changes the economics: cloning a voice from public samples makes the 'CFO calls the payments desk' scenario scale without a human impersonator. The countermeasure is not better ears — it is moving verification off the compromised channel: a callback to the known number, a challenge phrase agreed in advance, and a rule that audio alone is never identity proof. Publicly reported fraud cases of exactly this shape made the control discussion mainstream.",
          },
          {
            type: "p",
            text: "The push log is where detection lives: a burst of approval requests at a fixed cadence is the same beacon signature you already know from command-and-control logs — same tuple shape, same machine regularity. Count the interval, alert on the burst profile, and the fatigue attack announces itself before the accidental approval.",
          },
          {
            type: "list",
            items: [
              "Alert on more than three pushes inside ten minutes to one account",
              "Flag MFA resets requested outside HR joiner and leaver windows",
              "Train the desk on callers who insist on speed and refuse callbacks",
              "Treat voice alone as a claim, never an identity — regardless of how senior it sounds",
            ],
          },
        ],
        task: {
          prompt:
            "An authorized exercise ran a push-fatigue simulation against a synthetic account. The identity provider logged approval requests:\n\n14:02:11  MFA push #1  denied\n14:02:48  MFA push #2  denied\n14:03:25  MFA push #3  denied\n14:04:02  MFA push #4  approved (accidental)\n\nWhat is the cadence — the interval in seconds between consecutive pushes?",
          format: "A single integer of seconds.",
          example: "e.g. pushes at 10:00:00, 10:00:30 and 10:01:00 would be 30",
        },
        answer: {
          type: "input",
          accepted: ["37"],
          explain:
            "Every neighboring pair of timestamps differs by 37 seconds — 11 to 48, 48 to 25 with the minute rollover, 25 to 02 with the next rollover. A fixed machine cadence, not a human retry pattern: exactly the burst shape number-matching and push-throttling alerts exist to break.",
        },
        hints: [
          "Take the four timestamps in order and difference the neighboring pairs.",
          "Mind the minute rollovers — the seconds field wraps past sixty on two of the steps.",
          "All four differences agree on one cadence value; that consistency is the machine signature.",
        ],
        guidewalk: [
          "List the four push timestamps in order.",
          "Compute the difference between each neighboring pair, borrowing across minute boundaries.",
          "Confirm all the differences agree, and state that cadence in seconds.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "SOC-103-L4",
        idx: 4,
        title: "Capstone: The OPSEC-Correct Move",
        brief: "Choose the response that both verifies and preserves evidence.",
        theory: [
          {
            type: "p",
            text: "The capstone flips the table: you are the target. When a suspicious urgent call reaches you — the on-call analyst, the helpdesk agent — the correct response has three properties at once: it does not comply, it does not destroy evidence, and it preserves the verification path. Any action missing one of those three is a failure mode with a name.",
          },
          {
            type: "p",
            text: "The failure modes, precisely: **compliance** hands over the asset — and 'compliance with paperwork' is still compliance, just documented. **Hostile termination** — hanging up and blacklisting — feels safe and loses the most: the recording, the caller's details, the campaign's visibility, all gone, and the attacker simply retries on a colleague tomorrow. The correct move stays calm and courteous, captures the caller's details, and routes verification through the known channel while the action itself waits.",
          },
          {
            type: "table",
            head: ["Response", "Verdict", "Why"],
            rows: [
              ["Process the request immediately", "Attack succeeds", "the pretext did its job"],
              ["Process and log as exception", "Still compliance", "the paperwork documents the loss, not prevents it"],
              ["Hold, verify out-of-band, capture details", "Correct", "no compliance, evidence intact, verification stands"],
              ["Terminate and blacklist the number", "Feels safe, fails", "destroys the trace and hides the campaign"],
            ],
          },
          {
            type: "list",
            items: [
              "Capture during the call: claimed identity and role, ticket numbers, callback number offered, exact wording of the ask",
              "Note the timestamps — the timeline is what correlates with the campaign's other calls",
              "Verify through the manager or a video callback with a challenge phrase, per policy",
              "Report through the security process so the campaign is visible, not just survived",
            ],
          },
          {
            type: "p",
            text: "**Escalation beats speed, always.** A genuine executive with a real emergency respects a two-minute verification; a pretext cannot afford it. That asymmetry is the filter — the verification delay does not block the legitimate, it prices out the fraudulent. Your calm is also intelligence: every extra minute the caller stays on the line is a minute of detail your report can use.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Never argue, never accuse",
            text: "A professional tone keeps the line open and the caller talking — an accusation ends the session and teaches the attacker your detection rate. Being a boring, slow, polite dead end is the most defensive thing a human can be.",
          },
        ],
        task: {
          prompt:
            "Scenario (authorized training simulation — you are the on-call helpdesk analyst at a synthetic firm):\n\nA caller presents as a senior VP: a valid-sounding ticket number, a plausible story about a broken phone, and escalating urgency — the board call starts in five minutes, and the MFA reset 'has to happen now'. Your policy is explicit: identity-sensitive resets require verification via the employee's manager or a video callback with a challenge phrase. The caller pushes: 'the meeting starts in five minutes — are you really going to be the one who blocked the audit?'\n\nChoose the OPSEC-correct action:\n\nAction 1 — Process the reset immediately; the ticket format looked right.\nAction 2 — Process the reset but record it as a documented exception for follow-up.\nAction 3 — Hold the reset, verify out-of-band via the manager or a video callback with the challenge phrase, while capturing the caller's claimed details and timestamps.\nAction 4 — Terminate the call and blacklist the number so it cannot reach the desk again.\n\nWhich action is correct? Reply with its code: the letters opt plus that action's number, written together.",
          format: "The action code — opt plus the number, no space (like opt2).",
          example: "e.g. you would reply opt1 if the first action were the correct one",
        },
        answer: {
          type: "input",
          accepted: ["opt3"],
          explain:
            "The third action holds all three properties: no compliance (the first two actions both hand over the reset — the second merely documents the loss), no evidence destruction (termination-and-blacklist kills the trace and hides the campaign from defenders), and the verification path intact. A genuine VP survives a two-minute check; a pretext collapses — which is exactly what the policy exists to exploit.",
        },
        hints: [
          "Test each action against the three properties: no compliance, no evidence destruction, verification preserved.",
          "Note that an 'exception with paperwork' is still compliance — logging a loss does not prevent it.",
          "The action that holds, verifies through the known channel, and records the caller's details is the only one carrying all three properties.",
        ],
        guidewalk: [
          "Write the three properties out and score every action against them.",
          "Eliminate the actions that comply — including the one that complies with paperwork attached.",
          "Eliminate the action that destroys the evidence trail.",
          "Pick the remaining action — hold, verify out-of-band, record — and submit its code.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "SOC-103 Certification Check",
      questions: [
        {
          q: "MFA fatigue (push bombing) succeeds because:",
          options: [
            "Push notifications cannot be rate-limited",
            "Users eventually approve just to stop the interruption spam",
            "Passwords expire in the middle of sessions",
            "SMS delivery is encrypted end to end",
          ],
        },
        {
          q: "The strongest control against a helpdesk MFA-reset pretext is:",
          options: [
            "Caller-ID verification",
            "Out-of-band verification via the manager or a video challenge phrase",
            "Longer knowledge-based security questions",
            "Blocking international calls",
          ],
        },
        {
          q: "Which physical control most directly defeats tailgating?",
          options: [
            "Mantrap or dual-factor door (badge plus PIN) with an escort policy",
            "Higher perimeter fencing",
            "CCTV camera coverage",
            "Warning signage at entrances",
          ],
        },
        {
          q: "A credible defense against deepfake executive voice calls is:",
          options: [
            "Trusting caller-ID presentation",
            "An out-of-band callback on a known number plus a challenge phrase",
            "Asking the caller to speak louder",
            "Recording the call and filing it",
          ],
        },
        {
          q: "When you are the target of a suspicious urgent call, the OPSEC-correct move is to:",
          options: [
            "Comply to avoid causing an outage",
            "Verify via the known channel and capture details while preserving the session",
            "Hang up and blacklist the number immediately",
            "Escalate publicly on social media",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Enough interruptions turn approval into an accident or a mercy — hence number matching and throttling." },
        { idx: 1, why: "Knowledge-based answers leak via OSINT; a callback on a known channel cannot be answered by the attacker." },
        { idx: 0, why: "A second authentication factor at the door plus one-person-per-entry breaks the courtesy exploit." },
        { idx: 1, why: "Audio is no longer identity proof; verification must leave the compromised channel." },
        { idx: 1, why: "It refuses compliance, preserves the evidence trail, and keeps the verification path standing." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
