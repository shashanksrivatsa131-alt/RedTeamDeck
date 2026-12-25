import type { CourseSeed } from "./types";

/**
 * ADV_SEC_COURSES — advanced capstone tier for the RedTeamDeck Academy.
 *
 * Conventions (mirrors academy-purple.ts at a higher difficulty bar):
 * - Every lesson task is ANALYTICAL: a concrete artifact (log excerpt, CLI
 *   output, config dump, register, worksheet) ships inside the lesson THEORY,
 *   and the task requires the student to compute or derive a value by applying
 *   the taught rubric to that artifact.
 * - The literal answer never appears in the task prompt, the example, the
 *   hints, the guidewalk, or the course assessment options. Examples show a
 *   DIFFERENT correct-shaped answer for a different data set.
 * - All targets are synthetic: Helios Freight, Nordwind Logistics, Meridian
 *   Assist, Aldergate Bank. Domains live under *.example / *.test, lab ranges
 *   under 10.40.40.0/24, external doc-reserved space under 203.0.113.0/24,
 *   phone numbers inside the fictional 555-01xx range, cloud accounts are
 *   synthetic twelve-digit identifiers. Tools, flags, event IDs, ATT&CK IDs
 *   and registry paths are real.
 */
export const ADV_SEC_COURSES: CourseSeed[] = [
  {
    slug: "SOC-104",
    code: "SOC-104",
    title: "Advanced Social Engineering Operations",
    level: "hard",
    summary:
      "The capstone of the social-engineering path: pretexts engineered as verifiable systems, phishing infrastructure scored with a deliverability model, voice tradecraft against outsourced help desks, and MFA defeat — finished by a full campaign design against a synthetic logistics firm.",
    hours: 6,
    lessons: [
      {
        id: "SOC-104-L1",
        idx: 1,
        title: "Pretext Architecture: Identity, Cover and Pressure",
        brief: "Engineer pretexts as verifiable systems: an identity layer, a cover layer, and pressure levers that survive the target's checks.",
        theory: [
          {
            type: "p",
            text: "SOC-101 through SOC-103 taught you to deliver a pretext. This course teaches you to engineer one as a system that survives verification. Every serious pretext decomposes into three layers. The identity layer is who you claim to be: name, role, employee ID, manager. The cover layer is why the claim is plausible: the artifacts and records the target can reach in the moment. The pressure layer is why they act now rather than escalate. Operators who treat these as one improvised speech get broken by the first help-desk challenge; operators who engineer them separately can repair a broken layer without abandoning the engagement.",
          },
          {
            type: "table",
            head: ["Pressure lever", "Operative use", "Failure mode"],
            rows: [
              ["authority", "claim a role that outranks the verifier or invokes a named executive", "overreach — claims the org chart contradicts"],
              ["urgency", "bind the request to a deadline the target already fears", "fabricated deadlines that operations cannot corroborate"],
              ["scarcity", "frame the action as the only remaining option", "collapses when a second obvious option exists"],
              ["social proof", "claim others have already done the same thing", "checkable claims about colleagues that never happened"],
              ["reciprocity", "offer help first, then ask for the favor", "reads as manipulation when the offer is hollow"],
              ["likability", "mirror dialect, tools and pain of the target's world", "overdone mirroring reads as a cold call"],
            ],
          },
          {
            type: "p",
            text: "The verification rule that prices every claim: a claim is a liability only when the target can falsify it inside the verification window. In a lab help desk that window is about a minute — the time a Tier 1 agent needs to paste a value into a console. A claim with no check surface at all (my smartcard is at the repair desk) cannot break; it simply is. Cover depth follows the same logic. A shallow cover is a role label; a deep cover is a legend with artifacts — directory entries, open change tickets, DID ranges that match the caller ID, a manager who really exists. You never claim depth you cannot back with an artifact the target can reach.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Design against the weakest check",
            text: "A pretext is exactly as strong as its most falsifiable claim inside the window. Audit the claim sheet the way the desk will: cheapest checks first, directory and ticket systems, then badge and HR feeds. Kill or back every claim that fails that audit before the phone rings.",
          },
          {
            type: "code",
            lang: "text",
            caption: "pretext claim sheet vs. enterprise ground truth — Helios Freight lab",
            code: `CLAIM SHEET — vishing draft, target: Helios Freight IT service desk
Operator legend: "Dana Kessler", IT Operations, Boulder campus
A. "This is Dana Kessler, IT Operations out at the Boulder campus."
B. "My employee ID is E-2214 if you want to look me up."
C. "I'm chasing the CHG-9041 outage before the warehouse shift starts."
D. "Badge 55427 if your system needs it."
E. "I was hired last month — that's why my photo hasn't synced yet."
F. "My smartcard is sitting at the repair desk, that's the whole problem."
G. "My manager Priya N. is aware, she can vouch."
H. "I'm on the Boulder line, 720-555-0147 — caller ID should show it."

DIRECTORY (employee ID -> owner)            CHANGE DATABASE
E-2214   R. Osei, IT Ops, Boulder           CHG-9041   open P2, warehouse portal
E-2219   L. Frost, IT Ops, Boulder
team "IT Operations — Boulder" exists       BADGE REGISTRY
manager of that team: Priya N.             55427   issued: M. Ruiz, Facilities
                                           55439   issued: T. Bose, Finance

HR FEED (last 60 days)                     LINE REGISTRY
no new hires: IT Ops, Boulder              720-555-01xx -> Boulder campus DID range`,
          },
          {
            type: "list",
            items: [
              "caller ID presented inside the target's real DID range, not a mobile number",
              "a From domain that aligns with a lookalike the target's mail flow accepts",
              "an open ticket or change record the target can find to anchor urgency",
              "directory presence for the claimed team, role and manager",
              "a callback behavior that routes back to the operator, not to a dead line",
            ],
          },
          {
            type: "p",
            text: "Pressure is stacked, never dumped. Two levers maximum per touch — authority plus urgency is the classic help-desk combination, because desks are measured on resolution time. A third lever tips the interaction into the desperation smell: hesitation, over-explaining, inconsistency with the calm an insider would show. Calibration is role-specific. Help desks respond to ticket anchors and outage language; finance responds to named authority and deadlines; physical security responds to escort expectations. Pre-write the pressure script per persona class, then rehearse the broken-layer repair: when one claim fails, drop it without defending it and continue on the surviving layers.",
          },
        ],
        task: {
          prompt:
            "Audit the claim sheet artifact in this lesson's theory against the enterprise ground truth printed beneath it. Apply the taught verification rule: a claim breaks only when a check exists for it and the check returns a contradiction; a claim with no check surface cannot break. Count the claims that break, and reply with that count as a single integer.",
          format: "a single integer.",
          example: "for a different claim sheet you might reply 5",
        },
        answer: {
          type: "input",
          accepted: ["3"],
          explain:
            "The employee-ID claim breaks because the directory shows that ID belongs to R. Osei while the sheet claims a different name. The badge claim breaks because the registry shows that badge issued to M. Ruiz in Facilities. The hired-last-month claim breaks because the HR feed shows no hires in the window. The smartcard claim has no check surface and cannot break, and the change record, the manager, the DID range and the team itself are all corroborated by the dumps.",
        },
        hints: [
          "For every claim on the sheet, ask first whether a check surface even exists — a claim with no check cannot break, no matter how soft it looks.",
          "Cross-check each quoted value against the matching dump: the badge registry and the HR feed are separate systems from the staff directory.",
          "The breaking claims are the employee-ID ownership line, the badge line, and the hiring-history line; the smartcard claim has no check to fail.",
        ],
        guidewalk: [
          "Split the sheet into its claims and pair each with the dump that could check it.",
          "Mark the claims the dumps corroborate: the open change record, the manager, the DID range and the team itself.",
          "Mark the claim with no check surface — it holds by default.",
          "Count only the contradicted claims and reply with that integer.",
        ],
        xp: 125,
        minutes: 30,
      },
      {
        id: "SOC-104-L2",
        idx: 2,
        title: "Phishing Infrastructure at Scale",
        brief: "Engineer sending infrastructure, alignment and reputation as a measured system, and score deliverability with the EVP model.",
        theory: [
          {
            type: "p",
            text: "A single test phish teaches you nothing about scale. At campaign scale, deliverability is an engineering discipline: dedicated sending infrastructure, cryptographic alignment of the From domain, and a sender reputation you earn over weeks and lose in hours. This course models the receiving filter's view with EVP — email validity points, a composite score from zero to one hundred describing how legitimate a sender looks at the moment of delivery. You will compute it from a component table the way you would tune a real stack, because the difference between a campaign that lands and one that dies in quarantine is a handful of points.",
          },
          {
            type: "table",
            head: ["Component", "Points", "Applies when"],
            rows: [
              ["base — dedicated sending IP", "+50", "the IP is dedicated with a 90-day clean history and no trap hits"],
              ["full alignment", "+15", "SPF pass, DKIM pass, and a From domain that is DMARC-aligned"],
              ["display-name match", "+10", "the display name matches a real internal team exactly"],
              ["warmed subdomain", "+8", "the sending subdomain has at least four weeks of ramp volume"],
              ["young domain", "-10", "the sending domain was registered less than 90 days ago"],
              ["homoglyph or IDN twin", "-12", "the domain is a character-substitution twin of the target brand"],
              ["public blocklist", "-15", "the domain or IP sits on a public reputation blocklist"],
              ["bulk volume", "-20", "the domain sends more than 100 messages per day"],
              ["reply-to mismatch", "-8", "the reply-to sits on a different domain than the From"],
            ],
          },
          {
            type: "p",
            text: "The distinction that decides most worksheets: homoglyph twins versus dropped-separator twins. Filters model visual distance between characters — a Cyrillic o inside an otherwise Latin word, or the classic rn masquerading as m. A missing hyphen is not a character substitution; the receiving filter scores it as an ordinary unlisted domain. It deceives a hurrying human in the From column, not the filtering engine. Operators who pay the visual-distance penalty on a hyphen drop have misread the model; operators who assume a hyphen drop deceives the engine have misread it in the other direction.",
          },
          {
            type: "code",
            lang: "text",
            caption: "EVP worksheet — campaign send stack, Helios Freight lab",
            code: `sending IP         dedicated, 90-day clean history, zero trap hits
From domain        heliosfreight.example — dropped-hyphen twin of helios-freight.example
alignment          SPF pass, DKIM pass, DMARC-aligned From on the twin
display name       "IT Service Desk" — matches the internal team exactly
sending subdomain  send.heliosfreight.example — warmed five weeks
domain age         registered 45 days ago
volume             38 sends per day on the twin domain
blocklists         none — the domain has never been listed
reply-to           on the same twin domain as the From (aligned)`,
          },
          {
            type: "p",
            text: "Sender reputation engineering is earned in weeks. Warm a dedicated IP on a ramp schedule before it carries campaign volume; keep per-domain ceilings low; separate campaign classes onto separate domains so a trap hit on one class does not burn the others. Monitor the two feedback systems that matter: the sender data platform for consumer mail and the postmaster tooling for enterprise mail — both publish the trap-hit and complaint signals that reset your base. One spam-trap hit on a warmed IP can wipe the 90-day history the base score depends on, which is why the worksheet is re-scored daily during a live engagement.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Reputation is earned in weeks and lost in hours",
            text: "The base component assumes a clean 90-day history on the IP. A single trap hit during the campaign resets that history and the re-scored EVP drops below the gate mid-flight. Bake a daily re-score into the runbook, not a one-time calculation.",
          },
          {
            type: "list",
            items: [
              "one sending domain per campaign class, never one domain for everything",
              "per-domain volume ceilings set well below the bulk trigger",
              "alignment verified on every hop, including redirectors",
              "sender-platform and postmaster dashboards checked daily during ramp",
              "lookalike domains rotated immediately on any trap hit",
            ],
          },
          {
            type: "p",
            text: "At scale you manage a matrix: domains across the top, persona classes down the side. Each cell carries its own EVP, its own warmup state and its own ceiling. The campaign-level number the client sees is the distribution across cells, not a single average — because the gate that matters is the weakest cell that must land, not the strongest. Reporting the average is how engagements get written up as successes that never reached an inbox.",
          },
        ],
        task: {
          prompt:
            "Score the campaign's sending stack from the worksheet artifact in this lesson's theory using the EVP component table. Apply only the components whose trigger condition the worksheet actually satisfies, sum the adjustments onto the base, and reply with the final score as a whole number.",
          format: "a whole number between zero and one hundred.",
          example: "for a different stack you might reply 64",
        },
        answer: {
          type: "input",
          accepted: ["73"],
          explain:
            "The base applies at 50. Full alignment adds 15, the display-name match adds 10, and the warmed subdomain adds 8. The young-domain penalty of 10 applies because registration was 45 days ago. The twin is a dropped hyphen rather than a character substitution, so the visual-distance penalty does not apply, and volume, blocklists and the reply-to row all fail their triggers. The final score is 73.",
        },
        hints: [
          "Start from the base score and add or subtract only the rows whose trigger condition the worksheet actually satisfies — treat every applies-when as a gate.",
          "The lookalike here is a dropped hyphen, not a substituted character — check which of the two domain penalties that trigger condition names.",
          "Exactly five components score: the base, alignment, display name, warmed subdomain, and the young-domain penalty. Nothing else fires.",
        ],
        guidewalk: [
          "Walk the worksheet fact by fact and find the matching rubric row for each.",
          "Gate every row on its applies-when condition before crediting its points.",
          "Note that the hyphen-drop twin fails the homoglyph row's trigger and that volume sits under the bulk threshold.",
          "Sum the surviving components onto the base and reply with the total.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "SOC-104-L3",
        idx: 3,
        title: "Voice: Help-Desk Tradecraft and MFA Defeat",
        brief: "Run vishing against outsourced help desks, then defeat push-based MFA with fatigue, relay and SIM tradecraft mapped to real ATT&CK behaviors.",
        theory: [
          {
            type: "p",
            text: "Voice is the highest-leverage social engineering action available, because a help desk is an authorization engine staffed by people measured on resolution time. The pattern that reshaped the field: a hospitality-resort operator vished an outsourced help desk into resetting an employee, then enrolled the operator's own device as that employee's MFA factor, and the estate fell to ransomware inside two days. The lesson was not that desks are careless; it was that the desk's verification script is a public, learnable state machine, and whoever satisfies its cheapest path owns the identity.",
          },
          {
            type: "table",
            head: ["MFA defeat path", "Mechanism", "Defeated when"],
            rows: [
              ["push fatigue", "repeated approval prompts until the target taps approve to stop the buzzing", "number matching is off and no prompt rate limit exists"],
              ["relay proxy", "an adversary-in-the-middle reverse proxy fronts the login form and harvests the session token after approval", "the IdP login is a phishable form and hardware-bound factors are absent"],
              ["SIM swap", "a carrier port-out moves the number to an operator-controlled SIM before the OTP is sent", "the target population authenticates with SMS one-time codes"],
            ],
          },
          {
            type: "p",
            text: "Help-desk challenge trees are read before the call. The desk publishes, in effect, a verification set: caller ID inside a DID range, employee ID plus name in the directory, a personal fact from the HR profile, a callback. The operator wins by satisfying the minimum the desk requires — often any two of three — and loses by volunteering depth the desk never asked for, because every extra claim is another falsifiable surface. Escalation language trades on urgency and authority: the warehouse is down, the shift starts in an hour, the manager has already approved it verbally.",
          },
          {
            type: "code",
            lang: "text",
            caption: "voice transcript excerpt and behavior triage — Helios Freight lab",
            code: `[02:29] op: "This is Priya's assistant — the portal is down, I need the reset
       before the shift starts. Manager already approved it verbally."
[02:33] desk: "Confirm your employee ID and one detail from your profile, please."
[02:37] op: "ID is on the sheet I read you, profile answer is the pet name."
[02:41] desk: "Reset done — the new password is on its way to your enrolled device."

BEHAVIOR TRIAGE (lab log, same window)
(i)   nine MFA push requests in eleven minutes, ending in one approval
(ii)  service-desk password reset ticket opened for the target
(iii) caller claimed to be the CFO's assistant on the record`,
          },
          {
            type: "p",
            text: "Map observed behaviors to ATT&CK the way you map process events. The voice pretext itself is spear-phishing voice, technique T1566.004. Impersonation of a specific person for credibility is T1656. And the volume generation of unsolicited authentication requests — the fatigue pattern — is its own technique: multi-factor authentication request generation, published as T1621. Reading a transcript and naming the technique is the debrief skill; it is how the blue side writes detections for the behavior class rather than the one-off call.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Fatigue is harassment-grade pressure",
            text: "Rules of engagement must cap prompt counts and define abort criteria before the phase starts. An unbounded prompt loop against a real person is the line where an authorized engagement becomes harassment, and no finding is worth crossing it.",
          },
          {
            type: "list",
            items: [
              "number matching on for every push, turning approval into a knowledge act",
              "prompt rate limits with lockouts and a visible attempt counter for the user",
              "conditional access that requires a compliant or known device before any prompt",
              "geo-anomaly and impossible-travel gates that stall the relay proxy",
              "port freezes with carriers for executive populations, killing SIM swaps",
            ],
          },
        ],
        task: {
          prompt:
            "Read the behavior triage at the end of the transcript artifact in this lesson's theory. Three behaviors are logged. Identify the one that is multi-factor authentication request generation — unsolicited approval prompts pushed in volume until the target taps approve. Reply with that behavior's ATT&CK technique ID exactly as ATT&CK prints it: a T followed by four digits.",
          format: "the technique ID: T plus four digits.",
          example: "for a spearphishing-voice behavior you would reply T1566.004",
        },
        answer: {
          type: "input",
          accepted: ["T1621"],
          explain:
            "Volume-pushed approval prompts ending in one approval are the fatigue pattern, which ATT&CK records as T1621, multi-factor authentication request generation. The reset ticket is account manipulation territory and the assistant claim is T1656 impersonation; neither generates authentication requests, so neither is the behavior class asked for.",
        },
        hints: [
          "Classify each logged behavior first: which of the three is an authentication-side action rather than a communication action?",
          "Unsolicited prompts in volume ending in a single approval is the fatigue signature; find the technique named for it in the mapping paragraph.",
          "The ID you want was published for request generation against multi-factor authentication; its four digits are not the voice-phishing or impersonation ones.",
        ],
        guidewalk: [
          "Sort the three behaviors: a pretext claim, a reset ticket, a burst of prompts.",
          "Keep only the behavior that acts on the authentication plane.",
          "Look up its technique in the mapping paragraph of the theory.",
          "Reply with that technique ID in T-plus-four-digits form.",
        ],
        xp: 140,
        minutes: 35,
      },
      {
        id: "SOC-104-L4",
        idx: 4,
        title: "Capstone: The Nordwind Campaign",
        brief: "Design a full engagement against a synthetic logistics firm and pass every phase gate to derive the campaign route key.",
        theory: [
          {
            type: "p",
            text: "The capstone integrates the whole path: identity engineering, measured infrastructure, voice tradecraft and MFA defeat, composed against one target. Nordwind Logistics is a synthetic mid-size freight operator with 4,200 staff, a single identity provider, an outsourced help desk and a warehouse-operations culture that prizes speed. The deliverable of this lesson is the campaign route: one lure vector, one credential-reset path, one MFA defeat — each selected by passing a gate, each defensible in the debrief.",
          },
          {
            type: "code",
            lang: "text",
            caption: "engagement dossier — Nordwind Logistics (synthetic lab)",
            code: `staff 4200 · corporate domain nordwind-logistics.example
identity: single IdP, push MFA with number matching DISABLED
          no prompt rate limit on push authentication
          SMS one-time-code fallback exists ONLY for field staff
          office population (the target set) has NO SMS factor enrolled
login: web SSO form — a phishable credential form, no hardware-bound factor
self-service password reset requires an ALREADY ENROLLED MFA device;
no target has one pre-enrolled
help desk: outsourced to Meridian Assist — verification is ANY TWO OF:
  (1) caller ID inside the corporate DID range 720-555-0100..0199
  (2) employee ID + name matching the directory
  (3) one personal fact from the HR profile
smishing reach: corporate mobiles cover 12% of staff (field crews only)
measured campaign EVP (tooling): 84`,
          },
          {
            type: "code",
            lang: "text",
            caption: "operator-held material — breach dump excerpt (lab)",
            code: `directory snapshot — real employee IDs, names and managers (last exfil)
HR profile facts — first-pet and maiden answers for the office population
DID presentation — spoofed caller ID set inside 720-555-0100..0199`,
          },
          {
            type: "table",
            head: ["Phase", "Option", "Gate condition"],
            rows: [
              ["lure vector", "phishing", "measured EVP at or above 70"],
              ["lure vector", "smishing", "corporate mobile coverage at or above 50% of the target set"],
              ["reset path", "selfservice", "targets already have an enrolled MFA device"],
              ["reset path", "helpdesk", "at least two of the desk's three verifiers can be satisfied by the operator"],
              ["mfa defeat", "fatigue", "number matching off and no prompt rate limit"],
              ["mfa defeat", "relay", "the IdP login is a phishable form — but when several defeats are viable, choose the one with the fewest moving parts"],
              ["mfa defeat", "simswap", "targets authenticate with SMS one-time codes"],
            ],
          },
          {
            type: "p",
            text: "Run the gates in order and record the route before execution. The lure gate compares the measured EVP and the mobile coverage against their thresholds. The reset-path gate asks which authorization engine you can actually drive: self-service is circular here because it demands the very MFA enrollment you are trying to defeat, while the desk's any-two-of-three rule is satisfiable from the dump you hold. The defeat gate eliminates SIM swapping outright for an office population with no SMS factor, and the tie-breaker settles between the two survivors on operational risk: a standing reverse proxy is infrastructure, maintenance and a TLS story; a prompt loop is none of those.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Pre-registered gates, not post-hoc stories",
            text: "The route key goes into the rules of engagement before phase one executes, with abort criteria per phase. If a gate fails mid-campaign, the route is re-derived and the change is logged — the debrief cites the gate table, never an anecdote.",
          },
          {
            type: "list",
            items: [
              "measurement first: EVP re-scored daily, gates re-checked before each phase",
              "abort criteria per phase with the operator's name on the log",
              "the debrief maps every phase to its ATT&CK behavior class",
              "awareness metrics captured with the client's own training data",
            ],
          },
        ],
        task: {
          prompt:
            "Work the three phase gates against the dossier, the operator-held material and the gate table in this lesson's theory. For each phase keep only the option whose gate condition the artifacts satisfy, applying the taught tie-breaker when several options survive. Reply with the campaign route key in the flag format: flag{<lure vector>_<reset path>_<mfa defeat>}, all lowercase, underscore-separated inside the braces.",
          format: "flag{vector_path_defeat} — three lowercase words joined by underscores inside flag braces.",
          example: "for a different dossier you might reply flag{smishing_selfservice_relay}",
        },
        answer: {
          type: "flag",
          accepted: ["flag{phishing_helpdesk_fatigue}"],
          explain:
            "The measured EVP of 84 clears the 70 gate while mobile coverage of 12% fails the smishing gate, so the lure is phishing. Self-service is circular without a pre-enrolled device, and the desk's any-two-of-three rule is satisfied from the dump, so the reset path is helpdesk. With number matching off and no rate limit, fatigue is viable; relay is viable too but loses the tie-breaker because it carries the most moving parts; and the SIM swap fails because the office population has no SMS factor. The route key is flag{phishing_helpdesk_fatigue}.",
        },
        hints: [
          "Compare the measured EVP and the mobile coverage against their thresholds before touching the later phases.",
          "Ask which authorization engine the operator can actually drive: the circular one that requires enrollment, or the desk with its any-two-of-three rule.",
          "For the defeat phase, eliminate the SMS-dependent path first, then let the moving-parts tie-breaker decide between the two survivors.",
        ],
        guidewalk: [
          "Gate the lure options on EVP and mobile coverage; one survives.",
          "Gate the reset options on enrollment and verifier satisfaction; the circular path dies.",
          "Gate the defeat options on the MFA posture, then apply the tie-breaker to the survivors.",
          "Assemble the three surviving labels into the route key in the taught order.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "SOC-104 Certification Check",
      questions: [
        {
          q: "Under the verification rule taught in this course, which pretext claim is the biggest liability?",
          options: [
            "A claim the desk can falsify in under a minute",
            "A claim the operator cannot remember under pressure",
            "A claim about a system the desk has never heard of",
            "A claim delivered too quickly to parse",
          ],
        },
        {
          q: "Why does a dropped-hyphen twin domain avoid the visual-distance penalty in the EVP model?",
          options: [
            "Hyphen-less domains are pre-trusted by receiving filters",
            "Filters score character substitution, and a missing separator is not a substitution",
            "The penalty applies only to numeric domains",
            "Separators are stripped from domains before scoring",
          ],
        },
        {
          q: "Which pair of controls most directly kills push fatigue?",
          options: [
            "Longer passwords and slower prompt delivery",
            "Voicemail transcription and call screening",
            "Number matching plus prompt rate limits",
            "Encrypting the corporate address book",
          ],
        },
        {
          q: "In the hospitality-resort help-desk compromise discussed in this course, the entry action was...",
          options: [
            "A supply-chain trojan in slot firmware",
            "A zero-day in the door controllers",
            "A lost physical key card",
            "A vished help-desk reset followed by MFA re-enrollment",
          ],
        },
        {
          q: "A fatigue engagement under this course's ethics doctrine must...",
          options: [
            "Run until the target approves",
            "Cap prompt counts and pre-register abort criteria",
            "Target executives before staff",
            "Use only voice channels",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "The rule prices claims by falsifiability inside the verification window; anything checkable in under a minute can detonate the whole pretext." },
        { idx: 1, why: "The penalty is defined on character substitution; a missing hyphen is scored as an ordinary unlisted domain that deceives humans, not the engine." },
        { idx: 2, why: "Number matching converts approval into a knowledge act and rate limits cap the volume; together they remove the fatigue preconditions." },
        { idx: 3, why: "The reset plus re-enrolled MFA device is the documented chain; the desk's verification state machine was satisfied, not the software." },
        { idx: 1, why: "Unbounded prompt loops are harassment; the rules of engagement cap counts and register abort criteria before the phase starts." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "CLD-406",
    code: "CLD-406",
    title: "Advanced Cloud & Container Attack Paths",
    level: "insane",
    summary:
      "The cloud capstone: identity-plane reasoning over role-assumption graphs, documented IAM escalation primitives, CI/CD and OIDC poisoning, Terraform state secrets, and container escape tradecraft — chained into a cross-account takeover narrative told in real CLI artifacts.",
    hours: 8,
    lessons: [
      {
        id: "CLD-406-L1",
        idx: 1,
        title: "The Identity Plane: Role Graphs and Escalation Trees",
        brief: "Reason over IAM as a graph of principals and trusts, and walk the documented escalation decision tree against a live permissions dump.",
        theory: [
          {
            type: "p",
            text: "You already enumerate IAM misconfigurations with scanners. The advanced move is graph reasoning: principals are nodes, assume-role trusts are directed edges, and attached policies are labels on the nodes. Privilege escalation is then a search problem — find a path from your node to the admin node where every hop's label satisfies a documented primitive's precondition. Scanners report findings; operators reason about the minimum satisfiable primitive, which is why the same scanner output means different things in the hands of someone who can walk the tree.",
          },
          {
            type: "table",
            head: ["Escalation primitive", "Minimum permissions", "Why it works"],
            rows: [
              ["policy version rewrite", "iam:CreatePolicyVersion on a policy attached to your principal, new version set as default in the same call", "one action rewrites a policy you already wear into wildcard"],
              ["role pass", "iam:PassRole plus a carrier: ec2:RunInstances, lambda:CreateFunction or iam:CreateRole", "creates or runs a resource that wears an admin role you control"],
              ["trust edit", "iam:UpdateAssumeRolePolicy plus sts:AssumeRole granted to yourself", "edits a role trust to name you, then assumes it"],
              ["key mint", "iam:CreateAccessKey on a target user", "persists as another user with their own credentials"],
            ],
          },
          {
            type: "p",
            text: "The same shape exists on the Entra side. Service principals with application role assignments, users whose authentication methods can be reset through the Graph API, and OAuth consent grants that hand an app tenant-wide privileges — each is an edge in an equivalent graph, walked with different verbs. The discipline transfers: read the tenant as a graph of delegations, find the minimum satisfiable primitive, prefer the one the target's monitoring is least likely to alert on. In AWS, the escalation events are loud by design — every technique below is fully visible in CloudTrail.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "permissions dump — deploy-runner role, lab account 294766102381",
            code: `$ aws iam list-attached-role-policies --role-name deploy-runner
{
  "AttachedPolicies": [
    { "PolicyName": "DeployBaseline",
      "PolicyArn": "arn:aws:iam::294766102381:policy/DeployBaseline" }
  ]
}

$ aws iam get-policy-version \\
    --policy-arn arn:aws:iam::294766102381:policy/DeployBaseline \\
    --version-id v3
{
  "PolicyDocument": {
    "Version": "2012-10-17",
    "Statement": [{
      "Sid": "Baseline",
      "Effect": "Allow",
      "Action": [
        "ec2:DescribeInstances",
        "iam:GetRole",
        "iam:ListRoles",
        "iam:PassRole",
        "iam:CreatePolicyVersion",
        "iam:UpdateAssumeRolePolicy",
        "lambda:ListFunctions",
        "s3:GetObject",
        "secretsmanager:GetSecretValue",
        "sts:DecodeAuthorizationMessage"
      ],
      "Resource": "*"
    }]
  }
}`,
          },
          {
            type: "p",
            text: "The decision-tree method, applied every time you hold a dump: for each primitive in the table, tick off its minimum permissions against the action list. A primitive is viable only when every required action is present — not most, every. Then rank the survivors by side effects: the policy version rewrite is a single call that lands in one CloudTrail event and needs no carrier resource; the role pass needs a whole resource lifecycle; the trust edit needs two actions working together. The cheapest surviving primitive is the one you take.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "PassRole alone is a decoy",
            text: "iam:PassRole shows up in the dump and in every scanner finding, but without a carrier action — something that creates or runs a resource able to wear the role — the permission is inert. The tree kills it; scanners do not. Half of the escalations you will be handed are this exact decoy.",
          },
          {
            type: "list",
            items: [
              "never test escalation primitives against production accounts — the events are loud",
              "session tags on every assume-role hop so the trail names your engagement",
              "expect the escalation to appear in CloudTrail within seconds of execution",
              "restore the original policy version in cleanup, then verify restoration",
            ],
          },
        ],
        task: {
          prompt:
            "Apply the taught decision tree to the permissions dump in this lesson's theory. Exactly one documented primitive is fully satisfiable — all of its required actions are present — while every other primitive in the table is missing at least one requirement. Reply with that primitive's IAM action name in the form service:Action.",
          format: "the exact IAM action name: service prefix, colon, PascalCase action.",
          example: "for a dump that allowed the key-mint route you would reply iam:CreateAccessKey",
        },
        answer: {
          type: "input",
          accepted: ["iam:CreatePolicyVersion"],
          explain:
            "The dump contains iam:CreatePolicyVersion on an attached policy, which alone is enough to write a new default version of a policy the principal already wears. PassRole is present but every carrier action is absent, so the role pass dead-ends. UpdateAssumeRolePolicy is present without sts:AssumeRole, so the trust edit dead-ends too. The single fully satisfiable primitive is the policy version rewrite.",
        },
        hints: [
          "For each primitive in the table, tick off its minimum permission set against the dump — a primitive is viable only when every required action is present.",
          "Two primitives look close: one is missing its carrier actions entirely, the other is missing the self-assume action it depends on.",
          "The surviving primitive needs a single action, and it is the one that rewrites a policy attached to the principal you already are.",
        ],
        guidewalk: [
          "Extract the action list from the policy document in the dump.",
          "Evaluate every table primitive's precondition against that list.",
          "Discard primitives with any missing requirement — watch the decoy that has its role-wearing actions absent.",
          "Reply with the surviving primitive's action name in service:Action form.",
        ],
        xp: 140,
        minutes: 35,
      },
      {
        id: "CLD-406-L2",
        idx: 2,
        title: "Poisoning the Pipeline: CI/CD, OIDC and State",
        brief: "Break CI/CD trust chains: workflow injection, wildcard OIDC subjects, over-permissioned tokens, unpinned actions, and plaintext state secrets.",
        theory: [
          {
            type: "p",
            text: "The pipeline is the identity plane's softest edge: it holds cloud credentials, executes untrusted code on every pull request, and is trusted by both the source-control provider and the cloud through OIDC. Poisoning it does not require a vulnerability in either side — only misconfigurations that compose. A workflow that runs attacker-influenced code while secrets are in scope is code execution in the pipeline's identity; a trust policy that believes every repository in the organization is a skeleton key; a state file that stores every secret in plaintext is a password manager with no door.",
          },
          {
            type: "code",
            lang: "yaml",
            caption: "prod-deploy workflow — the artifact under test (lab)",
            code: `name: prod-deploy
on:
  pull_request_target:
    types: [opened, synchronize]
permissions:
  contents: write
  id-token: write
jobs:
  plan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}
      - uses: nordwind/build-utils@main
      - run: terraform plan -input=false
        env:
          TF_CLI_ARGS_init: "-backend-config=env/prod.hcl"
          AWS_REGION: us-west-2`,
          },
          {
            type: "code",
            lang: "json",
            caption: "OIDC trust policy on the role the workflow assumes (lab)",
            code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {
      "Federated": "arn:aws:iam::118002947610:oidc-provider/token.actions.githubusercontent.com"
    },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
      },
      "StringLike": {
        "token.actions.githubusercontent.com:sub": "repo:nordwind/*"
      }
    }
  }]
}`,
          },
          {
            type: "code",
            lang: "text",
            caption: "pipeline context — the rest of the artifact (lab)",
            code: `state backend    s3://nordwind-tfstate — SSE-KMS enabled (aws:kms) on the bucket
runners          GitHub-hosted ubuntu-latest only, no self-hosted pools
branch protection on main: required, two approvals, no direct push
secrets in scope of the job: cloud role credentials and the state credentials`,
          },
          {
            type: "table",
            head: ["Exposure class", "Points", "Applies when"],
            rows: [
              ["workflow injection", "30", "an untrusted-event workflow executes attacker-influenced code with secrets or the OIDC token in scope"],
              ["OIDC wildcard subject", "25", "the role trusts every repository in the org instead of one repo and ref"],
              ["token over-permission", "15", "the workflow token carries write scopes beyond what the job needs"],
              ["unpinned third-party action", "10", "a third-party action is referenced by a mutable ref instead of a commit digest"],
              ["unencrypted state bucket", "20", "the state bucket has no encryption at rest"],
              ["persistent shared runner", "10", "self-hosted runners are shared across repositories without ephemeral profiles"],
            ],
          },
          {
            type: "p",
            text: "Read the OIDC condition like a bouncer reads a list. The aud pins the token issuer's audience to the cloud's security token service — correct and tight. The sub is the subject claim: repository, ref type, environment. A StringLike on repo:org/* means every repository in the organization, including the one an outsider just forked and edited, can mint a token your role believes. Combined with the injection, the chain is complete: open a pull request, the workflow runs your head commit with the role's credentials in scope, and the wildcard subject means you did not even need to be a member.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "State files are secrets in plaintext",
            text: "Terraform stores resource values — database passwords, API keys, tokens — in the state in cleartext, regardless of any sensitive flag in the code. The flag masks CLI output; it does not encrypt state. Anyone who can run a state pull reads every secret the stack ever set. At-rest encryption on the bucket is necessary and irrelevant to a principal with read access.",
          },
          {
            type: "list",
            items: [
              "pin every third-party action to a commit digest, never a branch or tag",
              "least-privilege token per job, read-only where the job only plans",
              "narrow the OIDC subject to one repository, one ref type, one environment",
              "treat the state bucket as a production secrets store: read audit, versioning, alerts",
              "keep plan-only roles separate from apply roles so injection cannot deploy",
            ],
          },
        ],
        task: {
          prompt:
            "Score the pipeline artifact against the exposure rubric in this lesson's theory. Only rubric rows whose trigger condition the artifact satisfies may score; rows whose condition is not met contribute nothing. Reply with the total exposure score as a whole number.",
          format: "a whole number of exposure points.",
          example: "for a hardened pipeline you might reply 25",
        },
        answer: {
          type: "input",
          accepted: ["80"],
          explain:
            "The pull_request_target workflow checks out the untrusted head commit with secrets in scope, which is workflow injection and scores 30. The trust policy's subject is a repo wildcard, scoring 25. The token grants contents write beyond the job's need, scoring 15. The third-party action floats on a mutable ref, scoring 10. The state bucket is KMS-encrypted and the runners are hosted, so the last two rows never fire. The total is 80.",
        },
        hints: [
          "Gate every rubric row on its trigger condition before adding its points — two rows describe conditions this artifact explicitly does not meet.",
          "The workflow runs untrusted code with secrets in scope; the trust policy believes every repository in the org; the token and the third-party action are both over-broad.",
          "Four rows score: injection, wildcard subject, token over-permission and the unpinned ref. Sum their points.",
        ],
        guidewalk: [
          "Read the workflow for untrusted-event execution with secrets in scope.",
          "Read the trust policy's subject condition and the token's scopes.",
          "Check action pinning, then confirm the state-bucket and runner rows do not fire.",
          "Sum the points of the rows that fired and reply with the total.",
        ],
        xp: 145,
        minutes: 40,
      },
      {
        id: "CLD-406-L3",
        idx: 3,
        title: "Breaking Out: Container Escape Tradecraft",
        brief: "Escape pods to nodes through privileged contexts, socket mounts, hostPath volumes and the kubelet API — and score a pod's breakout surface.",
        theory: [
          {
            type: "p",
            text: "From a pod you own, the objective is the node, and the node is the cluster. Container isolation is a set of kernel boundaries; each escape primitive crosses one of them in a fixed number of moves. The operator's skill is reading a pod spec and knowing instantly which boundary is already gone — because in real estates the spec was written by someone optimizing for build speed, and half the time the master key is sitting in the manifest.",
          },
          {
            type: "table",
            head: ["Escape primitive", "Moves to host root", "Mechanism"],
            rows: [
              ["privileged pod", "one", "nsenter or chroot straight into the host — every device, every capability"],
              ["engine socket mount", "two", "spawn a sibling container that mounts the host root, then exec it"],
              ["hostPath root mount", "two", "chroot into the host filesystem from inside the pod"],
              ["discrete CAP_SYS_ADMIN", "three", "mount the host filesystem or kernel filesystems from inside"],
              ["hostPID", "four", "reach host processes directly and inject into one"],
            ],
          },
          {
            type: "code",
            lang: "yaml",
            caption: "the ci-runner pod as scheduled in namespace build (lab)",
            code: `apiVersion: v1
kind: Pod
metadata:
  name: ci-runner
  namespace: build
spec:
  hostNetwork: true
  hostPID: true
  containers:
    - name: runner
      image: registry.build.example:5000/build/runner:2.11
      securityContext:
        privileged: true
      volumeMounts:
        - name: dockersock
          mountPath: /var/run/docker.sock
        - name: hostroot
          mountPath: /host-root
          readOnly: true
  volumes:
    - name: dockersock
      hostPath:
        path: /var/run/docker.sock
    - name: hostroot
      hostPath:
        path: /
        type: Directory`,
          },
          {
            type: "code",
            lang: "bash",
            caption: "service-account authorization — the kubelet path (lab)",
            code: `$ kubectl auth can-i create pods/exec -n build
yes
$ kubectl auth can-i create nodes/proxy
no`,
          },
          {
            type: "p",
            text: "The kubelet API is the escape hatch nobody configures. Every kubelet listens on 10250, and if that port trusts the request or the API server proxies for you, a single call to the exec endpoint hands you a shell in any container on the node — or on every node, walked like a directory. The gate is authorization: the subresource that proxies to kubelets must be granted. Here the service account holds pods exec in its own namespace but not the node proxy subresource, so the kubelet route is closed and the escape has to come from the pod spec itself.",
          },
          {
            type: "table",
            head: ["Breakout signal", "Points", "Rule"],
            rows: [
              ["privileged container", "100", "mutually exclusive with the discrete-capability row — a privileged pod never also scores SYS_ADMIN"],
              ["engine socket mount", "120", "a hostPath to the container engine socket, any engine"],
              ["hostPath / mount", "80", "the host root mounted anywhere in the pod"],
              ["writable hostPath bonus", "+40", "only when a hostPath mount is writable — readOnly mounts never score it"],
              ["hostPID", "40", "host process namespace is shared"],
              ["hostNetwork", "20", "host network namespace is shared"],
              ["discrete CAP_SYS_ADMIN", "60", "scored only when granted as a capability outside a privileged context"],
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Privileged is the master key",
            text: "A privileged container already holds every device and every capability. The socket and host-root mounts in its spec are redundant for escape — they are scored anyway, because the rubric measures how much boundary the manifest gives away, not how clever you had to be.",
          },
          {
            type: "list",
            items: [
              "after escape: read the kubelet client certificate and the node's service-account tokens first",
              "lift /etc/shadow and any mounted secrets before touching etcd",
              "expect pod breakout to be visible in the API server audit log — it is an admission-time signal",
              "clean escape artifacts off the node; the node's own telemetry outlives the pod",
            ],
          },
        ],
        task: {
          prompt:
            "Score the running pod against the breakout rubric using the spec and authorization artifacts in this lesson's theory. Apply only the rows whose condition the spec satisfies, honoring both taught exclusivity rules: a privileged pod never scores the discrete-capability row, and the writable bonus applies only to a writable hostPath mount. Reply with the pod's total breakout score as a whole number.",
          format: "a whole number of breakout points.",
          example: "for a locked-down pod you might reply 20",
        },
        answer: {
          type: "input",
          accepted: ["360"],
          explain:
            "The pod is privileged for 100, mounts the engine socket for 120, mounts the host root for 80, shares hostPID for 40 and hostNetwork for 20. The host root is mounted read-only, so the +40 writable bonus never applies, and privileged subsumes discrete capabilities, so the CAP_SYS_ADMIN row never fires. The kubelet route is closed by authorization, contributing nothing. The total is 360.",
        },
        hints: [
          "Check every rubric row against the spec, but do not double count — the privileged row and the discrete-capability row are mutually exclusive by the taught rule.",
          "The host root is mounted read-only, so decide whether the writable bonus can apply to it.",
          "Five rows score: the pod flag, the socket, the host root, the host process flag and the host network flag.",
        ],
        guidewalk: [
          "Extract the security-relevant facts from the pod spec: context flags, mounts, capabilities.",
          "Gate each rubric row on its condition, applying the two exclusivity rules.",
          "Confirm the authorization artifact closes the kubelet path, adding nothing.",
          "Sum the fired rows and reply with the total.",
        ],
        xp: 150,
        minutes: 40,
      },
      {
        id: "CLD-406-L4",
        idx: 4,
        title: "Capstone: The Cross-Account Takeover",
        brief: "Chain a poisoned pipeline, a role graph and a state file into one cross-account takeover, told entirely in CLI and log artifacts.",
        theory: [
          {
            type: "p",
            text: "The capstone narrates a full takeover the way it would appear on an operator's terminal and in the target's audit trail. Three accounts, one CI role that trusted a wildcard, and a state file that hands over the secrets. Every artifact below is the kind of evidence the debrief cites: the caller-identity trail proves the hops, the state pull proves the secrets, the audit event proves where the takeover completed.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "caller-identity trail — captured during the engagement (lab)",
            code: `$ aws sts get-caller-identity            # t0, as the pipeline ran it
{
  "Account": "294766102381",
  "Arn": "arn:aws:iam::294766102381:role/ci-deploy"
}

$ aws sts assume-role \\
    --role-arn arn:aws:iam::118002947610:role/security-audit \\
    --role-session-name hop1

$ aws sts get-caller-identity            # t1
{
  "Account": "118002947610",
  "Arn": "arn:aws:iam::118002947610:role/security-audit"
}

$ aws sts assume-role \\
    --role-arn arn:aws:iam::902190441715:role/org-admin \\
    --role-session-name hop2

$ aws sts get-caller-identity            # t2
{
  "Account": "902190441715",
  "Arn": "arn:aws:iam::902190441715:role/org-admin"
}`,
          },
          {
            type: "code",
            lang: "text",
            caption: "state pull — core stack, values exactly as stored (lab)",
            code: `$ terraform state pull    # excerpt — cleartext in state, sensitive flags notwithstanding
db_password       "R9-vault-Pr0d-2025"
payments_api_key   "pk_live_9d4bEE11aa"
okta_api_token     "00J1xZqtruncated"
smtp_password      "Mx7720-trainmail"
kms_admin_key_b64  "aGVsbG8gd29ybGQ"`,
          },
          {
            type: "code",
            lang: "json",
            caption: "audit event — where the takeover completed (lab)",
            code: `{
  "eventSource": "iam.amazonaws.com",
  "eventName": "CreatePolicyVersion",
  "recipientAccountId": "902190441715",
  "resources": [ "arn:aws:iam::902190441715:policy/OrgAdminBaseline" ],
  "errorCode": null
}`,
          },
          {
            type: "table",
            head: ["Derived value", "Source artifact", "Rule"],
            rows: [
              ["first account, last four digits", "caller-identity at t0", "read the account field of the starting identity"],
              ["final account, last four digits", "caller-identity at t2", "read the account field of the landing identity"],
              ["cleartext secrets count", "state pull", "count the named secret values, not surrounding resources"],
            ],
          },
          {
            type: "p",
            text: "Narrative discipline: the debrief walks the chain in order with one artifact per hop, and every claim cites a line the client can reproduce. The hops are the graph — ci-deploy in the build account, security-audit across the trust edge, org-admin in the landing account. The state pull is the secrets story, independent of the hops and worth telling separately, because the fix for it is different: the pipeline trust was an OIDC condition and the state exposure is a storage and read-audit problem.",
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Evidence per hop, or it did not happen",
            text: "A takeover narrative without the caller-identity trail per hop is a story. The same discipline the blue side applies to detections, the operator applies to claims: every hop names its artifact, every secret names its source line.",
          },
        ],
        task: {
          prompt:
            "Chain the three artifacts in this lesson's theory into the takeover narrative. Extract the first account's last four digits from the starting identity, the final account's last four digits from the landing identity, and the number of cleartext secrets the state pull exposes. Reply with the engagement key in the taught flag format: flag{<first last4>-<final last4>-<secrets count>}.",
          format: "flag{9999-9999-9} — three derived values joined by hyphens inside flag braces.",
          example: "for a different chain you might reply flag{8842-1109-3}",
        },
        answer: {
          type: "flag",
          accepted: ["flag{2381-4715-5}"],
          explain:
            "The trail starts as ci-deploy in account 294766102381, whose last four digits are 2381, and lands as org-admin in 902190441715, whose last four digits are 4715, crossing two trust edges. The state pull exposes five cleartext secrets — the database password, the payments API key, the identity provider token, the SMTP password and the key material. The audit event confirms the takeover completed in the landing account, so the key is flag{2381-4715-5}.",
        },
        hints: [
          "Follow the caller-identity outputs in order: the first shows the starting identity, the last shows the landing role.",
          "The state pull lists each cleartext secret by name — count the named secret values, not the resources around them.",
          "Take last four digits from the starting and landing accounts only, and join them with the secret count in the taught order.",
        ],
        guidewalk: [
          "Trace the ARNs across the three caller-identity outputs and note each account change.",
          "Read the account fields of the starting and landing identities for their last four digits.",
          "Count the named secrets in the state excerpt.",
          "Assemble the three values into the engagement key.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "CLD-406 Certification Check",
      questions: [
        {
          q: "iam:PassRole on its own is inert because...",
          options: [
            "It only grants read access to roles",
            "Something must create or run a resource that can wear the role",
            "It expires within one hour of issue",
            "It requires a support case with the provider",
          ],
        },
        {
          q: "The safest OIDC trust condition for a pipeline role is...",
          options: [
            "Subject pinned to one repository and ref, audience pinned to the token issuer",
            "Subject wildcarded across the organization for flexibility",
            "Audience left unbounded to avoid drift",
            "Subject keyed to the triggering actor's username only",
          ],
        },
        {
          q: "Terraform state files leak secrets because...",
          options: [
            "KMS makes at-rest encryption optional",
            "The state stores resource values in plaintext regardless of any sensitive flag",
            "Providers refuse to write secrets at all",
            "State locking prevents every read",
          ],
        },
        {
          q: "On a pod spec, the single strongest escape signal is...",
          options: [
            "hostNetwork enabled",
            "A long image tag",
            "A read-only root filesystem",
            "privileged set to true",
          ],
        },
        {
          q: "The unauthenticated kubelet route is normally gated by...",
          options: [
            "The pod security policy alone",
            "Authorization on the node-proxy subresource",
            "A TLS certificate check alone",
            "Network policy alone",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "PassRole only names a role for a resource; without a carrier action like running an instance or creating a function, nothing ever wears it." },
        { idx: 0, why: "A pinned subject with a pinned audience makes the trust as narrow as the job; wildcards turn every repository into a key holder." },
        { idx: 1, why: "Sensitive flags mask CLI output; the state itself persists values in cleartext, so read access equals secret access." },
        { idx: 3, why: "A privileged container holds every device and capability — the boundary is gone at admission time; every other signal is weaker." },
        { idx: 1, why: "Kubelets listen on 10250, but reaching one through the API server requires the node-proxy subresource; without it the route is closed." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "PUR-505",
    code: "PUR-505",
    title: "Advanced Detection Engineering",
    level: "insane",
    summary:
      "The purple-ops capstone: Sigma portfolios run with lifecycle discipline and logsource parity, telemetry gap analysis proven with hunting queries, detection testing with ATT&CK coverage math and false-positive economics — capped by engineering and testing a suite for a Kerberoast and silver-ticket chain.",
    hours: 8,
    lessons: [
      {
        id: "PUR-505-L1",
        idx: 1,
        title: "Sigma at Scale: Lifecycle, Versioning and Parity",
        brief: "Run a Sigma backlog as a portfolio: lifecycle statuses, semver discipline, and a parity rate that tells the truth about coverage.",
        theory: [
          {
            type: "p",
            text: "You already write single Sigma rules that compile and fire. At fleet scale the backlog is a portfolio, and portfolios rot without discipline: rules for log sources nobody collects, statuses that lie about readiness, versions that change logic without re-testing. The advanced operator manages the backlog the way an engineer manages a service — every rule has a status, a version, an owner, a last-tested date, and a parity verdict that says whether the telemetry it needs actually arrives.",
          },
          {
            type: "table",
            head: ["Status", "Meaning", "Deployable?"],
            rows: [
              ["stable", "tested against real telemetry and real attack behavior", "yes — production"],
              ["test", "deployed in monitor-only mode, alerting off, measuring silently", "yes — shadow mode"],
              ["experimental", "draft logic on the author's bench, never seen production traffic", "no"],
              ["deprecated", "superseded by a newer rule, kept for audit history", "no"],
            ],
          },
          {
            type: "code",
            lang: "yaml",
            caption: "a stable rule, the lifecycle in the metadata (lab)",
            code: `title: Suspicious Encoded PowerShell Script Block
id: cf1c17b5-2842-4a8d-bb7d-3f4a9f0c8e21
status: stable
level: high
logsource:
  product: windows
  service: powershell
detection:
  selection_scriptblock:
    EventID: 4104
    ScriptBlockText|contains:
      - 'FromBase64String'
      - 'hidden'
  condition: selection_scriptblock
falsepositives:
  - Legitimate administrative scripts shipping encoded payloads
tags:
  - attack.defense_evasion
  - attack.t1027`,
          },
          {
            type: "code",
            lang: "text",
            caption: "backlog inventory — quarter snapshot (lab)",
            code: `windows.service      6 rules: 5 stable, 1 test     collected: security + endpoint forwarders
windows.powershell   4 rules: 3 stable, 1 test     collected: operational channel forwarded
linux.auditd         2 rules: 1 stable, 1 test    collected: auditd shipped
aws.cloudtrail       5 rules: 3 stable, 2 test    NOT collected: no trail export to the SIEM
okta.system          3 rules: 1 stable, 2 test    NOT collected: no log source onboarded
experimental pool    5 rules: 2 windows, 1 linux, 2 cloudtrail — never deployable`,
          },
          {
            type: "p",
            text: "Versioning discipline is semver for logic. A major bump means the matching logic changed and the rule must re-run its full test fixtures before shipping; a minor bump is threshold or list tuning soaked against a traffic window; a patch is metadata only. The rule identifier never changes across versions — dashboards, suppression keys and regression suites hang off that identifier, so a new id for the same logic orphans months of history. Deprecation carries a supersede link so the coverage matrix never double-counts a retired rule.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Parity before polish",
            text: "A perfect rule for a log source you do not collect is a portfolio lie. The parity rate is computed on the deployable set only — stable and test — because experimental rules never touch production and must not dilute the denominator.",
          },
          {
            type: "list",
            items: [
              "quarterly coverage review with the backlog's parity rate on the first slide",
              "rules with zero fires in two quarters get a teardown test or retirement",
              "every rule carries an owner, a version and a last-tested date",
              "deprecated rules keep their history and point at their superseding rule",
            ],
          },
        ],
        task: {
          prompt:
            "Using the backlog inventory artifact in this lesson's theory, compute the logsource parity rate for the deployable backlog — the percentage of status-eligible rules, stable and test only, whose log source the SIEM actually receives. Reply with the whole-number percentage.",
          format: "a whole-number percentage; the percent sign is optional.",
          example: "for a different quarter you might reply 45",
        },
        answer: {
          type: "input",
          accepted: ["60", "60%"],
          explain:
            "The deployable set is twenty rules: the windows, powershell, auditd, cloudtrail and okta families in stable and test statuses. Twelve of those sit on collected sources — the windows, powershell and auditd families — while the cloudtrail and okta families are not received at all. Twelve of twenty is a parity rate of 60 percent, and the five experimental rules never enter the denominator.",
        },
        hints: [
          "First decide which rules count at all — the taught rule is that only stable and test rules are deployable.",
          "Split the eligible set by whether the SIEM actually receives that log source; two families in the inventory are not received.",
          "Your denominator is the eligible count and your numerator is the eligible rules on collected sources; the division yields a round percentage.",
        ],
        guidewalk: [
          "Sum the stable and test rules per family from the inventory.",
          "Drop the experimental pool from consideration entirely.",
          "Mark which families the collectors actually receive.",
          "Divide collected-eligible rules by total-eligible rules and reply as a percentage.",
        ],
        xp: 135,
        minutes: 30,
      },
      {
        id: "PUR-505-L2",
        idx: 2,
        title: "Telemetry Gaps and the Hunting Query",
        brief: "Prove coverage gaps with queries: KQL hunting patterns, the channel-collapse rule, and gap analysis that demonstrates the negative.",
        theory: [
          {
            type: "p",
            text: "A gap analysis that cannot show its work is an opinion. The instrument is the hunting query: write it against the table that would carry the technique's telemetry, run it over a representative window, and either find the behavior or demonstrate that the source was collected and the behavior was absent. That last clause is the entire discipline — absence of findings only means something when presence of telemetry is proven alongside it.",
          },
          {
            type: "table",
            head: ["Data-source class", "Feeds technique families like", "Typical carrier"],
            rows: [
              ["process telemetry", "execution, defense evasion — command lines with full attribution", "endpoint sensor tables"],
              ["authentication logs", "credential access, persistence — logon types and ticket traffic", "security event streams"],
              ["network flow metadata", "command and control — periodicity without process attribution", "flow and proxy tables"],
              ["identity-provider events", "account manipulation, MFA behavior", "SaaS identity streams"],
            ],
          },
          {
            type: "code",
            lang: "kql",
            caption: "hunting query — periodic channels from script interpreters (lab)",
            code: `DeviceNetworkEvents
| where Timestamp > ago(24h)
| where InitiatingProcessFileName in~ ("powershell.exe", "pwsh.exe")
| where RemotePort in (443, 8443)
| summarize ConnCount = count(),
            FirstSeen = min(Timestamp),
            LastSeen = max(Timestamp)
    by DeviceId, RemoteIP, RemoteUrl
| extend PeriodMinutes = round((LastSeen - FirstSeen) / 1m, 0)
| order by ConnCount desc`,
          },
          {
            type: "code",
            lang: "text",
            caption: "hunting result — first pass, before channel collapse (lab)",
            code: `DEV-A  10.40.40.21  band 60m    512 conn  cdn.core.test/px
DEV-A  10.40.40.21  band 60m    471 conn  cdn.core.test/px
DEV-A  10.40.40.21  band 60m    442 conn  cdn.core.test/px
DEV-B  10.40.40.22  band 60m    118 conn  cdn.core.test/px
DEV-C  10.40.40.23  band 45m    240 conn  api.core.test/h
DEV-C  10.40.40.23  band 45m    182 conn  api.core.test/h
DEV-D  10.40.40.24  band 45m     94 conn  api.core.test/h
DEV-E  10.40.40.25  band 30m    188 conn  mt.core.test/e
DEV-F  10.40.40.26  band 30m    204 conn  mt.core.test/e
DEV-F  10.40.40.26  band 30m    186 conn  mt.core.test/e
DEV-G  10.40.40.27  band 90m     69 conn  sync.core.test/i
DEV-H  10.40.40.28  band 90m     71 conn  sync.core.test/i
DEV-I  10.40.40.29  band 120m   151 conn  rpt.core.test/n
DEV-I  10.40.40.29  band 120m   146 conn  rpt.core.test/n
DEV-J  10.40.40.30  band 120m    88 conn  rpt.core.test/n
DEV-K  10.40.40.31  band 300m    54 conn  hub.core.test/t
DEV-K  10.40.40.31  band 300m    51 conn  hub.core.test/t
DEV-L  10.40.40.32  band 300m    47 conn  hub.core.test/t
DEV-M  10.40.40.33  band 600m    29 conn  vault.core.test/v
DEV-M  10.40.40.33  band 600m    27 conn  vault.core.test/v
DEV-A  203.0.113.10 band 1440m  940 conn  updates.vendor-suite.example/api
DEV-B  203.0.113.10 band 1440m  912 conn  updates.vendor-suite.example/api
DEV-D  203.0.113.11 band 1440m  877 conn  updates.vendor-suite.example/api
DEV-K  203.0.113.11 band 1440m  861 conn  updates.vendor-suite.example/api
note: 203.0.113.0/24 is the documented vendor update range — allowlisted in the lab`,
          },
          {
            type: "p",
            text: "The taught channel rule, applied to every result like this one: exclusions happen first, collapse happens second. Drop every destination on the documented allowlist before any grouping, because an allowlisted destination is policy, not a finding. Then key each surviving row on the tuple of destination address and period band — the period rounded to the nearest minute — and collapse duplicates into one channel, keeping the highest connection count for triage context. What the analyst triages is channels, not rows; a queue that feeds rows would have triaged the same beacon four times.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Gap analysis proves the negative",
            text: "The output of a hunt is a triple: the query, the result, and the coverage verdict — source collected, behavior absent. Any report that omits the third leg has proven nothing about the attacker, only something about its own telemetry.",
          },
          {
            type: "list",
            items: [
              "parquet-backed notebooks for windows larger than a SIEM console can page",
              "stdev of inter-arrival gaps as the jitter feature separating beacons from bursts",
              "every hunt query checked into the repository beside the detections it justifies",
              "query results archived with the window boundaries in the hunt log",
            ],
          },
        ],
        task: {
          prompt:
            "Apply the taught channel rule to the hunting result artifact in this lesson's theory. Drop the documented allowlisted destinations first, then collapse duplicate channel tuples. Reply with the number of distinct channels the analyst must triage.",
          format: "a whole number of channels.",
          example: "for a noisier window you might reply 18",
        },
        answer: {
          type: "input",
          accepted: ["13"],
          explain:
            "The four rows pointing at the vendor update range leave the triage set before any collapsing, because the allowlist is policy. The remaining twenty rows key on destination and period band: several channels reported two or three rows apiece, and the groups they collapse into are the distinct channels. Twenty rows collapse into thirteen channels for triage.",
        },
        hints: [
          "Apply the steps in the taught order — exclusions happen before any collapsing.",
          "A channel is keyed on the destination address together with its period band, never on the row count.",
          "Rows that share a tuple are one channel: after removing the vendor range, group the remaining rows and count the groups.",
        ],
        guidewalk: [
          "Drop every row whose destination sits in the allowlisted range.",
          "Key each surviving row on destination address plus period band.",
          "Group rows with equal keys into single channels.",
          "Count the groups and reply with that number.",
        ],
        xp: 145,
        minutes: 40,
      },
      {
        id: "PUR-505-L3",
        idx: 3,
        title: "Detection Testing, Coverage and FP Economics",
        brief: "Test detections like code, count coverage like an engineer, and price false positives in analyst-hours per month.",
        theory: [
          {
            type: "p",
            text: "An untested detection is a hypothesis wearing a lanyard. The purple loop closes only when the rule meets the technique: unit fixtures that must fire, fixtures that must not, a soak window over real traffic, and a coverage number computed the same way every quarter. The economic half is equally part of the craft — every false positive spends analyst attention, and attention is the one budget the SOC cannot refill by buying licenses.",
          },
          {
            type: "table",
            head: ["Coverage metric", "Definition", "Reads as"],
            rows: [
              ["breadth", "tested-and-firing techniques over in-scope techniques", "the portfolio's reach across the matrix"],
              ["depth", "behavioral rules over atomic rules for a covered technique", "resilience to trivial content changes"],
              ["parity", "deployable rules over rules whose log source is collected", "the honesty of the first two numbers"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "FP ledger — rule: encoded powershell script block (lab)",
            code: `volume         45 alerts per day, steady across the quarter
triage cost    4 minutes per alert, measured at the queue
calendar       22 workdays in the month
benign source  the backup agent ships three encoded scripts nightly — the generator
proposal       suppression keyed on rule AND entity, scoped, owned, expiring`,
          },
          {
            type: "p",
            text: "The suppression trade is a decision, not a convenience. Keying on the benign generator removes the noise at the root, but every suppression is a blind spot with an expiry date, so the key must be as narrow as the noise: rule and entity together inside a window, never the rule alone. The alternative — narrowing the logic — risks the recall side of the trade, and the soak report has to show both precision and recall after either change or it is hiding the tradeoff from the people paying for it.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Every false positive spends analyst attention",
            text: "A rule that fires constantly trains the queue to click close without reading. The FP ledger converts that cultural damage into hours per month, which is the only form in which it survives a budget conversation.",
          },
          {
            type: "list",
            items: [
              "must-fire fixtures: the attack behavior drawn from the engagement log",
              "must-not-fire fixtures: the known benign generators, by name",
              "regression runs on every major version bump of the logic",
              "soak windows reported with precision and recall side by side",
            ],
          },
          {
            type: "p",
            text: "A worked coverage read: an estate scopes forty techniques for the quarter, thirty-two of them covered by tested rules — breadth reads as four in five. Depth splits those thirty-two into nineteen behavioral and the rest atomic, which is the number that predicts survivability when the operator changes one flag. None of it means anything until parity is quoted next to it, because the eight uncovered techniques split into genuinely uncovered and simply not collected — and those two findings demand completely different remediation.",
          },
        ],
        task: {
          prompt:
            "Using the FP ledger artifact in this lesson's theory, compute the monthly analyst-hours this single rule consumes at its current volume and triage cost. Reply with whole hours per month.",
          format: "a whole number of hours.",
          example: "for a quieter rule you might reply 22",
        },
        answer: {
          type: "input",
          accepted: ["66"],
          explain:
            "Forty-five alerts a day at four minutes each is 180 minutes — three analyst-hours per day. Across the twenty-two workdays in the ledger's month, the rule consumes 66 hours, which is the figure that justifies the suppression work in the next change window.",
        },
        hints: [
          "Convert the daily alert volume and the per-alert triage minutes into hours per day first.",
          "The ledger gives you the workday count for the month — multiply your daily hours by it.",
          "The arithmetic is forty-five times four minutes, then across the workdays, expressed in hours.",
        ],
        guidewalk: [
          "Multiply the daily alert volume by the per-alert triage minutes.",
          "Convert minutes per day into hours per day.",
          "Multiply by the workday count from the ledger.",
          "Reply with whole hours per month.",
        ],
        xp: 150,
        minutes: 35,
      },
      {
        id: "PUR-505-L4",
        idx: 4,
        title: "Capstone: The Kerberoast and Silver-Ticket Suite",
        brief: "Engineer and test a detection suite for a Kerberoast harvest chained into silver-ticket use, from two linked DC and app-tier artifacts.",
        theory: [
          {
            type: "p",
            text: "The capstone chain: a Kerberoast harvest followed by silver-ticket use. The harvest is loud in exactly one way — a service account suddenly requesting service tickets in weak encryption across many distinct services. The silver-ticket leg is quieter: the service tier honors tickets the KDC has no record of issuing. A suite for the chain needs one rule per leg, fixtures for both, and a regression that proves the legacy consumer never fires the harvest rule.",
          },
          {
            type: "code",
            lang: "text",
            caption: "DC01 security — service-ticket requests, window 09:40 to 09:52 (lab)",
            code: `09:41:02  svc-web$       MSSQLSvc/db-report.core.test:1433   rc4-hmac 0x17
09:41:05  svc-web$       HTTP/web.core.test                  rc4-hmac 0x17
09:41:09  svc-web$       host/backup.core.test               rc4-hmac 0x17
09:41:14  jdoe           HTTP/mail.core.test                 aes256   0x12
09:41:20  backup-agent   MSSQLSvc/legacy-payroll.core.test:1433 rc4-hmac 0x17
09:41:26  svc-web$       cifs/fs.core.test                   rc4-hmac 0x17
09:41:31  svc-web$       ldap/dc1.core.test                  rc4-hmac 0x17
09:41:38  jdoe           HTTP/mail.core.test                 aes256   0x12
09:41:44  svc-web$       mssql/sched.core.test               rc4-hmac 0x17
09:41:52  backup-agent   MSSQLSvc/legacy-payroll.core.test:1433 rc4-hmac 0x17
09:42:01  svc-web$       http/api.core.test                  rc4-hmac 0x17
09:42:07  svc-web$       cifs/arch.core.test                 rc4-hmac 0x17
09:42:12  svc-web$       host/mon.core.test                  rc4-hmac 0x17
09:42:19  jdoe           HTTP/mail.core.test                 aes256   0x12
09:42:25  svc-web$       HTTP/web.core.test                  aes256   0x12
09:42:31  backup-agent   MSSQLSvc/legacy-payroll.core.test:1433 rc4-hmac 0x17
09:42:40  svc-web$       HTTP/api.core.test                  aes256   0x12
09:42:48  jdoe           HTTP/mail.core.test                 aes256   0x12
09:42:55  backup-agent   MSSQLSvc/legacy-payroll.core.test:1433 rc4-hmac 0x17
09:43:02  svc-web$       cifs/fs.core.test                   rc4-hmac 0x17
09:43:11  jdoe           HTTP/mail.core.test                 aes256   0x12
09:43:19  svc-web$       HTTP/web.core.test                  aes256   0x12
09:43:27  svc-web$       http/api.core.test                  aes256   0x12
09:43:44  svc-web$       host/mon.core.test                  rc4-hmac 0x17`,
          },
          {
            type: "code",
            lang: "text",
            caption: "APP-TIER security — service use without issuance, same window (lab)",
            code: `09:47:12  svc-web$   logon type 3 on app01.core.test   ticket honored, no matching issuance in window
09:47:44  svc-web$   logon type 3 on app02.core.test   ticket honored, no matching issuance in window
09:48:03  svc-web$   logon type 3 on db01.core.test    ticket honored, no matching issuance in window
note: service tickets honored for the burst principal after the harvest,
with no KDC issuance record — the silver-ticket signature`,
          },
          {
            type: "table",
            head: ["Suite leg", "Signal", "Gate"],
            rows: [
              ["kerberoast leg", "weak-encryption service tickets per principal in a short window", "alert when one principal requests them across many distinct services"],
              ["silver-ticket leg", "service tickets honored with no issuance record", "pair the honored logons with the KDC deficit before alerting"],
              ["regression leg", "the legacy single-service consumer", "must never fire the harvest rule"],
            ],
          },
          {
            type: "p",
            text: "Read the two artifacts against each other. The burst principal is the one whose weak-encryption requests fan out across many distinct service names inside minutes — a normal estate shows steady per-service traffic, not a sweep. The legacy consumer in the excerpt requests weak encryption too, but always to one service, which is the must-not-fire fixture the regression leg protects. The use-log then names the same principal honoring tickets the KDC never issued, which is what binds the two legs into one chain rather than two unrelated anomalies.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Thresholds are a precision-recall trade",
            text: "Tighten the weak-encryption threshold and the legacy consumer starts slipping through as noise; loosen it and the harvest fires a full shift late. The suite ships with the soak numbers on both sides, and the fixtures pin the exact behavior at the shipped threshold.",
          },
          {
            type: "list",
            items: [
              "must-fire fixtures drawn verbatim from the DC excerpt",
              "must-not-fire fixtures for the legacy single-service consumer",
              "a paired rule for honored-without-issuance on the app tier",
              "regression re-run on every major version bump of either rule",
            ],
          },
        ],
        task: {
          prompt:
            "Identify the principal whose service tickets are being honored in the use-log artifact without KDC issuance, then count that principal's RC4-encrypted service-ticket requests in the DC excerpt artifact. Reply with the count as a whole number.",
          format: "a whole number of requests.",
          example: "for a smaller burst you might reply 9",
        },
        answer: {
          type: "input",
          accepted: ["11"],
          explain:
            "The use-log names the burst principal: the service account honoring tickets the KDC never issued. In the DC excerpt that same principal's weak-encryption requests — the rc4-hmac rows — number eleven, fanned across many distinct services, while its aes rows are separate traffic and the legacy consumer's rows are the must-not-fire pattern.",
        },
        hints: [
          "Find the principal whose weak-encryption requests fan out across many different service names, not the one repeating a single service.",
          "Count only the weak-encryption rows for that principal — its strong-encryption rows are separate traffic.",
          "The count you want is the burst principal's rc4 rows in the excerpt; write it as a plain number.",
        ],
        guidewalk: [
          "Group the DC excerpt by requesting account and encryption type.",
          "Find the account whose weak-encryption requests span many distinct services.",
          "Confirm the use-log names that same principal for tickets honored without issuance.",
          "Count that principal's weak-encryption rows and reply with the integer.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "PUR-505 Certification Check",
      questions: [
        {
          q: "A Sigma rule with status experimental may...",
          options: [
            "Ship to production monitors",
            "Run only on the author's bench, never on production traffic",
            "Auto-deploy to every sensor",
            "Bypass backend pipelines",
          ],
        },
        {
          q: "Logsource parity means...",
          options: [
            "The rule's declared source resolves to a table the SIEM actually feeds",
            "Every rule ships to every sensor",
            "Backends compile rules faster",
            "Rules keep stable identifiers across versions",
          ],
        },
        {
          q: "In the taught channel rule, a beacon channel is keyed on...",
          options: [
            "Row count alone",
            "The device name",
            "Destination address plus period band",
            "The URL scheme",
          ],
        },
        {
          q: "The RC4 encryption type in Kerberos service-ticket events is written as...",
          options: ["0x10", "0x28", "0x05", "0x17"],
        },
        {
          q: "An FP ledger justifies suppression work by showing...",
          options: [
            "How many rules exist",
            "Analyst-hours consumed per rule per month",
            "The newest rule identifier",
            "Sensor uptime",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Experimental logic has never met production traffic; deploying it is testing on customers, so it stays on the bench." },
        { idx: 0, why: "Parity is the honesty metric: the rule's declared logsource must resolve to a table that actually receives events." },
        { idx: 2, why: "Channels collapse on the destination and period band tuple; counting rows would triage one beacon several times." },
        { idx: 3, why: "RC4-HMAC carries type code 0x17 in ticket events; 0x12 is the strong-encryption family used as the distractor." },
        { idx: 1, why: "Volume times triage cost times workdays converts noise into hours, the only form that survives a budget conversation." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "DEF-507",
    code: "DEF-507",
    title: "Advanced Threat Hunting & Incident Response",
    level: "insane",
    summary:
      "The defensive capstone: hypothesis-driven canvassing across a fleet, forensic triage with KAPE and EVTX geometry, anti-forensics that survives timestomping and log clearing — finished by an end-to-end hunt from one anomaly alert to a fully scoped incident.",
    hours: 8,
    lessons: [
      {
        id: "DEF-507-L1",
        idx: 1,
        title: "Hypothesis Canvassing at Fleet Scale",
        brief: "Seed, sweep and retire hypotheses breadth-first, and only eliminate a hypothesis when the telemetry was actually collected.",
        theory: [
          {
            type: "p",
            text: "You already triage alerts. Hunting is the discipline of generating and killing hypotheses faster than the intruder can generate new ones. The craft move is canvassing: a breadth-first sweep of the cheap surfaces across the whole fleet before any deep dive on a single host. The reason is arithmetic — a fleet holds hundreds of cheap surfaces and a handful of expensive ones, and the actor only needs one unpinned hypothesis to survive. Depth-first hunters burn days on host one while the rest of the estate goes unread.",
          },
          {
            type: "table",
            head: ["Hypothesis state", "Meaning", "Action"],
            rows: [
              ["seeded", "generated from intel, an anomaly, or a purple finding", "write its query and name its data source"],
              ["swept", "the query ran over the window", "read the findings against the telemetry flag"],
              ["eliminated", "zero findings and the telemetry was positively collected", "retire it, citing the query and the window"],
              ["unknown", "zero findings but a telemetry gap — the surface was never read", "park it; it is a coverage finding, not an all-clear"],
              ["confirmed", "findings present", "promote to scoping, not back to the board"],
            ],
          },
          {
            type: "p",
            text: "The elimination rule is the one that separates professionals from dashboards. A hypothesis dies only on a positive: the sweep saw the surface and found nothing. Absence of logs is not absence of the actor, and the most expensive mistake in hunt programs is the report that reads all clear over a gap. Every retired hypothesis cites its query, its window and its telemetry source, so that a reviewer can reproduce the retirement in one pass.",
          },
          {
            type: "code",
            lang: "text",
            caption: "hypothesis board — sweep window 02:00 to 06:00, fleet 10.40.40.0/24 (lab)",
            code: `hypothesis                    findings      telemetry
auth-spray-relay             0             collected
kerb-asreq-harvest           0             collected
golden-ticket-forgery        0             collected
ntds-direct-exfil            0             collected
dns-admin-abuse              0             collected
gpo-script-persistence       0             collected
wmi-sub-persistence          0             collected
com-hijack-persistence       0             collected
sched-task-masking           0             collected
rdp-lateral-sweep            0             collected
smb-exec-fanout              0             collected
ps-enc-download              0             collected
proxychain-egress            0             collected
tls-beacon-periodicity       0             collected
dev-drive-autoload            0             collected
oauth-token-reuse            0             collected
shadow-credential-add        0             collected
app-tier-silver-ticket       0             GAP
cloud-role-abuse             0             GAP
identity-provider-tamper     0             GAP
print-spooler-abuse          0             GAP
service-account-interactive  3 findings    collected
beacon-jitter-c2             2 findings    collected
archive-staging-fs           5 findings    collected`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "Elimination needs sight",
            text: "A hypothesis closed for lack of logs is not closed; it is parked in the unknown bucket and becomes a coverage finding for the telemetry owners. The all-clear that survives an audit is the one where every retired line shows a collected flag.",
          },
          {
            type: "list",
            items: [
              "one named owner per hypothesis, time-boxed sweeps",
              "every elimination cites query, window and telemetry source",
              "confirmed hypotheses leave the board for scoping immediately",
              "unknowns feed the coverage backlog, never the conclusion slide",
            ],
          },
          {
            type: "p",
            text: "The board is read in a fixed order: confirmed first, because those seed scoping; unknowns second, because they schedule collection work; eliminated last, because they are the cheapest to verify and the cheapest to fake. A board that reports only the eliminated count is reporting its own ignorance as progress, which is precisely the failure the canvassing review exists to catch.",
          },
        ],
        task: {
          prompt:
            "Classify every hypothesis on the board artifact in this lesson's theory using the taught lifecycle rule, then reply with the number that can be retired as eliminated: zero findings and the telemetry for that surface was actually collected.",
          format: "a whole number of hypotheses.",
          example: "for a different board you might reply 21",
        },
        answer: {
          type: "input",
          accepted: ["17"],
          explain:
            "Seventeen rows pair zero findings with a collected flag, which is the only combination that retires a hypothesis. Four rows have zero findings against a gap and park as unknown, and the three rows with findings are confirmed and leave for scoping — neither of those classes counts toward the eliminated total.",
        },
        hints: [
          "Classify before counting: a hypothesis retires only when the sweep saw the surface and found nothing.",
          "Rows without telemetry are never eliminated, and rows with findings belong to scoping, not to the retired bucket.",
          "Count only the rows pairing zero findings with a collected flag.",
        ],
        guidewalk: [
          "Read each row's findings value together with its telemetry flag.",
          "Bucket rows into retired, unknown and confirmed using the taught rule.",
          "Leave the confirmed rows out of the retired count entirely.",
          "Reply with the size of the retired bucket.",
        ],
        xp: 140,
        minutes: 35,
      },
      {
        id: "DEF-507-L2",
        idx: 2,
        title: "Forensic Triage: Memory, KAPE and EVTX",
        brief: "Triage at scale under the order of volatility: memory first, targeted KAPE collections, and EVTX geometry you can compute offsets from.",
        theory: [
          {
            type: "p",
            text: "Triage is a race between you and the decay of the evidence. The order of volatility is the schedule: memory dies with the power button, disk artifacts live for days, event logs live until rotation or an attacker with privileges. At fleet scale you cannot image everything, so the craft is a collection plan that takes the volatile tier first, the smallest artifact set second, and never lets a full-disk image be the first thing you do.",
          },
          {
            type: "table",
            head: ["Tier", "Examples", "Lifetime"],
            rows: [
              ["memory", "processes, injected pages, cached keys, network state", "gone at power-off — minutes"],
              ["disk artifacts", "the master file table, the journal, prefetch, application cache", "days to weeks"],
              ["event logs", "security, sysmon and operational channels", "until rotation or clearing"],
              ["network metadata", "flow records, proxy logs, resolver logs", "long — but owned by other teams"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "EVTX geometry — the format under the hood (taught)",
            code: `byte 0      4096-byte file header
byte 4096   chunk 1 begins — every chunk is 65536 bytes
byte 69632  chunk 2 begins — the header plus one full chunk
each further chunk begins exactly 65536 bytes after the previous one
worked example: a two-chunk file puts its second chunk at 69632`,
          },
          {
            type: "p",
            text: "KAPE is the reference triage tool because it separates targets from modules. A target is a named artifact set — the event logs, the master file table, the registry hives, the application caches — and a module translates what was collected: the parser that turns event logs into timelines, the one that reads the file table into a spreadsheet. A field kit is target plus module combinations: the triage target set for breadth, and targeted pulls by hostname when scoping says one host matters more than the rest.",
          },
          {
            type: "p",
            text: "Memory-first is doctrine, not preference. Volatility-class tooling gives you the process list with full command lines, injected pages that never touched disk, and cached credentials; a triage that starts on disk finds the artifacts that survived, while a triage that starts in memory finds the ones that would not have. The rule at the door of every compromised host: capture memory before anyone power-cycles it, then pull the targeted disk set, and only then consider a full image — usually never.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Memory decays first",
            text: "The single most common evidence loss in real incidents is a well-meaning responder rebooting a host to see if that fixes it. Capture memory before the triage conversation even starts; the rest of the plan can wait sixty seconds.",
          },
          {
            type: "list",
            items: [
              "validate every chunk before parsing — corrupt chunk headers explain most missing-record mysteries",
              "record-number gaps are findings, not noise: log rotation and clearing both leave them",
              "hash every collection at acquisition and log the hash with the chain of custody",
              "parse with the event-to-timeline module first, then pivot on the artifacts it names",
            ],
          },
        ],
        task: {
          prompt:
            "Using the taught EVTX geometry, compute the decimal byte offset where the third chunk begins in a three-chunk .evtx file. Reply with the decimal offset.",
          format: "a decimal byte offset, no separators; hex with an 0x prefix is also accepted.",
          example: "for the second chunk of the same file you would reply 69632",
        },
        answer: {
          type: "input",
          accepted: ["135168", "0x21000"],
          explain:
            "The format places a 4096-byte header in front, then lays down 65536-byte chunks back to back. Chunk one starts at 4096 and chunk two at 69632, so chunk three starts after the header plus two full chunks: 4096 plus twice 65536 lands at 135168 decimal, which is 0x21000.",
        },
        hints: [
          "The geometry lesson gives you two constants: one header size and one chunk size — combine them for the third chunk's position.",
          "You need the header once, then two full chunks, before chunk three begins.",
          "Compute the header plus two chunk lengths and express the result in decimal.",
        ],
        guidewalk: [
          "Note the header size and the chunk size from the geometry artifact.",
          "Skip one header and two full chunks to find where chunk three begins.",
          "Convert the result to decimal.",
          "Reply with the offset.",
        ],
        xp: 145,
        minutes: 35,
      },
      {
        id: "DEF-507-L3",
        idx: 3,
        title: "Anti-Forensics: What Survives Tampering",
        brief: "Read timestomping through the two timestamp records, log clearing through its own event, and LOLBIN obfuscation through the command-line telemetry.",
        theory: [
          {
            type: "p",
            text: "Attackers rewrite the record; your job is knowing which artifacts survive tampering and which ones betray the tampering itself. Anti-forensics is not a wall — it is a trade, and every move on the attacker's side leaves a signature on yours. The three moves that matter in practice: timestomping the visible timestamps, clearing the event logs, and hiding hostile logic inside signed binaries that the operating system is happy to execute.",
          },
          {
            type: "table",
            head: ["Move", "What it touches", "What survives"],
            rows: [
              ["timestomping", "the visible file times through the standard information record", "the file-name record keeps the real times — userland cannot easily reach it"],
              ["log clearing", "the current event logs", "the clear event itself, plus record-number gaps and unallocated records"],
              ["LOLBIN obfuscation", "the visible parent process and script names", "full command lines in process telemetry and script-block logging"],
            ],
          },
          {
            type: "p",
            text: "The timestomping doctrine, learned once and used forever: the file record in the master file table carries two timestamp sets. The standard information set is the one every tool displays and the one a userland call can rewrite — that is what timestomping tools alter. The file-name set is written by the filesystem itself and is effectively out of reach from userland. In a staging folder of dropped files, the forgery signature is the visible create time sitting earlier than the file-name create time — naturally, files are born once, and both records agree at birth.",
          },
          {
            type: "code",
            lang: "text",
            caption: "master file table excerpt — staging folder cache (lab)",
            code: `record  file                 SI create          FN create
39412   libcrypto.dll        2025-01-04 09:12   2025-01-19 22:40
39413   libssl.dll           2025-01-04 09:12   2025-01-19 22:41
39416   loader.exe           2025-01-06 11:40   2025-01-21 02:15
39418   proxydrv.sys         2025-01-06 11:41   2025-01-21 02:16
39421   stage.zip            2025-01-09 17:55   2025-01-24 09:02
39425   svc-helper.dll       2025-01-10 13:07   2025-01-25 04:44
39429   cfg.dat              2025-01-11 21:33   2025-01-26 11:18
39431   probe.exe            2025-01-12 23:58   2025-01-27 19:05
39440   credstore.bin        2025-01-15 08:26   2025-01-30 03:51
39444   relay.exe            2025-01-17 14:12   2025-02-01 10:29
39450   persistence.dll      2025-01-19 02:41   2025-02-03 16:57
39458   logwipe.ps1          2025-01-22 07:19   2025-02-06 12:33
39461   archive.tar          2025-01-24 16:02   2025-02-08 08:46
39466   shadowcopy.exe       2025-01-27 10:37   2025-02-11 22:14
39471   readme.txt           2025-02-14 05:22   2025-02-14 05:22
39474   build.log            2025-02-16 19:44   2025-02-16 19:44
39478   config.json          2025-02-19 08:05   2025-02-19 08:05
39481   notes.md             2025-02-22 13:31   2025-02-22 13:31
39485   tmp-2741.tmp          2025-02-25 02:16   2025-02-25 02:16
39490   schedule.xml         2025-02-28 21:09   2025-02-28 21:09`,
          },
          {
            type: "p",
            text: "Log clearing is louder than attackers think. Clearing a security log writes its own event — the clear event — into the fresh log, and the cleared window leaves record-number gaps that a timeline module surfaces immediately. The practiced move is clearing a narrow window around the action rather than the whole log, which is exactly why the gaps deserve to be read as findings: the boundaries of a deliberate clearing operation are the boundaries the attacker cared about.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The clear event testifies",
            text: "The act of hiding creates evidence: a clear event in a fresh log names the account that cleared it and the time. Responders who read only the surviving events miss the one that matters most.",
          },
          {
            type: "list",
            items: [
              "full command lines survive obfuscation — the interpreter, the entry function and the encoded argument all appear",
              "script-block logging deobfuscates encoded logic at execution time",
              "prefetch records the executions of binaries even when their timestamps are forged",
              "the journal records renames and deletes that the visible timestamps hide",
            ],
          },
        ],
        task: {
          prompt:
            "Apply the taught forgery rule to the master-file-table excerpt artifact in this lesson's theory: count the entries whose visible timestamp signature marks them as stomped. Reply with the count as a whole number.",
          format: "a whole number of entries.",
          example: "for a different excerpt you might reply 9",
        },
        answer: {
          type: "input",
          accepted: ["14"],
          explain:
            "Fourteen entries show a visible create time earlier than the file-name record's create time, which userland tampering produces and natural creation does not. The remaining six entries show both records in agreement, the normal signature of files written once and left alone — those are the honest entries in the folder.",
        },
        hints: [
          "For each entry compare the two create timestamps the way the doctrine teaches — one record is userland-settable, the other is not.",
          "The forged pattern is the visible time sitting earlier than the file-name time; equal times are clean.",
          "Walk all rows and tally only the earlier-than-file-name cases.",
        ],
        guidewalk: [
          "Read both create times for each row of the excerpt.",
          "Compare the visible record against the file-name record for order.",
          "Tally only the entries where the visible time is earlier.",
          "Reply with the tally.",
        ],
        xp: 150,
        minutes: 40,
      },
      {
        id: "DEF-507-L4",
        idx: 4,
        title: "Capstone: One Alert to Full Scope",
        brief: "Drive an end-to-end hunt from a single anomaly alert to a fully scoped incident, with containment trade-offs under time pressure.",
        theory: [
          {
            type: "p",
            text: "The capstone runs the whole discipline in one motion: a single queue entry becomes a scoped incident through the canvassing rule, the volatility schedule and a scoping rubric that refuses to inflate the count. One anomaly alert, one fleet timeline, one containment decision — and a scope the review can defend line by line.",
          },
          {
            type: "code",
            lang: "text",
            caption: "the anomaly alert — overnight queue (lab)",
            code: `queue entry   severity high
host          WS-0317
signal        Security 4624, LogonType 2 (interactive)
account       svc-archive — a service account doing an interactive logon
why anomalous  no console session is expected for this account, ever
context       lab fleet 10.40.40.0/24, window 02:00 to 08:30`,
          },
          {
            type: "code",
            lang: "text",
            caption: "fleet timeline — first evidence per host, ordered (lab)",
            code: `02:14  WS-0317   4624 type 2 svc-archive — interactive; first execution evidence
02:31  WS-0317   sensor EID 1: powershell.exe -enc loader (execution)
04:02  SRV-0208  7045 service install "diagcollection" (persistence)
04:26  SRV-0208  4624 type 3 svc-archive from WS-0317 (lateral)
05:10  WS-0442   4688 wmic process call create (remote execution)
05:44  WS-0455   sensor EID 1: rundll32 entry point (execution)
06:01  WS-0461   4624 type 3 + sensor EID 1 mshta (execution)
06:22  WS-0488   sensor EID 1: certutil download (execution)
06:40  WS-0496   sensor EID 3 periodic channel to 203.0.113.25:443 (C2)
07:02  SRV-0215  7045 service install "healthsync" (persistence)
07:15  SRV-0222  4663 bulk reads on the file share (collection)
07:31  SRV-0229  sensor EID 11: stage build (staging prep)
07:41  FS-0119   4663 mass reads, 4.2 GB (staging, mass collection)
07:52  FS-0119   sensor EID 11: stage.zip created (staging)
08:04  DB-0107   sensor EID 1: sqlcmd dump (execution on the data tier)

annotated non-counting hosts
06:20  DC-0001   LDAP enumeration only — no execution on the host
03:58  WS-0102   scanner noise from a prior audit — no execution by the actor
08:10  SRV-0201  stage.zip present via nightly replication — the backup copied it, no execution`,
          },
          {
            type: "table",
            head: ["Containment option", "Blows up", "Buys"],
            rows: [
              ["isolate the affected segments", "user productivity on those segments", "stops lateral movement immediately"],
              ["disable the service account", "the archival jobs it legitimately runs", "kills the actor's favorite credential"],
              ["block egress at the perimeter", "any business app using the same paths", "kills the channel, loses the beacon"],
              ["reimage every touched host tonight", "the business's Monday morning", "certainty, at the cost of the staging evidence"],
            ],
          },
          {
            type: "p",
            text: "The scoping rubric, applied to every host on the timeline: a host is in scope when the timeline shows execution or persistence evidence on it. Enumeration-only hosts stay out — the domain controller was read, not owned. Artifact-sharing hosts stay out — the replication server carries stage.zip, but the backup service put it there. Noise-only hosts stay out, and each exclusion is written down with its reason, because the review will test exactly those three boundaries.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Scope beats speed",
            text: "A wrong scope poisons everything downstream: the notification list, the regulatory clock, the containment cost. The host count in the incident key is the number the review signs, so it is derived from evidence classes, never from a feeling about how bad it looks.",
          },
          {
            type: "list",
            items: [
              "decision cadence fixed in advance: scoping at fixed intervals, not on every new log line",
              "every containment option priced before the meeting, not during it",
              "one voice to the business, one decision log with timestamps and owners",
              "the scope memo lists each host with its evidence class and each exclusion with its reason",
            ],
          },
        ],
        task: {
          prompt:
            "Work the alert through the timeline artifact in this lesson's theory. Apply the taught scoping rubric to every host on the timeline, then reply with the incident key in the taught format: flag{<first compromised host>-<staging host>-<in-scope host count>}, lowercase host labels and a plain count joined by hyphens inside flag braces.",
          format: "flag{host_host_count} — two lowercase host labels and a count joined by hyphens inside flag braces.",
          example: "for a different incident you might reply flag{ws-0101_srv-0202_7}",
        },
        answer: {
          type: "flag",
          accepted: ["flag{ws-0317_fs-0119_12}"],
          explain:
            "The first execution evidence lands on the workstation at 02:14, so it opens the key. The staging evidence — mass reads and the stage archive — sits on the file server, so it closes the key. Twelve hosts show execution or persistence evidence; the domain controller only saw enumeration, the second workstation only carried scanner noise, and the replication server only holds a copied artifact — none of those count. The key is flag{ws-0317_fs-0119_12}.",
        },
        hints: [
          "Open the key with the host holding the earliest execution evidence, not the earliest log entry.",
          "Close it with the host showing staging behavior — the mass reads and the archive build.",
          "Count hosts with execution or persistence evidence; exclude the enumeration-only, noise-only and artifact-sharing hosts.",
        ],
        guidewalk: [
          "Order the timeline by the first evidence of execution per host.",
          "Classify every host under the scoping rubric, writing the reason for each exclusion.",
          "Identify the staging host by collection behavior, not by name.",
          "Assemble the two host labels and the count into the incident key.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "DEF-507 Certification Check",
      questions: [
        {
          q: "Under the order of volatility, memory is captured first because...",
          options: [
            "It is the largest artifact",
            "It decays the moment power is lost",
            "Hashes compute faster there",
            "Disks cannot be imaged live",
          ],
        },
        {
          q: "The event that testifies a security log was cleared is...",
          options: ["4624", "7045", "1102", "4688"],
        },
        {
          q: "A timestomped file betrays itself because...",
          options: [
            "The file-name record keeps the real times the userland tool could not reach",
            "Prefetch never updates at all",
            "The master file table shrinks visibly",
            "The journal stops writing entirely",
          ],
        },
        {
          q: "In hypothesis canvassing, a hypothesis is eliminated only when...",
          options: [
            "No findings and the telemetry gap persists",
            "Findings exist but are old",
            "The sweep timed out",
            "No findings and the surface was actually collected",
          ],
        },
        {
          q: "Under the scoping rule, a host with only enumeration evidence is...",
          options: [
            "In scope as a matter of course",
            "Out of scope; scoping needs execution or persistence evidence",
            "Always the staging host",
            "Escalated straight to the board",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Memory dies with the power button; everything else on the tier list survives at least hours, so capture order follows decay." },
        { idx: 2, why: "Clearing writes its own clear event into the fresh log, naming the account and the time — the hiding act testifies." },
        { idx: 0, why: "The userland tool rewrote the standard-information times; the file-name record is written by the filesystem and survives as the honest witness." },
        { idx: 3, why: "Elimination requires a positive: the sweep saw the surface and found nothing. Absence of telemetry parks the hypothesis, it never retires it." },
        { idx: 1, why: "Being read is not being owned; scope counts execution or persistence evidence, so enumeration-only hosts stay out with their reason logged." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "GOV-606",
    code: "GOV-606",
    title: "Advanced Security Program Leadership",
    level: "hard",
    summary:
      "The leadership capstone: FAIR-style risk quantification that survives a CFO, operating models and metrics that actually predict, regulation pressure from SEC disclosure timing to DORA and NIS2, supply-chain governance — capped by standing up a program for a synthetic fintech under a regulatory deadline.",
    hours: 6,
    lessons: [
      {
        id: "GOV-606-L1",
        idx: 1,
        title: "Risk Quantification That Survives a CFO",
        brief: "Model loss the FAIR way: fold magnitude branches first, apply frequency second, and defend every assumption in front of finance.",
        theory: [
          {
            type: "p",
            text: "Heat maps do not survive a meeting with a CFO, because a CFO cannot budget a color. Quantified loss models do. The FAIR-style discipline runs loss event frequency against loss magnitude distributions: how often per year, and when it happens, what it costs — as branches with probabilities, not a single worst case. The arithmetic is simple on purpose; the craft is in the loss data behind every branch, because the model is only as credible as its least-defensible assumption.",
          },
          {
            type: "table",
            head: ["Element", "Meaning", "Where the numbers come from"],
            rows: [
              ["loss event frequency", "how often the loss event occurs per year", "internal incident history calibrated with external actuarial context"],
              ["vulnerability", "the probability a threat's capability beats the controls", "control test results and purple findings"],
              ["primary loss magnitude", "the direct costs of the event itself", "response, recovery, productivity losses"],
              ["secondary loss magnitude", "the costs that follow the event", "fines, litigation, customer churn, reputational repair"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "risk worksheet — scenario: ransomware via phishing, Aldergate Bank (lab)",
            code: `loss event frequency   0.25 per year — once in four years, from actuarial context
loss magnitude branches:
  contained event      60% likelihood — 150000 USD (response, recovery, productivity)
  severe event         40% likelihood — 650000 USD (adds secondary costs: fines, litigation, churn)`,
          },
          {
            type: "p",
            text: "Fold the branches before applying the frequency — always in that order, because the frequency multiplies an expected magnitude, not a branch. Loss data discipline is what makes the fold defensible: internal incident history first, industry actuarial context second, calibration workshops with the people who own the process third. External breach research is a sanity check on frequencies, never a substitute for the internal record, and every branch carries its source in a footnote the CFO can read in ten seconds.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The CFO test",
            text: "State the assumptions, show the arithmetic, cite the loss data, and give the range alongside the point estimate. A model that hides its distributions is one question away from being thrown out of the room — and deservedly.",
          },
          {
            type: "list",
            items: [
              "name every assumption and give it an owner",
              "ranges alongside point estimates, never points alone",
              "sensitivity on the top two drivers, reported with the model",
              "refresh the model after every material incident, and say that you did",
            ],
          },
        ],
        task: {
          prompt:
            "Using the risk worksheet artifact in this lesson's theory, compute the annualized expected loss for the modeled scenario the FAIR way: fold the magnitude branches into an expected magnitude first, then apply the frequency. Reply with the USD amount as a whole number without separators.",
          format: "a whole number of USD, no separators; a comma as a thousands separator is also accepted.",
          example: "for a different model you might reply 432000",
        },
        answer: {
          type: "input",
          accepted: ["87500", "87,500"],
          explain:
            "The expected magnitude folds the two branches: 0.6 times 150000 plus 0.4 times 650000, which is 350000. Applying the annual frequency of 0.25 gives 87500 USD per year — the number that goes in front of the CFO, with its range and its sources attached.",
        },
        hints: [
          "Fold the magnitude branches first — the probability-weighted average of the contained and severe outcomes.",
          "Apply the frequency only after the magnitude is folded; frequency is per year, not per event.",
          "Your result is the weighted average times the annual frequency — a five-figure annual number, no separators.",
        ],
        guidewalk: [
          "Compute the expected magnitude from the two branches and their likelihoods.",
          "Multiply the folded magnitude by the annual frequency.",
          "Express the result in USD without separators.",
          "Reply with the whole number.",
        ],
        xp: 125,
        minutes: 30,
      },
      {
        id: "GOV-606-L2",
        idx: 2,
        title: "Operating Models and Metrics That Predict",
        brief: "Pick the operating model deliberately, weight the scorecard honestly, and report the metrics that move before the incident.",
        theory: [
          {
            type: "p",
            text: "Structure is a decision, not an org chart accident. The three-lines model assigns the work: the first line owns and operates controls inside the business, the second line designs and governes the framework the first line runs, the third line assures independently that both did their jobs. Security leadership lives in the second line and earns its authority through the quality of its standards — the moment it starts operating controls itself, it is grading its own homework.",
          },
          {
            type: "table",
            head: ["Model", "Strength", "Failure mode"],
            rows: [
              ["central", "consistent standards, one throat to choke", "bottlenecks; distance from the actual work"],
              ["federated", "engineers embedded next to the product teams", "inconsistent controls; duplicated effort"],
              ["hybrid — central standards, federated execution", "consistency where it matters, speed where it counts", "collapses without real governance keeping the standard central"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "program scorecard — quarter snapshot (lab)",
            code: `control coverage      70 — share of in-scope controls tested and passing    weight 0.4
patch-SLA compliance  80 — share of the critical estate inside the patch SLA   weight 0.3
detection MTTD score  90 — mean time to detect, indexed against target         weight 0.3`,
          },
          {
            type: "p",
            text: "The scorecard is weighted, never a plain average, because the weights are the strategy. Coverage carries the heaviest weight in this program because the regulator is reading control coverage this year; the weights move when the strategy moves, and every change is minuted. The composite is tracked quarter over quarter, and the trend line — not the single number — is what the steering committee actually manages.",
          },
          {
            type: "p",
            text: "Leading metrics move before the incident they predict; lagging metrics narrate it afterwards. Patch latency, control test pass rate, phishing failure rate and mean time to detect are leading — they are measurable today and they predict the size of tomorrow's incident. Incident counts and breach costs are lagging; they belong in the same pack, but a board pack that carries only lagging metrics is reporting history as if it were management.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Metrics that predict",
            text: "A metric that only moves after the incident is a rear-view mirror. The test for every metric on the scorecard: name the decision it feeds and the event it predicts — if either answer is empty, the metric is decoration.",
          },
          {
            type: "list",
            items: [
              "every metric carries an owner, a target, a refresh cadence and the decision it feeds",
              "kill vanity metrics — training completion without the failure rate is decoration",
              "weights are minuted strategy, reviewed when the strategy moves",
              "the trend line ships with every quarterly composite",
            ],
          },
        ],
        task: {
          prompt:
            "Compute the composite program score for the scorecard artifact in this lesson's theory using the taught weighting. Reply with the whole-number score.",
          format: "a whole number from zero to one hundred.",
          example: "for a weaker quarter you might reply 64",
        },
        answer: {
          type: "input",
          accepted: ["79"],
          explain:
            "Control coverage at 70 contributes 28 points under its 0.4 weight, patch-SLA compliance at 80 contributes 24 under 0.3, and the detection score of 90 contributes 27 under 0.3. The composite lands at 79, and the quarter-over-quarter trend on that composite is what the steering committee manages.",
        },
        hints: [
          "Apply each metric's weight before adding anything — the scorecard is weighted, not a plain average.",
          "The three contributions are coverage times 0.4, patch times 0.3 and detection times 0.3.",
          "Add the three weighted parts; the composite lands between the best and worst components.",
        ],
        guidewalk: [
          "List the three metrics with their weights from the scorecard.",
          "Multiply each metric by its weight.",
          "Sum the three weighted parts.",
          "Reply with the composite as a whole number.",
        ],
        xp: 130,
        minutes: 30,
      },
      {
        id: "GOV-606-L3",
        idx: 3,
        title: "Regulation Pressure and Supply-Chain Governance",
        brief: "Run the regulatory clocks — SEC, DORA, NIS2, GDPR — and tier vendors on access and custody, never on spend.",
        theory: [
          {
            type: "p",
            text: "A fintech answers to four clocks at once, and each clock starts on a different trigger. The SEC cyber disclosure rule starts at the materiality determination, not at discovery; NIS2 starts at awareness of a significant incident; DORA starts at classification of a major ICT incident; GDPR starts at awareness of a personal-data breach. Leadership craft is knowing which clock is running at this minute, because the deadlines are not aligned and none of them wait for the internal postmortem.",
          },
          {
            type: "table",
            head: ["Regime", "Trigger", "Clock"],
            rows: [
              ["SEC disclosure — Form 8-K Item 1.05", "materiality of the incident determined", "file within 4 business days of the determination"],
              ["NIS2", "awareness of a significant incident", "early warning within 24 hours, full notification within 72"],
              ["DORA", "classification of a major ICT-related incident", "initial notification within 4 hours of classification, updates within 24, final within a month"],
              ["GDPR Article 33", "awareness of a personal-data breach", "notify the supervisory authority within 72 hours"],
            ],
          },
          {
            type: "p",
            text: "Supply-chain governance is the second pressure axis, and the tiering rule is where most programs give it away. Criticality is a function of privileged production access and custody of customer data — never of invoice size. The marketing agency that bills the most touches nothing; the secret-rotation SaaS that bills the least holds credentials to everything. Tier on the two technical conditions, then hang the governance on the tier: audit rights, breach-notification SLAs, software bills of materials for code vendors, attestation cadence for the top tier.",
          },
          {
            type: "code",
            lang: "text",
            caption: "vendor register — synthetic, Aldergate Bank (lab)",
            code: `vendor                 service                     prod access   data custody    spend
rotator-saas           secret rotation SaaS        yes           no              low
corebank-processor     core banking processor      no            yes — PII       high
payroll-works          payroll provider            no            yes — PII       mid
cloudbase-iaas         infrastructure platform     yes           no              high
identiprovider         identity provider           yes           no              high
pipeflow-ci            CI/CD vendor                yes           no              mid
mailguard              email gateway               yes           no              mid
vaultbackup            database backup vendor      yes           no              mid
insight-analytics      analytics SaaS               no            yes — PII       mid
managed-soc            managed SOC / EDR            yes           no              high
payflow-psp            payment processor            no            yes — PII       high
peoplehub-hr           HR platform                  no            yes — PII       mid
brand-agency           marketing agency             no            no              highest
office-shine           office cleaning              no            no              low
talent-find            recruiting                   no            no              mid
travelbook             travel booking               no            no              mid
feast-catering         catering                      no            no              low
greenlawn              landscaping                   no            no              low
printworks             print services                no            no              low
trainvid-co            corporate training videos    no            no              mid`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "Spend is not criticality",
            text: "The highest line item in the register is the marketing agency, and it cannot leak a single credential. The lowest line item holds rotation keys to production secrets. Tier on access and custody, and let the invoice confuse your auditors rather than your tiering.",
          },
          {
            type: "list",
            items: [
              "right-to-audit clauses for the top tier, exercised on a schedule",
              "breach-notification SLAs written into every top-tier contract",
              "software bills of materials required from every code vendor",
              "the register reviewed quarterly through the critical third-party lens",
            ],
          },
        ],
        task: {
          prompt:
            "Apply the taught tiering rule to the vendor register artifact in this lesson's theory and reply with the number of vendors that land in the top tier: privileged production access or custody of customer data, regardless of spend.",
          format: "a whole number of vendors.",
          example: "for a different register you might reply 15",
        },
        answer: {
          type: "input",
          accepted: ["12"],
          explain:
            "Twelve vendors satisfy at least one of the two conditions: the eight with privileged production access, including the low-billing secret-rotation SaaS, plus the PII custodians like the core banking processor, payroll, analytics, payments and HR platforms. The other eight — among them the highest-billing marketing agency — satisfy neither and stay in the lower tiers.",
        },
        hints: [
          "Tier on the two taught conditions only; ignore the spend column entirely.",
          "Watch the counterintuitive rows: the small vendor with production credentials is top tier, the big agency without them is not.",
          "Count vendors, not conditions — the two condition sets overlap, so tally each vendor once.",
        ],
        guidewalk: [
          "Scan each register row for privileged production access and for customer-data custody.",
          "Ignore the spend column completely.",
          "Tally each vendor once if it satisfies either condition.",
          "Reply with the tally.",
        ],
        xp: 135,
        minutes: 35,
      },
      {
        id: "GOV-606-L4",
        idx: 4,
        title: "Capstone: Aldergate Under the Clock",
        brief: "Stand up the program for a synthetic mid-size fintech: chain the board minutes through the disclosure rubric to the filing deadline.",
        theory: [
          {
            type: "p",
            text: "The capstone compresses the whole course into one live incident for a synthetic mid-size fintech. An exfiltration is confirmed on a Saturday night; the board makes its materiality determination the following Friday; the program has to convert that determination into a filing date, a ratified decision and a single public voice — while the vendor tiering and the quantified exposure refresh in the background. The deliverable is the date the clock forces on you.",
          },
          {
            type: "code",
            lang: "text",
            caption: "incident log and board minutes — Aldergate Bank (lab)",
            code: `2025-03-01 21:40   exfiltration confirmed by the IR lead (discovery)
2025-03-07 16:20   board minutes item 7: materiality determination made and minuted
calendar note      no market holidays fall in the window; the determination fell on a Friday`,
          },
          {
            type: "code",
            lang: "text",
            caption: "program charter — disclosure gate (lab)",
            code: `filing        Form 8-K Item 1.05 — within four business days of the materiality determination
ratification  the board must ratify the filing decision on or before the filing date
voice         general counsel owns the wording; the CISO owns the facts
exposure      the FAIR model is refreshed with the incident and the delta goes to the board`,
          },
          {
            type: "table",
            head: ["Capstone decision", "Derived from", "Rule"],
            rows: [
              ["disclosure timing", "the materiality determination date", "the deadline is computed from the rule, never negotiated with the calendar"],
              ["vendor tiering", "production access and data custody", "spend never enters the tiering rule"],
              ["quantified exposure", "the FAIR model refreshed after the incident", "the board sees the delta, not only the total"],
            ],
          },
          {
            type: "p",
            text: "Crisis governance is a cadence, not a mood. The board bridge convenes on a fixed rhythm with a decision log that records who decided what and when; the business hears one voice; the filing facts are owned by named roles. The materiality memo, counsel's sign-off and the board minute reference ship as one package, because the reviewer of the disclosure — and there will be one — reads all three together.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The clock is public",
            text: "The four-business-day rule is the one deadline in an incident with a statutory definition. Discovery dates are debatable; the determination date is minuted. The filing date is arithmetic from the minute item — which is exactly why the minutes are part of the security program's evidence chain.",
          },
          {
            type: "list",
            items: [
              "the materiality memo with its reasoning, dated and signed",
              "counsel's sign-off on the wording of the item",
              "the board minute reference for the ratification",
              "the refreshed FAIR model attached to the board pack",
            ],
          },
        ],
        task: {
          prompt:
            "Chain the minutes artifact through the disclosure rubric in this lesson's theory: compute the date by which the Form 8-K must be filed, counting four business days from the materiality determination. Reply with the date in YYYY-MM-DD form.",
          format: "a date in YYYY-MM-DD form.",
          example: "for a determination on a different Friday you might reply 2025-04-10",
        },
        answer: {
          type: "input",
          accepted: ["2025-03-13"],
          explain:
            "The determination was minuted on Friday 2025-03-07. Four business days run Monday the 10th, Tuesday the 11th, Wednesday the 12th and Thursday the 13th, with no market holidays in the window, so the filing deadline is 2025-03-13 — and the board ratification has to land on or before that date.",
        },
        hints: [
          "Start counting from the day after the determination date — the clock is business days, so the weekend drops out.",
          "The determination fell on a Friday; count four business days from the following Monday.",
          "The four days land mid-month; format the result with the year first, then month, then day.",
        ],
        guidewalk: [
          "Locate the determination date in the minutes artifact.",
          "Count four business days forward, excluding the weekend and honoring the no-holiday note.",
          "Convert the landing day into a calendar date.",
          "Reply in YYYY-MM-DD form.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "GOV-606 Certification Check",
      questions: [
        {
          q: "In FAIR-style modeling, annualized expected loss is...",
          options: [
            "Frequency times expected magnitude",
            "Magnitude divided by incident count",
            "The worst case times a quarter",
            "Controls count times spend",
          ],
        },
        {
          q: "In the Three Lines Model, the second line...",
          options: [
            "Owns and operates controls inside the business",
            "Designs and governs the control framework",
            "Provides external audit assurance",
            "Sets the marketing budget",
          ],
        },
        {
          q: "A leading security metric is one that...",
          options: [
            "Counts incidents after they happen",
            "Reports uptime percentages",
            "Moves before the incident it predicts",
            "Measures ticket volume",
          ],
        },
        {
          q: "The SEC cyber disclosure clock starts...",
          options: [
            "At first detection of the incident",
            "When the materiality determination is made, running four business days",
            "At the end of the quarter",
            "When law enforcement closes the case",
          ],
        },
        {
          q: "Vendor tiering under the taught rule keys on...",
          options: [
            "Annual spend",
            "Headcount",
            "Contract length",
            "Production access and data custody",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "Fold the magnitude branches, then multiply by annual frequency; frequency times expected magnitude is the whole formula." },
        { idx: 1, why: "The second line designs and governes; the first line operates, the third assures — grading your own homework is the failure mode." },
        { idx: 2, why: "Leading metrics move first: patch latency and control pass rates predict incidents; counts of past incidents are history." },
        { idx: 1, why: "The trigger is the materiality determination, not discovery; from that minute the filing is due within four business days." },
        { idx: 3, why: "Access and custody define blast radius; the highest-billing vendor with no access is a lower tier than the key-holding SaaS." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
