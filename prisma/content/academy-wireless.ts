/**
 * Wireless & Physical path — seed courses (WRL-201, WRL-202, WRL-203).
 *
 * Authoring contract for every lesson below:
 *  - The task answer is DERIVED by applying the taught method to data supplied inside the
 *    task prompt (beacon/survey excerpts, facility briefs, manifest fragments). The accepted
 *    string never appears verbatim in that lesson's theory, hints, guidewalk or task text.
 *  - All targets are synthetic (10.10.10.0/24, trainlab.example, com.trainlab.*) and every
 *    technique is taught conceptually inside an authorized-lab frame — no operational recipes.
 */
import type { CourseSeed } from "./types";

export const WIRELESS_COURSES: CourseSeed[] = [
  {
    slug: "WRL-201",
    code: "WRL-201",
    title: "Wireless Attacks: WiFi & RF",
    level: "medium",
    summary:
      "How wireless breaks: 802.11 frames, bands and channels, the four-way WPA handshake, the classic attack taxonomy from evil twins to PMKID grabs, and the capture-to-crack workflow — then out past WiFi into BLE and the ISM bands.",
    hours: 5,
    lessons: [
      {
        id: "WRL-201-L1",
        idx: 1,
        title: "The Air Is the Network: 802.11 Anatomy",
        brief: "Read a beacon line and derive the band, the channel and the security posture of a BSS.",
        theory: [
          {
            type: "p",
            text: "WiFi is a shared-medium radio network, and every wireless attack starts as an exercise in reading the air correctly. 802.11 traffic arrives as **frames** in three families. **Management frames** run the association machinery: beacons (the AP's announcement, fired roughly ten times per second), probe requests and responses, authentication and association exchanges, and deauthentication notices. **Control frames** arbitrate who may speak next — acknowledgements, RTS/CTS handshakes, power-save polls. **Data frames** carry the actual payload, encrypted under WPA. A single beacon line names the **BSSID** (the AP radio's MAC address), the SSID, the supported rates and the RSN element declaring the cipher suite — one line is a whole reconnaissance report.",
          },
          {
            type: "table",
            head: ["Frame family", "Members", "What an attacker reads from it"],
            rows: [
              ["Management", "beacon, probe req/resp, assoc req/resp, deauth", "SSID, channel plan, cipher suite, and who just got kicked off"],
              ["Control", "ACK, RTS/CTS, PS-Poll", "medium timing and hidden-node topology"],
              ["Data", "QoS data frames", "the encrypted payload — and its absence in captures that only saw management"],
            ],
          },
          {
            type: "p",
            text: "Bands and channel arithmetic. The 2.4 GHz ISM band is chopped into channels numbered 1 through 13 depending on region, each roughly 20 MHz wide but spaced only 5 MHz apart — which is why just three of them coexist without overlap in most regions. The 5 GHz band numbers its OFDM channels from 36 upward in steps of four, with radar-detection pauses (DFS) mandatory across the middle range. The 6 GHz expansion (WiFi 6E) adds a thousand-plus megahertz of clean spectrum on top. None of these numbers are magic: channel numbering is pure arithmetic on the center frequency, and an auditor who internalizes the formulas reads any survey line without a lookup table.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Channel arithmetic every auditor runs mentally",
            code: `2.4 GHz:  channel = (frequency − 2407) / 5   →  2437 MHz = channel 6
5 GHz:   channel = (frequency − 5000) / 5   →  5180 MHz = channel 36
6 GHz:   channel = (frequency − 5950) / 5   →  5955 MHz = channel 1`,
          },
          {
            type: "p",
            text: "The WPA handshake. The passphrase you type is never the key used on air: the PSK is stretched into a **PMK** by PBKDF2-HMAC-SHA1 with 4,096 iterations, salted with the SSID — precomputed tables built for one SSID are worthless against another. The **four-way handshake** then mints a fresh, per-client **PTK** from the PMK, both parties' MAC addresses and two nonces. Message 1 carries the AP's ANonce. Message 2 returns the client's SNonce wrapped with a MIC — proof of PMK possession without ever transmitting the PMK itself. Message 3, encrypted under a PTK-derived key, installs the group key. Message 4 confirms, and the data starts flowing. No completed handshake means no PTK — and nothing for an offline verifier to check.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Why auditors fixate on this exchange",
            text: "Every WPA2-PSK engagement narrative has one of two shapes: witness a client's full exchange and verify passphrase guesses offline, or capture a PMKID at association so no client is needed at all — Lesson 2 takes the second path.",
          },
        ],
        task: {
          prompt:
            "A sanctioned site survey of the trainlab.example floor produces this beacon line from a monitor-mode capture: BEACON, BSSID 9C:0F:2B:0A:5B:C1, SSID 'trainlab-guest', freq 5745 MHz, width 20 MHz, RSN CCMP/PSK. Using the taught channel arithmetic, derive which channel number this BSS is operating on.",
          format: "A single integer — the channel number.",
          example: "if the line had read 5240 MHz you would submit 48",
        },
        answer: {
          type: "input",
          accepted: ["149"],
          explain:
            "The center frequency sits high in the 5 GHz band, so the 5 GHz formula applies: (5745 − 5000) / 5 = 149 — an upper-band channel with no radar-detection pauses, which is also why an impostor AP loves to park there.",
        },
        hints: [
          "Classify the band first: the center frequency in the capture line sits far above anything the 2.4 GHz ISM band can legally offer.",
          "For that band, the channel number is pure arithmetic on the center frequency — subtract the taught base, then divide by the megahertz-per-channel step.",
          "Apply the formula to the number in the beacon line; the quotient lands in the upper region of the band, where no radar-detection pauses are required.",
        ],
        guidewalk: [
          "Read the center frequency from the beacon line and classify its band.",
          "Apply that band's channel formula — subtract the base frequency, divide by the step.",
          "Submit the resulting channel number.",
        ],
        xp: 90,
        minutes: 25,
      },
      {
        id: "WRL-201-L2",
        idx: 2,
        title: "The WiFi Attack Taxonomy and the Kit Behind It",
        brief: "Triage a survey excerpt and separate the venue's real radios from impostor access points.",
        theory: [
          {
            type: "p",
            text: "Wireless attacks sort into two families: **credential and association attacks**, which lure a station onto infrastructure the attacker controls, and **availability attacks**, which break sessions the station already trusts. The flagship of the first family is the **evil twin** — a rogue access point broadcasting the venue's SSID, usually with a captive portal that harvests the credentials users believe they are typing into the venue's own page. Its karma-style cousin answers every probe request with a matching 'yes, that's me', so a client's preferred-network list betrays it without a single beacon being sent.",
          },
          {
            type: "list",
            items: [
              "Evil twin plus captive portal — the credential harvest; the tells are a BSSID hardware prefix foreign to the venue register, an odd channel choice, and a portal certificate that will not validate",
              "Deauthentication abuse — management frames carry no authentication in legacy WiFi, so anyone may forge the AP's 'you are done here' notice to a client; 802.11w Protected Management Frames signs unicast management traffic and shrinks this surface",
              "PMKID capture — the association exchange itself carries a keyed identifier of the PMK, so an auditor can verify passphrase guesses offline without ever witnessing a client's four-way exchange",
              "Captive-portal abuse — open networks with web gating: portal phishing and tunnel-style bypasses, taught here only against the synthetic floor",
            ],
          },
          {
            type: "p",
            text: "The kit, conceptually. A survey runs from a monitor-mode capture that hops channels and builds a live table of every BSS in range — BSSID, channel, signal, cipher. Handshake and PMKID collection tools (the hcxtools family) write what they grab into one verifiable capture format. Cracking front-ends (hashcat-style) run dictionaries, rule mutations and masks against that format; orchestrators (wifite-style) chain the whole loop for the operator. In this course every piece of that kit runs only against the synthetic 10.10.10.0/24 trainlab.example estate — the tools are named so reports read like reality, the targets never are.",
          },
          {
            type: "table",
            head: ["Attack", "Signature on air", "Control that defeats it"],
            rows: [
              ["Evil twin", "the venue SSID present on BSSIDs whose hardware prefix is foreign to the register", "certificate-validated 802.1X plus a client that never auto-joins open portals"],
              ["Deauth flood", "bursts of management frames carrying a spoofed source", "PMF on unicast management; controller-side anomaly alerts"],
              ["PMKID grab", "association exchanges with no follow-on data frames", "long random passphrases or SAE, which has no offline verification path"],
              ["Captive-portal phishing", "an open network plus a login page the venue never owned", "auto-connect discipline and validated TLS on the real portal"],
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "No drive-bys",
            text: "Collecting one beacon on a network outside your written scope is unlawful interception in most jurisdictions. The trainlab.example floor exists so every exercise in this course stays synthetic, sanctioned and boring to a prosecutor.",
          },
        ],
        task: {
          prompt:
            "The infrastructure register for the synthetic trainlab.example floor states that every legitimate access point serving SSID 'trainlab-guest' carries a BSSID whose hardware prefix is 9C:0F:2B. Your sanctioned survey excerpt lists every BSS observed for that SSID:\n\n9C:0F:2B:11:22:33  ch 48  -42 dBm  WPA2/CCMP\n9C:0F:2B:44:55:66  ch 44  -45 dBm  WPA2/CCMP\nB4:E1:C4:0A:7F:2E  ch 11  -38 dBm  WPA2/CCMP\nB4:E1:C4:3B:91:08  ch 11  -39 dBm  OPEN+portal\nAC:DE:48:1D:C9:50  ch 1   -52 dBm  WPA2/CCMP\nAC:DE:48:2E:73:BB  ch 2   -55 dBm  WPA2/CCMP\n8C:55:A1:04:D8:17  ch 6   -47 dBm  WPA2/CCMP\n8C:55:A1:9B:26:EA  ch 6   -48 dBm  OPEN+portal\nB4:E1:C4:5D:02:9A  ch 11  -37 dBm  OPEN+portal\nAC:DE:48:3F:80:44  ch 3   -50 dBm  WPA2/CCMP\n8C:55:A1:C7:31:5E  ch 9   -46 dBm  WPA2/CCMP\nB4:E1:C4:88:9A:0D  ch 11  -36 dBm  OPEN+portal\nAC:DE:48:5B:19:77  ch 5   -53 dBm  WPA2/CCMP\n8C:55:A1:E2:60:3F  ch 9   -44 dBm  WPA2/CCMP\nB4:E1:C4:2C:74:11  ch 11  -35 dBm  OPEN+portal\nAC:DE:48:6D:92:27  ch 3   -51 dBm  WPA2/CCMP\n\nApplying the taught first-pass triage — hardware prefix versus the venue register — how many of these BSS entries are NOT attributable to the venue's own radios?",
          format: "A single integer count of entries.",
          example: "if seven rows failed the prefix test you would submit 7",
        },
        answer: {
          type: "input",
          accepted: ["14"],
          explain:
            "Only the two 9C:0F:2B rows belong to the venue's register; every other BSS advertises the venue SSID from hardware the venue never bought — the classic evil-twin outbreak signature, and exactly what the first-pass triage counts.",
        },
        hints: [
          "The register hands you one hard fact: the venue's own radios always share a fixed three-octet hardware prefix.",
          "Work the table row by row asking a single question — do the leading octets of the BSSID match that prefix?",
          "Count the rows that fail the prefix match; that count is what the triage method reports as impostors.",
        ],
        guidewalk: [
          "Write the registered hardware prefix at the top of the survey excerpt.",
          "Scan each row's leading BSSID octets and mark the mismatches.",
          "Total the mismatches and submit that count.",
        ],
        xp: 100,
        minutes: 30,
      },
      {
        id: "WRL-201-L3",
        idx: 3,
        title: "Capture to Crack: The Offline Workflow and the ISM Frontier",
        brief: "Estimate an offline verification job with keyspace arithmetic, and map RF abuse past WiFi into BLE and the ISM bands.",
        theory: [
          {
            type: "p",
            text: "Why offline verification works at all: WPA2-PSK authenticates with a keyed hash, not a live challenge the AP scores in real time. Anyone holding a capture — a full four-way exchange or a clientless PMKID — can test passphrase guesses on their own hardware at their own pace. The only defense is entropy: a long random passphrase moves the job from minutes to geological time, which is exactly why 'weak PSK' is a reportable finding all by itself.",
          },
          {
            type: "p",
            text: "The stretch that makes tables worthless: the passphrase becomes the PMK through PBKDF2-HMAC-SHA1 — 4,096 iterations, salted with the SSID. Two networks with identical passphrases but different SSIDs hold different PMKs, so 'just reuse the precomputed table' dies the moment an SSID is not the default the table was built for. Auditors care because it forces honest keyspace arithmetic instead of wishful shortcuts.",
          },
          {
            type: "list",
            items: [
              "Capture: a full client exchange or a clientless PMKID, from the synthetic floor",
              "Verify: the capture tool confirms a MIC is present so the file is actually verifiable",
              "Convert: handshakes and PMKIDs land in one combined, tool-agnostic format",
              "Crack: dictionary first, then rule mutations, then structured masks",
              "Report: the PSK's weakness is the finding, with the runtime estimate as evidence",
            ],
          },
          {
            type: "p",
            text: "The rules-and-masks mindset. Dictionaries are wordlists; **rules** mutate each entry (capitalize, append digits, glue symbols — the best64-style set is the canonical example); **masks** encode structure directly (?u?l?l?l?d?d reads as capital, three lowercase, two digits). Keyspace arithmetic ties it together: candidates equal base words times per-word variants, and runtime equals candidates divided by rig rate. The arithmetic is linear and honest, so you can commit or walk away before burning a single watt-hour of lab time.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Keyspace arithmetic — run it before the rig",
            code: `wordlist:            250 base words
rule:                append 2 digits  →  100 variants per word
keyspace:            250 × 100 = 25,000 candidates
rig rate:            1,000 candidates / second
honest estimate:     25 seconds`,
          },
          {
            type: "p",
            text: "Past WiFi, the same 2.4 GHz ISM band hosts **BLE**: advertising bursts, GATT profiles for locks, sensors and wearables, and pairing associations that range from out-of-band-verified down to **Just Works** — the association model that gives no man-in-the-middle protection at all. Below WiFi's frequencies, sub-GHz ISM slices carry alarms, gate openers and keyless remotes: fixed-code signals replay verbatim, while rolling-code schemes (the KeeLoq family) invalidate naive replays. Flipper-style multi-protocol handhelds read LF RFID at 125 kHz, NFC at 13.56 MHz and infrared remotes — one pocket-sized device for every legacy radio sin. The audit lesson is uniform: unauthenticated legacy RF is a replay surface, and the remediation always arrives as modern cryptography.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Estimate first, never replay",
            text: "The sub-GHz and badge concepts in this course are descriptions of why legacy RF fails, not runbooks for making it fail on real hardware. Every demonstration lives inside the sanctioned trainlab.example estate.",
          },
        ],
        task: {
          prompt:
            "A sanctioned verification audit holds a capture from the trainlab.example floor. The plan: a starting wordlist of 350 base words, and a rule-style mutation that appends every three-digit combination (000 through 999) to each word. The lab rig verifies candidates at 2,000 per second. Using the taught keyspace arithmetic, how many seconds will the complete run take?",
          format: "A single integer number of seconds.",
          example: "if the arithmetic produced 200 seconds you would submit 200",
        },
        answer: {
          type: "input",
          accepted: ["175"],
          explain:
            "The rule creates a thousand variants per base word, so the keyspace is 350 × 1,000 = 350,000 candidates; at 2,000 candidates per second the run finishes in 175 seconds — minutes, not hours, which is precisely what makes this a reportable weak-passphrase finding.",
        },
        hints: [
          "Start from the taught identity: total candidates equal base words multiplied by the variants each word spawns.",
          "Appending every three-digit combination means a thousand variants per word — count the trailing zeros carefully.",
          "Divide the candidate total by the rig's per-second verification rate; the unit you are left holding is the answer's unit.",
        ],
        guidewalk: [
          "Multiply the wordlist size by the number of variants the rule creates per word.",
          "Divide the candidate total by the rig's verification rate.",
          "Submit the resulting runtime in seconds.",
        ],
        xp: 110,
        minutes: 35,
      },
      {
        id: "WRL-201-L4",
        idx: 4,
        title: "Capstone: Read the Air Like an Auditor",
        brief: "Pull band, channel and handshake state out of one capture excerpt and report the derived value.",
        theory: [
          {
            type: "p",
            text: "A wireless audit excerpt reads in three stacked layers: the radio layer (frequency → band → channel), the infrastructure layer (does this BSSID belong to the venue's register), and the cryptographic layer (did the key exchange complete). Findings come from reading all three in one pass — juniors stop at layer one, which is why their reports miss half the story.",
          },
          {
            type: "list",
            items: [
              "Complete — all four messages with the final confirmation observed; the exchange is verifiable offline",
              "Stalled before message two — the client never answered; the capture started late or the client died",
              "Stalled before message three — the AP rejected the client's proof; a cipher or MIC mismatch",
              "Stalled before the final message — the AP retransmits its key-install message and the client never confirms; the exchange is not offline-verifiable",
            ],
          },
          {
            type: "p",
            text: "Retransmission is the tell: an AP that repeats its third message twice is evidence the supplicant went silent — not that a new exchange began, since a fresh exchange would carry a fresh ANonce. Incomplete captures are the number-one triage finding on wireless audits: a junior grabs the file, the tool refuses it, and nobody checks why until the state model is applied. The auditor's excerpt-reading order is fixed: band and channel, ownership of the BSSID, then the state of the exchange.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A complete exchange, annotated the auditor's way",
            code: `09:41:02  BEACON   BSSID 9C:0F:2B:0A:5B:C1   freq 5180 MHz   RSN CCMP/PSK
09:41:04  EAPOL M1  AP → client     (ANonce, no MIC)
09:41:04  EAPOL M2  client → AP      (SNonce, MIC)
09:41:04  EAPOL M3  AP → client      (group key, MIC)
09:41:05  EAPOL M4  client → AP      (MIC)
→ complete state; channel 36 by the 5 GHz formula`,
          },
          {
            type: "callout",
            tone: "info",
            title: "The finding writes itself",
            text: "One excerpt yields: the channel, whether the BSSID matches the register, and whether the exchange is usable. Signal, reproduction, impact, fix — exactly like a web finding, only the medium is radio.",
          },
        ],
        task: {
          prompt:
            "Final audit excerpt from the trainlab.example floor: 09:41:07 BEACON, BSSID 9C:0F:2B:0A:5B:C1, SSID 'trainlab-guest', freq 5805 MHz, width 20 MHz, RSN CCMP/PSK — 09:41:09 ASSOC_REQ, client 44:1E:A1:0C:9F:38, PMKID present — 09:41:09 EAPOL M1, AP → client (ANonce, no MIC) — 09:41:09 EAPOL M2, client → AP (SNonce, MIC) — 09:41:09 EAPOL M3, AP → client (group key, MIC) — 09:41:10 EAPOL M3 retransmit — 09:41:11 EAPOL M3 retransmit — no further messages observed. Two readings are required: the handshake state, and the channel the stalled exchange ran on. Submit only the channel number.",
          format: "A single integer channel number.",
          example: "if the beacon had read 5240 MHz you would submit 48",
        },
        answer: {
          type: "input",
          accepted: ["161"],
          explain:
            "The center frequency maps through the 5 GHz formula to channel 161 — an upper-band slot an impostor can use without radar-detection pauses. The EAPOL trace shows the exchange stalling before the final confirmation message (the third message retransmits, no confirmation follows), so the capture is not offline-verifiable — but the submission asked for the channel the stalled exchange ran on.",
        },
        hints: [
          "Two independent readings live in that excerpt: the radio-layer number, and the point where the key exchange froze.",
          "For the radio layer, apply the arithmetic rule for the band the beacon's frequency belongs to.",
          "The repeated third message with no closing confirmation gives you the state — but the submission only asks for the channel the exchange ran on.",
        ],
        guidewalk: [
          "Take the beacon's center frequency and classify its band.",
          "Apply that band's channel formula to the frequency.",
          "Note the stalled handshake state for the report, and submit the channel number.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WRL-201 Certification Check",
      questions: [
        {
          q: "Which 802.11 frame family carries beacons, probe requests and deauthentication notices?",
          options: ["Control frames", "Management frames", "Data frames", "Extension frames"],
        },
        {
          q: "In the WPA four-way handshake, what does the client contribute to the PTK derivation?",
          options: ["The AP's ANonce", "The group key (GTK)", "Its own SNonce plus a MIC over message one", "The PMKID hash"],
        },
        {
          q: "What does enabling Protected Management Frames (802.11w) primarily change?",
          options: [
            "It encrypts beacon payloads",
            "It authenticates deauthentication and disassociation frames so they cannot be freely forged",
            "It replaces the four-way handshake with SAE",
            "It hides the SSID from surveys",
          ],
        },
        {
          q: "Why is a PMKID grab called clientless?",
          options: [
            "The AP itself discloses a keyed PMK identifier during association, so no victim client's exchange is needed for offline verification",
            "It cracks passphrases without any capture at all",
            "It works only against WPA3-SAE networks",
            "It requires a cabled connection to the access point",
          ],
        },
        {
          q: "Which BLE association model gives no protection against a man-in-the-middle during pairing?",
          options: ["Passkey entry", "Out of band", "Just Works", "Numeric comparison"],
        },
      ],
      answers: [
        { idx: 1, why: "Beacons, probes, association and deauthentication all belong to the management family — the machinery that maintains or breaks the association state." },
        { idx: 2, why: "The PTK derives from the PMK, both MAC addresses and the two nonces; the client's nonce travels in message two, wrapped in the MIC that proves PMK possession." },
        { idx: 1, why: "PMF adds integrity protection to management frames, so forged deauthentication and disassociation no longer work against protected unicast traffic." },
        { idx: 0, why: "The AP discloses a keyed PMK identifier during association, so an auditor can verify passphrase guesses offline without ever seeing a client's exchange." },
        { idx: 2, why: "Just Works performs no authenticated exchange of verification data, so an active attacker can pair undetected." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WRL-202",
    code: "WRL-202",
    title: "Physical & Hardware Attacks: HID, Badges, Locks",
    level: "medium",
    summary:
      "The attack surface that starts at the loading dock: mapping facilities, coverage and choke points; keystroke-injection hardware and its hard limits; badge technologies from analog stripes to DESFire; and the social vectors — tailgating, cloning, dropped dongles — that open the door.",
    hours: 4,
    lessons: [
      {
        id: "WRL-202-L1",
        idx: 1,
        title: "Mapping the Physical Attack Surface",
        brief: "Turn raw walkthrough notes into a map of watched and unwatched entry points.",
        theory: [
          {
            type: "p",
            text: "A physical engagement is the same kill chain with different physics: reconnaissance is a site plan and a walk around the block, initial access is a door, persistence is a device taped under a desk, and actions on objectives is a network jack in an empty meeting room. The auditor's method is to enumerate every **opening** — doors, dock bays, grade-level windows, roof hatches — and then classify who is watching each one. Coverage, not obstruction, is what you are mapping: a locked door nobody watches is a schedule constraint, not a control.",
          },
          {
            type: "table",
            head: ["Surface element", "What it leaks", "The control that should exist"],
            rows: [
              ["Entry doors and turnstiles", "badge discipline, tailgating culture", "anti-tailgate sensors, a challenge culture at reception"],
              ["Loading docks", "delivery-window gaps, unescorted couriers", "scheduled and escorted deliveries, dock doors logged"],
              ["CCTV", "field-of-view dead zones, short retention", "a coverage review tied to the opening inventory"],
              ["Desks and printers", "credentials on paper, unlocked screens", "clean-desk sweeps, short screen-lock timeouts"],
              ["Meeting rooms and network jacks", "unauthenticated LAN drops", "network access control, unused ports shut down"],
              ["Dumpsters", "discarded documents and hardware", "locked bins, a shredding policy that is actually followed"],
            ],
          },
          {
            type: "p",
            text: "Guards and cameras are the two coverage systems, and they overlap: an opening inside a camera's field of view may also sit within a guard's line of sight from the desk. The taught counting method is set arithmetic — union the camera set and the guard set without double-counting their intersection, then subtract from the total openings. What remains is the **unwatched set**: the openings an engagement plans around first, because nobody needs a pretext where nobody is looking. Every physical finding in this course starts from that set.",
          },
          {
            type: "list",
            items: [
              "Count openings honestly — doors, dock bays, hatches, windows at grade",
              "Mark each with camera coverage, guard line of sight, both, or neither",
              "Union the two coverage sets, subtracting the overlap once",
              "The unwatched remainder is the first line of every physical finding you will write",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Authorization is per-building paper",
            text: "A physical engagement needs site authorization naming the building, floors and time windows. The synthetic trainlab HQ exercises simulate every walkthrough in this course — a real facility without that letter is trespassing, not testing.",
          },
        ],
        task: {
          prompt:
            "A sanctioned walkthrough of the synthetic trainlab HQ produced these notes: the perimeter presents 30 openings (doors, dock bays, grade-level windows); 12 openings fall inside a camera's field of view; 6 openings sit within a guard's direct line of sight from the reception desk; and 6 of the camera-covered openings are ALSO within the guard's line of sight. Using the taught coverage-union method, how many openings have neither camera nor guard coverage — the unwatched set?",
          format: "A single integer count of openings.",
          example: "if 9 openings were unwatched you would submit 9",
        },
        answer: {
          type: "input",
          accepted: ["18"],
          explain:
            "The union of watched openings is 12 + 6 − 6 = 12, so of the 30 openings exactly 18 sit outside both coverage systems — the set the taught method isolates before any vector is chosen.",
        },
        hints: [
          "Two coverage lists overlap in the notes: one dock bay can sit in the camera list and the guard-sight list at the same time.",
          "Combine the lists the taught way — add the two sizes, then subtract the overlap so shared openings are not counted twice.",
          "Subtract the combined coverage from the opening total; whatever survives is the unwatched set the method reports.",
        ],
        guidewalk: [
          "List the three counts from the notes: total openings, camera-covered, guard-visible.",
          "Add the camera and guard counts and subtract the shared overlap once.",
          "Subtract that union from the total and submit the unwatched remainder.",
        ],
        xp: 90,
        minutes: 25,
      },
      {
        id: "WRL-202-L2",
        idx: 2,
        title: "HID Injection: The Keystroke Payload Model",
        brief: "Reason about what a keystroke-injection dongle can and cannot reach on a workstation.",
        theory: [
          {
            type: "p",
            text: "A keystroke-injection device — the rubber-ducky class of dongle, an O.MG-style cable, or a multi-protocol handheld such as a Flipper Zero acting as a keyboard — abuses the oldest trust relationship in computing: the operating system believes what a keyboard types. Plug it in and it enumerates as a Human Interface Device; no driver hunt, no exploit, no vulnerability in the classical sense. The 'attack' is that scripted typing at machine speed is indistinguishable from you at your most caffeinated.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A deliberately boring lab payload — the lesson is the trust model",
            code: `DELAY 3000              // enumeration + session settle
GUI r                   // open the Run dialog
STRING calc             // the lab payload: open calculator
ENTER
DELAY 500
ALT F4                  // close the window — nothing left in recent lists`,
          },
          {
            type: "list",
            items: [
              "Type anything a seated user could type: URLs, dialog answers, hotkeys, terminal lines",
              "Open a terminal or any application reachable from a keyboard shortcut",
              "Act on whatever window holds focus, at speeds no human sustains",
              "Run for as long as the session stays unlocked and unattended",
            ],
          },
          {
            type: "list",
            items: [
              "See the screen: the device is blind, which is why every script is built from fixed delays",
              "Defeat a locked login: there is nothing to type and no screen to read",
              "Read files or memory by itself: keystrokes only steer software that already runs",
              "Confirm success: the dongle never knows whether its commands landed",
            ],
          },
          {
            type: "p",
            text: "Blind operation makes timing the whole game: every step is a fixed wait so the next keystroke lands in the intended window; a dialog that opens slowly turns the script into gibberish in the wrong field. That timing budget is what the taught model quantifies — a payload is a settle delay plus a typing run at the firmware's character-rate ceiling, and the sum tells you whether an unattended session is even long enough to be worth the engagement's risk. If the screen auto-locks sooner than the payload finishes, the script dies mid-line and the finding writes itself.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The defense stack is boring and effective",
            text: "Short screen-lock timeouts, USB ports restricted to charging or whitelisted devices, and endpoint alerts on any new human-interface device with an unfamiliar hardware identity — together they shrink the window the timing model exploits.",
          },
        ],
        task: {
          prompt:
            "A lab dongle at trainlab HQ is scripted to wait a fixed 60-second enumeration-and-settle delay, then type a 2,700-character GUI-automation script into the unlocked session. Its firmware caps typing at 60 characters per second. Using the taught timing model, what is the minimum total execution time in seconds from plug to final keystroke?",
          format: "A single integer number of seconds.",
          example: "if the total came to 90 seconds you would submit 90",
        },
        answer: {
          type: "input",
          accepted: ["105"],
          explain:
            "The typing phase needs 2,700 characters divided by 60 per second — 45 seconds — and the fixed settle delay adds its full 60, so the payload cannot complete in under 105 seconds; if the session auto-locks sooner, the script dies mid-line, which is exactly the check the timing model exists to run.",
        },
        hints: [
          "Split the job into its two phases: a fixed settle wait that no tuning shortens, then a typing run bounded by the firmware's ceiling.",
          "The typing phase is a division — total characters over the characters-per-second cap.",
          "Add the fixed settle wait to that quotient and submit the sum as the minimum execution time.",
        ],
        guidewalk: [
          "Divide the script's character count by the firmware's per-second ceiling.",
          "Add the fixed enumeration-and-settle delay to that quotient.",
          "Submit the total as the minimum execution time in seconds.",
        ],
        xp: 100,
        minutes: 30,
      },
      {
        id: "WRL-202-L3",
        idx: 3,
        title: "Badges, Readers, and the Human Choke Point",
        brief: "Rate a badge fleet by cloning risk and recognize the social vectors that bypass readers entirely.",
        theory: [
          {
            type: "p",
            text: "Badge technology is a ladder of cryptography, and cloning risk is exactly the height of the rung you stand on. **Magnetic stripe** cards store analog track data with zero protection — a reader and a writer is a complete cloning kit. **LF proximity cards** at 125 kHz broadcast a fixed read-only ID with no challenge-response: anything that can energize the card at a few centimeters can copy its identity and replay it forever. Neither technology ever had a security boundary to break — the ID *is* the credential.",
          },
          {
            type: "p",
            text: "The 13.56 MHz contactless family splits hard by generation: **MIFARE Classic** protects its sectors with a proprietary cipher whose random number generator was weak enough that offline key recovery became practical — the canonical 'cheap clone' credential. **DESFire EV2/EV3** and Seos-class credentials run modern cryptography with diversified keys, so a naive UID copy fails their challenge-response handshake. The read-only ID was never the security boundary; the crypto behind it is.",
          },
          {
            type: "table",
            head: ["Credential", "Read band", "Cryptography", "Cheap-clone verdict"],
            rows: [
              ["Magnetic stripe", "none (contact)", "none", "trivial — copy the track"],
              ["LF prox card", "125 kHz", "none — fixed ID broadcast", "trivial — read and replay"],
              ["MIFARE Classic", "13.56 MHz", "weak proprietary cipher", "practical offline key recovery"],
              ["DESFire EV3 / Seos-class", "13.56 MHz", "modern cipher, diversified keys", "resists cheap cloning"],
            ],
          },
          {
            type: "p",
            text: "Reader wiring has its own history: legacy **Wiegand** links carry badge numbers to the access panel unauthenticated over copper — an interceptable, replayable protocol — while **OSDP** over RS-485 adds an authenticated secure channel between reader and panel, the upgrade every audit recommends. The classic 26-bit Wiegand layout (facility code, card number, parity) is public knowledge, which is why unguarded doors fed by legacy wiring show up in physical reports year after year.",
          },
          {
            type: "p",
            text: "The human choke point: **tailgating** — following someone through a badge door with no credential of your own — and **piggybacking**, where the badge holder knowingly lets you pass. Turnstile anti-tailgate sensors shrink the first; escort policies and a lobby challenge culture shrink the second. The courier pretext at a loading dock is the third variant: nobody badges through a freight door because couriers are expected, which is exactly why docks lead the vector cards in the capstone.",
          },
          {
            type: "callout",
            tone: "info",
            title: "The audit question",
            text: "It is never just 'can this badge be cloned' — it is 'does a cloned badge plus a confident walk clear the lobby without a challenge'. The credential and the culture fail together, so the finding must name both.",
          },
        ],
        task: {
          prompt:
            "A sanctioned badge audit at trainlab HQ inventories 31 door credentials: 9 are LF proximity cards, 5 are magnetic-stripe cards, 7 are MIFARE Classic credentials, and the remainder are DESFire EV3. Applying the taught cloning-risk model — credentials whose cryptography is absent or broken clone with cheap hardware — how many of the 31 are clone-cheap?",
          format: "A single integer number of credentials.",
          example: "if the model flagged 15 you would submit 15",
        },
        answer: {
          type: "input",
          accepted: ["21"],
          explain:
            "The LF, stripe and Classic families all fail the cryptography bar: 9 + 5 + 7 = 21 of the 31 credentials clone with cheap hardware — a finding that puts most of the fleet on the migration list toward DESFire-class credentials.",
        },
        hints: [
          "Judge each credential family against the taught cryptography bar — analog stripes and fixed-ID broadcasts fail it by definition.",
          "Exactly one family in this inventory carries modern cryptography strong enough to survive the test.",
          "Sum the counts of every family that fails the bar and submit that total.",
        ],
        guidewalk: [
          "Classify each credential family in the inventory against the cloning-risk table.",
          "Keep only the families with absent or broken cryptography.",
          "Add those counts together and submit the sum.",
        ],
        xp: 110,
        minutes: 35,
      },
      {
        id: "WRL-202-L4",
        idx: 4,
        title: "Capstone: Choose the Physical Vector",
        brief: "Score competing physical vectors against a facility brief and commit to the winner's number.",
        theory: [
          {
            type: "p",
            text: "Physical engagements pick one first move, and the taught selection model is a product of three scores: **reach** (how deep into the estate the vector gets you), **simplicity** (the odds it works first try with pocket-scale gear) and **stealth** (the odds nobody notices during the window) — each scored 1 to 10. It multiplies rather than adds for a reason: a vector scoring near zero on any axis is worthless no matter how brilliant the other two are — an alarmed roof hatch with reach 10 and stealth 1 is a police report, not an engagement.",
          },
          {
            type: "list",
            items: [
              "Freight-dock entry during delivery windows — couriers are expected, nobody badges through",
              "Lobby walk-through on a courier pretext — confidence carries the day",
              "Roof hatch and fire-exit abuse — reach without witnesses, but alarmed hardware",
              "Badge clone plus replay at an unwatched reader from the unwatched set",
              "Tailgating at a turnstile fitted with anti-tailgate sensors",
              "Dropped keystroke dongle in the parking lot — the physical-to-digital bridge",
            ],
          },
          {
            type: "table",
            head: ["Vector card (worked example)", "Reach", "Simplicity", "Stealth", "Product"],
            rows: [
              ["Freight-dock entry", "8", "3", "5", "120"],
              ["Fire-exit route", "9", "2", "2", "36"],
              ["Courier lobby pretext", "6", "7", "7", "294"],
              ["Turnstile tailgate", "3", "8", "9", "216"],
            ],
          },
          {
            type: "p",
            text: "The winner writes itself into the finding: vector, reproduction, impact, and the single control that would have stopped it — an escort policy at the dock, a challenge culture in the lobby, a camera over the unwatched door. That last piece is what separates a physical audit from a stunt: a client cannot fix 'someone got in', but they can fix 'the dock door has no escort policy between the delivery windows'.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "The scoring model is a sanctioned-lab instrument",
            text: "Execute the winning vector against a real facility without signed authorization and you have committed a crime with extra steps. The paperwork is the payload — keep it that way.",
          },
        ],
        task: {
          prompt:
            "The engagement brief for the synthetic trainlab HQ scores four candidate vectors (reach, simplicity, stealth — each 1 to 10): dock-entry during the delivery window scores 7, 4, 3; lobby walk-through on a courier pretext scores 5, 9, 8; roof-hatch route scores 9, 6, 2; freight-elevator piggyback scores 4, 7, 7. Apply the taught reach × simplicity × stealth model: which vector leads the engagement, and what is that vector's total score? Submit only the total score.",
          format: "A single integer total score.",
          example: "if the winning product were 240 you would submit 240",
        },
        answer: {
          type: "input",
          accepted: ["360"],
          explain:
            "The products: dock 7 × 4 × 3 = 84, roof route 9 × 6 × 2 = 108, freight elevator 4 × 7 × 7 = 196 — and the lobby walk-through at 5 × 9 × 8 = 360 leads clearly. The remediation finding writes itself: lobby challenge discipline is the single control that flattens the winning vector.",
        },
        hints: [
          "The model is a product of the three sub-scores — compute it for all four cards before ranking anything.",
          "The highest-reach card is tempting, but terrible stealth multiplies its score down hard.",
          "Submit the winning card's product — reach times simplicity times stealth on the leader.",
        ],
        guidewalk: [
          "Write each vector's three sub-scores into the product formula.",
          "Compute all four products and rank the cards.",
          "Submit the leading card's product as the answer.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WRL-202 Certification Check",
      questions: [
        {
          q: "What is the fundamental limitation of every pure keystroke-injection payload?",
          options: [
            "It cannot type special characters",
            "It requires the user to click a dialog first",
            "It is blind — it cannot read the screen or confirm its commands succeeded",
            "It only functions on Linux workstations",
          ],
        },
        {
          q: "Which credential family is cloneable with cheap hardware specifically because its cryptography is absent or broken?",
          options: ["DESFire EV3 credentials", "LF 125 kHz proximity cards and magnetic stripes", "OSDP-secured smart credentials", "FIDO2 hardware tokens"],
        },
        {
          q: "Tailgating differs from piggybacking in which way?",
          options: [
            "Tailgating slips through behind a badge holder who never consented; piggybacking is being knowingly let in by the badge holder",
            "Tailgating uses a cloned badge; piggybacking uses none",
            "The two are legally identical in every jurisdiction",
            "Tailgating only works at loading docks",
          ],
        },
        {
          q: "What does migrating reader wiring from legacy Wiegand to OSDP mainly buy you?",
          options: [
            "Longer badge read distances",
            "An authenticated secure channel between reader and access panel",
            "Faster door actuation",
            "Encryption of the card's fixed identifier on the card itself",
          ],
        },
        {
          q: "In the taught physical scoring model, why is reach × simplicity × stealth a product and not a sum?",
          options: [
            "Strong performance on one axis can compensate for weakness on another",
            "Any near-zero axis makes the whole vector worthless regardless of its other strengths",
            "Products are simply faster to compute on a walk-through",
            "Regulation requires multiplicative scoring",
          ],
        },
      ],
      answers: [
        { idx: 2, why: "A keystroke device types into whatever holds focus and has no channel back — no screen reading, no confirmation, hence the fixed delays in every script." },
        { idx: 1, why: "Fixed-ID broadcasts and analog stripes carry no challenge-response at all, so a reader plus a writer is a complete cloning kit." },
        { idx: 0, why: "Consent is the divider: the tailgater slips through uninvited behind a badge holder, while the piggybacker is knowingly waved through." },
        { idx: 1, why: "OSDP's value is the authenticated secure channel between reader and panel; Wiegand sends badge data unauthenticated over copper." },
        { idx: 1, why: "A near-zero factor zeroes the product, so a vector brilliant on two axes but terrible on one is still worthless — sums would hide that." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "WRL-203",
    code: "WRL-203",
    title: "Mobile Attack Surface: Android & iOS",
    level: "medium",
    summary:
      "Every phone runs a small OS with a huge IPC surface: Android components, intents, storage zones and the keystore; the iOS sandbox, keychain and extension model; and how researchers turn manifest excerpts into findings — ending in a capstone that reads a manifest like an attacker.",
    hours: 5,
    lessons: [
      {
        id: "WRL-203-L1",
        idx: 1,
        title: "The Mobile App Attack Surface, Enumerated",
        brief: "Classify an app's surface inventory into cross-app IPC channels versus in-process surfaces.",
        theory: [
          {
            type: "p",
            text: "A mobile application is an operating-system citizen whose attack surface you can read straight off its declarations. On Android the surface is the **component quartet**: activities (screens other apps can launch), services (background workers other apps can bind), broadcast receivers (event mailboxes any app may stuff), and content providers (structured data sharing — the classic cross-app leak). On iOS the equivalents are **URL schemes**, **universal links** and **app extensions**, each its own out-of-process doorway. IPC is the operating system's gift to developers and attackers alike: the same channel that serves legitimate callers serves everyone else too.",
          },
          {
            type: "table",
            head: ["Surface", "Platform", "Cross-app?", "Classic risk"],
            rows: [
              ["Exported activity", "Android", "yes", "intent parameters flowing unsanitized into screens and webviews"],
              ["Content provider", "Android", "yes", "unguarded queries dumping another app's rows"],
              ["Broadcast receiver", "Android", "yes", "forged events triggering privileged logic"],
              ["URL scheme / universal link", "iOS", "yes", "malformed input parsed by a trusting handler"],
              ["Webview JS bridge", "both", "partial", "script reaching native code through a sloppy bridge"],
              ["Local storage", "both", "no", "secrets at rest outside any keystore"],
            ],
          },
          {
            type: "p",
            text: "**Permissions** are the API gates: *normal* permissions are granted at install without asking, **dangerous** permissions (camera, microphone, location, contacts, nearby-device scanning) prompt at runtime, and *signature* permissions are reserved for apps signed with the same key. Reading a permission list is a whole threat model in one glance: a flashlight build that also wants message access is already a finding before anyone opens a debugger.",
          },
          {
            type: "p",
            text: "**Storage zones** decide where secrets go to die: the app's private data directory is sandboxed behind a per-app identity; shared external storage was historically world-readable and still hosts the 'secrets on the sdcard' hall of shame; and hardware-backed keystores (the Android Keystore over TEE or StrongBox; the iOS keychain) exist precisely so that a file dump never equals a secret dump. The auditor's checklist runs surface, then storage, then permissions — in that order, every time.",
          },
          {
            type: "list",
            items: [
              "Dump the manifest or entitlements and mark every declared cross-app surface",
              "Classify each storage location the build touches: sandbox, shared, keystore",
              "Read the permission list against the app's actual job description",
              "The marked inventory is the threat model — findings are misconfigurations before they are exploits",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Surface first, exploit later",
            text: "The overwhelming majority of mobile findings are components exported by accident, secrets in the wrong storage zone, or permissions nobody can justify — configuration sins, not memory corruption.",
          },
        ],
        task: {
          prompt:
            "An authorized surface inventory of the synthetic app com.trainlab.rental records 41 rows: 15 exported activities, 4 exported services, 5 content providers reachable without a guard, 5 broadcast receivers registered for system events, 6 embedded webviews, 4 local database and preferences files, and 2 hardcoded API endpoints. Applying the taught taxonomy — only surfaces other apps can invoke count as IPC channels — how many of the 41 rows are IPC channels?",
          format: "A single integer count of rows.",
          example: "if 25 rows qualified you would submit 25",
        },
        answer: {
          type: "input",
          accepted: ["29"],
          explain:
            "The IPC class is exactly the four component families — activities, services, providers, receivers — that other apps can invoke: 15 + 4 + 5 + 5 = 29 of the 41 rows. Webviews, local files and endpoints are real surfaces, but nothing outside the app process invokes them directly, so they stay out of the count.",
        },
        hints: [
          "Run the taxonomy test row by row: can another app invoke this surface by name or by intent?",
          "Screens, background workers, data shares and event mailboxes pass that test; rendering panes, local files and network URLs do not.",
          "Sum only the component-family rows and submit that subtotal.",
        ],
        guidewalk: [
          "Apply the cross-app invocability test to every row type in the inventory.",
          "Keep the four component families; drop webviews, files and endpoints.",
          "Sum the kept rows and submit the count.",
        ],
        xp: 90,
        minutes: 25,
      },
      {
        id: "WRL-203-L2",
        idx: 2,
        title: "Android Internals: Intents, Storage, Keystore",
        brief: "Read a manifest audit note and count exactly what other apps on the device can invoke.",
        theory: [
          {
            type: "p",
            text: "**Intents** are the IPC bus everything rides: an *explicit* intent names a target component outright, while an *implicit* intent declares an action and lets the operating system resolve which app handles it. The dangerous cousin is the **deeplink**: an activity whose intent-filter declares the BROWSABLE category becomes reachable straight from a web page — a public front door most teams forget they installed. Whatever parameters arrive through that door are attacker input, in a component that was usually written expecting friendly callers.",
          },
          {
            type: "p",
            text: "**The exported model.** A component decorated with an intent-filter is, by default, invokable by any other app — unless the manifest explicitly closes it with android:exported set to false, which modern targetSdk levels require to be spelled out whenever a filter exists. A permission attribute can further restrict who may call. Exported is not automatically a bug — the launcher activity must be launchable, after all — but 'exported with a filter, no guard, and no reason' is the top row of every Android finding list.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "A deeplink-reachable activity — web-reachable by design, guarded by nothing",
            code: `<activity android:name=".ExportActivity" android:exported="true">
  <intent-filter>
    <action android:name="android.intent.action.VIEW"/>
    <category android:name="android.intent.category.BROWSABLE"/>
    <data android:scheme="trainlabshare"/>
  </intent-filter>
</activity>`,
          },
          {
            type: "p",
            text: "**Storage zones.** The private data directory is sandboxed per app identity and is where anything sensitive belongs. External storage was historically world-readable — secrets written there are the classic leaked-tokens finding — and modern **scoped storage** walls apps out of each other's external media. The **Android Keystore** (hardware-backed by the TEE or StrongBox) holds keys that cannot be read out even on a rooted device: the correct home for tokens, and the reason 'credentials in preferences' is a finding at all — preferences are plaintext XML at rest, readable from any dump of the sandbox.",
          },
          {
            type: "list",
            items: [
              "List every component carrying an intent-filter",
              "Check each for the explicit exported attribute and any permission guard",
              "Flag deeplink-reachable components that also lack a guard",
              "Cross-reference requested permissions against the app's declared job",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Count, then judge",
            text: "The manifest tells you what CAN be invoked — the code review tells you whether what gets invoked is dangerous. Both halves belong in the finding.",
          },
        ],
        task: {
          prompt:
            "An authorized audit of com.trainlab.fieldapp records its manifest as follows — five activities, all carrying intent-filters, of which two are explicitly declared non-exported; two services, one of them declared exported and one not; one broadcast receiver registered for a system event with no exported attribute at all; and one content provider declared exported with no permission guard. Per the taught exported model, how many of these nine components can other apps on the device invoke?",
          format: "A single integer count of components.",
          example: "if five components were invokable you would submit 5",
        },
        answer: {
          type: "input",
          accepted: ["6"],
          explain:
            "Three filter-bearing activities remain open after the two explicitly closed ones drop out; the exported service, the receiver with its system-event filter, and the exported provider are each invokable by any app — three plus one plus one plus one, so six of the nine components answer to other apps, and each of those is a row the finding list must justify.",
        },
        hints: [
          "The default runs one direction only: a filter-decorated component is open to other apps unless the manifest explicitly closes it.",
          "Work each family separately — screens, background workers, event listeners and data shares all follow that same default rule.",
          "Drop the components the manifest marks closed, keep everything the rule leaves open, and total them up.",
        ],
        guidewalk: [
          "Apply the filter-default rule to every element in the audit note.",
          "Discard the components explicitly marked non-exported.",
          "Count the components that remain invokable and submit the total.",
        ],
        xp: 100,
        minutes: 30,
      },
      {
        id: "WRL-203-L3",
        idx: 3,
        title: "The iOS Security Model and Its Soft Edges",
        brief: "Count the cross-process surfaces a research build actually exposes.",
        theory: [
          {
            type: "p",
            text: "iOS begins from a promise: every app runs as its own identity, in its own container, executing only code the platform has signed. The sandbox holds up remarkably well — so the interesting findings live exactly where the platform itself pokes holes in its own model: **URL schemes**, **universal links**, **app groups**, the **keychain**, and enterprise distribution.",
          },
          {
            type: "p",
            text: "The **keychain** is more durable than any file: items survive reinstallation and can outlive the app itself — the classic research finding on second-hand hardware. The **accessibility class** on each item decides when it is readable: the Always class reads regardless of the device lock state, the WhenUnlocked classes bind reads to an unlocked device, and the ThisDeviceOnly suffix blocks migration to other hardware and cloud paths. A secret marked Always is a lock-screen-bypass finding that writes itself.",
          },
          {
            type: "p",
            text: "**App extensions** multiply the surface because each one runs as its own process with its own sandbox and its own entitlements — a share extension, a widget, a custom keyboard. The keyboard case deserves its own line in any report: a custom keyboard extension watches every keystroke typed into any text field, which is why financial apps shipping one — or permitting third-party ones — is a finding category of its own. **App groups** then hand those processes a shared container: a legitimate channel for extension coordination, and a cross-process leak channel for everything else.",
          },
          {
            type: "p",
            text: "**URL schemes** are app-claimed strings with no registry verification — squatting and parameter-abuse history included; **universal links** bind HTTPS domains through signed association files and are materially harder to spoof. Research builds read their entitlements off the provisioning profile: enterprise certificates can sign nearly anything, so a repackaged 'internal tool' is a distribution-channel finding before anyone reads its code.",
          },
          {
            type: "table",
            head: ["Surface", "The model's promise", "The soft edge"],
            rows: [
              ["URL scheme", "quick app-to-app handoff", "unvalidated parameters from any caller — and no origin to check"],
              ["App group container", "extension coordination", "a cross-process data channel nobody audits"],
              ["Keyboard extension", "system feature", "full keystroke visibility across text fields"],
              ["Keychain item", "protected storage", "the Always accessibility class reads from the lock-screen state"],
              ["Enterprise certificate", "internal distribution", "unsigned-by-store code running at organizational scale"],
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Findings skew configurational",
            text: "An accessibility class too permissive, scheme parameters flowing unsanitized, an extension entitlement broader than its job — the sandbox rarely breaks, the edges just get borrowed.",
          },
        ],
        task: {
          prompt:
            "An authorized research build of the enterprise-signed synthetic app com.trainlab.retail exposes: 5 registered custom URL schemes, 2 universal-link host domains, 3 shipped app extensions (share, widget, keyboard), and 2 app-group containers. Applying the taught cross-process model — schemes, universal-link domains, extensions and app-group containers all count — how many distinct cross-process surfaces does this build expose?",
          format: "A single integer count of surfaces.",
          example: "if the total were 10 you would submit 10",
        },
        answer: {
          type: "input",
          accepted: ["12"],
          explain:
            "Every family in the excerpt is a cross-process surface: the schemes and link domains are the public doors, the extensions are out-of-process workers, and the group containers are shared channels — 5 + 2 + 3 + 2 = 12 surfaces, each needing its own authorization check, which is why the model counts them instead of eyeballing them.",
        },
        hints: [
          "Every family in the excerpt counts — none of these surfaces stays inside the main app's process.",
          "Schemes and universal-link domains are the public doors; extensions and shared containers are the internal ones.",
          "Add the excerpt's four counts together and submit the sum.",
        ],
        guidewalk: [
          "Confirm which surface families the taught model treats as cross-process.",
          "Add the counts for schemes, link domains, extensions and containers from the build's excerpt.",
          "Submit that total.",
        ],
        xp: 110,
        minutes: 35,
      },
      {
        id: "WRL-203-L4",
        idx: 4,
        title: "Capstone: Read the Manifest Like an Attacker",
        brief: "Derive the fully-qualified name of the riskiest component from a manifest excerpt.",
        theory: [
          {
            type: "p",
            text: "The capstone pass over any manifest ranks components by **reach × sensitivity**: a BROWSABLE-category filter makes a component reachable from the open web; a missing permission guard makes it callable by every app on the device; a sensitive function behind it — payment, reset, export — makes the combination the top row of the finding list. The ranking heuristics run in order: deeplink-reachable components first, then exported providers that grant URI access, then unguarded services, then world-readable storage, then a permission list larger than the job description.",
          },
          {
            type: "p",
            text: "Manifest naming has its own grammar: the manifest root carries a **package** attribute, and a component declared with a leading dot — `.PayGate`-style — is *relative*, resolving to the package prefix plus that name. Components may also be declared with their full absolute path. Reports cite the fully-qualified name so a developer can jump from finding to class in seconds — and so the next auditor can grep the codebase for exactly one string.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "The auditor resolves the relative name against the package root before writing the finding",
            code: `<manifest package="com.victim.sample">
  <activity android:name=".Exporter" android:exported="true">
    <intent-filter>
      <action android:name="android.intent.action.VIEW"/>
      <category android:name="android.intent.category.BROWSABLE"/>
      <data android:scheme="victimsample"/>
    </intent-filter>
  </activity>
</manifest>
→ the auditor records com.victim.sample.Exporter as the target`,
          },
          {
            type: "list",
            items: [
              "Rank components: web-reachable and unguarded beats merely exported",
              "Resolve the winner's declared name against the package root",
              "Cite the fully-qualified component, its filter and the missing guard in the finding",
              "Pair it with the fix: add the guard, drop the BROWSABLE category, or validate the parameters",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Precision is the deliverable",
            text: "A finding that says 'some exported component' gets ignored; a finding that names the exact class, its deeplink scheme and its missing guard gets fixed.",
          },
        ],
        task: {
          prompt:
            "The sanctioned audit of the synthetic app 'trainlab hub' pulls this manifest excerpt: manifest root declares package com.trainlab.hub. Activity named .PayGate, exported true, with an intent-filter carrying action VIEW, category BROWSABLE, and data scheme 'trainlabhub' host 'pay'. Activity named .SettingsScreen, exported false. Service named .SyncWorker, exported true, guarded by permission com.trainlab.hub.SYNC_ROLE. Provider named com.trainlab.hub.FleetProvider, exported false, authorities com.trainlab.hub.fleet. Per the taught ranking, the riskiest component is the deeplink-reachable, unguarded one touching a sensitive function — here the payment flow. Derive its fully-qualified (absolute) component name exactly as the manifest resolves it.",
          format: "The fully-qualified component name — the package prefix joined with the declared class name.",
          example: "if the risky element were declared .StatusProbe in an app whose package is com.example.demo, you would submit com.example.demo.StatusProbe",
        },
        answer: {
          type: "input",
          accepted: ["com.trainlab.hub.PayGate"],
          explain:
            "The payment activity is the only web-reachable component with no permission guard touching a sensitive flow — the top of the ranking. Its declared name begins with a dot, so it resolves against the manifest's package root into the absolute class path — the string the finding cites so the development team lands on the right file in seconds.",
        },
        hints: [
          "Rank first: which element is simultaneously web-reachable through its filter, free of any permission guard, and tied to a sensitive flow?",
          "The payment activity wins the ranking — but its declared name begins with a dot, which is not how findings cite it.",
          "A leading-dot name is relative: resolve it against the package attribute on the manifest root to obtain the absolute component path.",
        ],
        guidewalk: [
          "Apply the ranking heuristics and pick the riskiest element — web-reachable, unguarded, sensitive function.",
          "Note that its declared name is relative, marked by the leading dot.",
          "Resolve it against the manifest's package attribute and submit the absolute path.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "WRL-203 Certification Check",
      questions: [
        {
          q: "Which Android component is the classic cross-app data-sharing surface that leaks rows when left unguarded?",
          options: ["Broadcast receiver", "Content provider", "Activity", "Fragment"],
        },
        {
          q: "On modern Android, a component decorated with an intent-filter is...",
          options: [
            "Exported to other apps unless android:exported is explicitly false — and modern targetSdk requires that attribute to be spelled out",
            "Exported only if the app holds a system signature",
            "Never reachable through a deeplink",
            "Private to its own app by default",
          ],
        },
        {
          q: "Where do session tokens belong when the threat model includes a rooted or dumped device?",
          options: ["SharedPreferences", "A plaintext file in external storage", "The hardware-backed Android Keystore", "Hardcoded in the APK's resources"],
        },
        {
          q: "On iOS, a keychain item stored with the Always accessibility class is...",
          options: [
            "Bound to an unlocked device state",
            "Never migrated to new hardware",
            "Readable regardless of the device lock state — the riskiest class",
            "Shared across all apps by default",
          ],
        },
        {
          q: "Why do iOS app extensions expand the attack surface?",
          options: [
            "They run inside the host app's process with its privileges",
            "Each runs as its own process with its own sandbox and entitlements — a new out-of-process doorway per extension",
            "They bypass code-signing requirements",
            "They can install sibling applications",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Providers are the structured cross-app data channel; without a guard or granular URI permissions they answer any app's query." },
        { idx: 0, why: "A filter implies export by default, and modern targetSdk forces the attribute to be explicit so the exposure is at least visible in review." },
        { idx: 2, why: "Hardware-backed keys never leave the TEE or StrongBox, so a file dump — even on a rooted device — does not equal a token dump." },
        { idx: 2, why: "The Always class reads regardless of lock state, making it the classic lock-screen-bypass keychain finding." },
        { idx: 1, why: "Extensions are separate processes with their own entitlements — every extension is another out-of-process doorway to authorize." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
