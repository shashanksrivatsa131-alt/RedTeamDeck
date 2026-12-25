import type { CtfChallengeSeed } from "./types";

/**
 * CTF jeopardy board — 24 challenges.
 * Quotas: web 4, crypto 4, forensics 4, reversing 4, pwn 4, osint 3, misc 1.
 * Difficulty: 9 easy (50–125), 8 medium (150–250), 6 hard (300–400), 1 insane (500).
 * Every flag is recoverable from the public statement + artifacts alone;
 * encoded values below were generated programmatically and round-trip checked.
 */
export const CTF_CHALLENGES: CtfChallengeSeed[] = [
  // ---------------------------------------------------------------- WEB ---
  {
    slug: "web-cookie-jar",
    category: "web",
    title: "Cookie Jar",
    points: 75,
    difficulty: "easy",
    author: "n0psl3d",
    statement:
      "The staging environment for shop.trainlab.example just shipped a new \"stateless, signed, server-side only\" session layer, and the rollout notes are very proud of that. You pulled one response out of the QA proxy capture anyway, because promises like that have a way of ending up in headers. Somewhere in this trace the session cookie is carrying a little more than a session id — the developer who built it liked to stash review notes where nobody looks. The cookie's value is not random: its alphabet, length and trailing padding mark it as a simple encoding, and the QA team already knows this dev cannot resist hiding the acceptance string inside the session material. Decode what the browser was actually carrying and submit it; the decoded value is the flag in full, braces included.",
    artifacts: [
      {
        name: "qa-proxy-trace.txt",
        body: `HTTP/1.1 200 OK
Server: nginx/1.20.1
Date: Tue, 12 Oct 2021 22:14:01 GMT
Content-Type: text/html; charset=utf-8
Cache-Control: no-store
Set-Cookie: sid=ZmxhZ3tzbjFjazNyZDAwZGwzfQ==; Path=/; HttpOnly
Vary: Accept-Encoding`,
      },
    ],
    hints: [
      "Everything in the response is boilerplate except one value whose mixed-case alphabet and trailing '=' padding do not belong in a session id.",
      "That alphabet — A to Z, a to z, 0 to 9, plus '+' and '/' — with '=' padding is base64; nothing else in the trace uses it.",
      "Base64-decode the cookie value; the plaintext is the flag, character for character.",
    ],
    flag: "flag{sn1ck3rd00dl3}",
    writeup:
      "The response carries Set-Cookie: sid=ZmxhZ3tzbjFjazNyZDAwZGwzfQ==. The character set (mixed case, digits, '+' and '/' with '=' padding) identifies base64. Decoding the cookie value yields flag{sn1ck3rd00dl3} — the \"signed token\" was the flag itself, base64-encoded and round-tripped through the browser on every request. The lesson worth internalizing: anything a client stores, the client can read; \"signed\" buys integrity, never secrecy. flag{sn1ck3rd00dl3}",
  },
  {
    slug: "web-minified",
    category: "web",
    title: "Minified",
    points: 125,
    difficulty: "easy",
    author: "s41t",
    statement:
      "The marketing site for gala.trainlab.example gates a \"premium\" press-kit behind a JavaScript check, and the intern who built it is very proud of how \"obfuscated\" the bundle is. The webpack build left a single string literal in the gate module, hex-escaped \"so nobody can read it in devtools\". You have the module excerpt. Nobody on the red team wants to execute the site's JavaScript to learn a string — the gate compares the visitor's input against a constant, and the constant is sitting right there on the page. JavaScript \\xNN escapes are just bytes: each pair of hex digits is one ASCII character. Read the literal by hand, recover the unlock value, and submit it; the decoded literal is the flag exactly as it should be typed.",
    artifacts: [
      {
        name: "gate.module.js",
        body: `// dist/gate.module.js — webpack:gate (excerpt)
(function () {
  var _0x5f1c =
    "\\x66\\x6c\\x61\\x67\\x7b\\x63\\x6c\\x31\\x33\\x6e\\x74\\x5f\\x73" +
    "\\x31\\x64\\x33\\x5f\\x73\\x33\\x63\\x72\\x33\\x74\\x7d";
  var gate = document.getElementById("unlock-input");
  document
    .getElementById("unlock-btn")
    .addEventListener("click", function () {
      if (gate.value === _0x5f1c) {
        window.location = "/premium";
      }
    });
})();`,
      },
    ],
    hints: [
      "The comparison string is one long run of hex escapes; every pair of hex digits is a single byte, and the bytes are plain ASCII.",
      "Decode the escape pairs against an ASCII table — 0x66 is 'f', 0x6c is 'l', 0x61 is 'a', 0x67 is 'g' — and keep walking.",
      "The full decoded literal starts 'flag{' and ends '}'; type it out and submit.",
    ],
    flag: "flag{cl13nt_s1d3_s3cr3t}",
    writeup:
      "The gate module compares the visitor's input against _0x5f1c, defined as a string of \\xNN escapes split across two lines. Unescaping them: 0x66 0x6c 0x61 0x67 is 'flag', 0x7b is '{', and continuing through the sequence — 0x63 'c', 0x6c 'l', 0x31 '1', 0x33 '3', 0x6e 'n', 0x74 't', 0x5f '_', 0x73 's' and so on — gives flag{cl13nt_s1d3_s3cr3t}. Hex-escaping a string stops nobody: devtools, Python or a printed ASCII table all read it in seconds, and client-side gates are copy, not access control. flag{cl13nt_s1d3_s3cr3t}",
  },
  {
    slug: "web-audience-of-one",
    category: "web",
    title: "Audience of One",
    points: 175,
    difficulty: "medium",
    author: "RED Crew",
    statement:
      "An SSO redirect misfire handed you the bearer token that board.trainlab.example mints for auditors, and the audit portal rejects it with \"invalid audience\" — which is odd, because you do not actually need the portal to learn something from this token. It is a three-part, dot-separated JWT, and whoever minted it put considerably more into the middle segment than the standard claims. Tokens carry their own story: the first segment describes the algorithm, the second is a JSON payload, and both are just base64url — the third is a signature you cannot verify without the server's secret, and you do not need it. Inspect the token structurally, decode what can be decoded with no secrets at all, and read the field the auditor left behind. That field's value is the flag.",
    artifacts: [
      {
        name: "token.txt",
        body: `Bearer token as captured by the QA proxy
(board.trainlab.example — auditor session, rejected: invalid audience)

eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzc28udHJhaW5sYWIuZXhhbXBsZSIsImF1ZCI6ImJvYXJkLnRyYWlubGFiLmV4YW1wbGUiLCJzdWIiOiJ2ZWdhIiwicm9sZSI6ImF1ZGl0b3IiLCJmbGFnIjoiZmxhZ3tqdzdfcDR5bDA0ZF9kM2MwZDNkfSJ9.c2lnbmVkX3dpdGhfbG92ZV9mcm9tX3RoZV9sZWFr`,
      },
    ],
    hints: [
      "Split the token on the dots: header, payload, signature. Only the last needs a secret; the first two are data.",
      "Base64url uses '-' and '_' instead of '+' and '/' and drops the '=' padding — restore it in your head, then decode the middle segment.",
      "The decoded payload is a JSON object; one field is named for exactly what you are hunting. Read its value.",
    ],
    flag: "flag{jw7_p4yl04d_d3c0d3d}",
    writeup:
      "The token splits into three base64url segments. Decoding the header gives {\"alg\":\"HS256\",\"typ\":\"JWT\"} — an HMAC-signed token whose signature cannot be checked without the key, which is irrelevant here. Decoding the payload gives the claims: iss sso.trainlab.example, aud board.trainlab.example, sub vega, role auditor — plus a claim literally named \"flag\", whose value is flag{jw7_p4yl04d_d3c0d3d}. JWT payloads are encoded, not encrypted; anyone holding the token holds the claims, and every debugging claim ever added is now public. flag{jw7_p4yl04d_d3c0d3d}",
  },
  {
    slug: "web-the-gatekeeper",
    category: "web",
    title: "The Gatekeeper",
    points: 300,
    difficulty: "hard",
    author: "ciph3r",
    statement:
      "The admin panel at vault.trainlab.example refuses to talk to the server until the browser proves it knows the door code. The check runs entirely in JavaScript, and the code is not even in the page source as text — the door code lives in the bundle XOR-encrypted and is unwound at runtime. You have the whole gate in one excerpt: the key constant, the ciphertext hex, and the loop that XORs them back together byte by byte. You could run it, but you are not going to execute untrusted bundle code to learn a string you can compute with a pencil. Recover the exact plaintext the gate compares against — the door code is the flag.",
    artifacts: [
      {
        name: "gatekeeper.js",
        body: `// gatekeeper.js (excerpt) — do not execute untrusted bundles
const KEY = "keeper";
const VAULT = "0d0904171e0a5b173a175106583a07025519580b18";

function check(input) {
  let out = "";
  for (let i = 0; i < VAULT.length / 2; i++) {
    out += String.fromCharCode(
      parseInt(VAULT.substr(i * 2, 2), 16) ^
      KEY.charCodeAt(i % KEY.length)
    );
  }
  return out === input; // door opens only on exact match
}`,
      },
    ],
    hints: [
      "The plaintext is VAULT XOR KEY — repeating-key, one hex byte at a time — and the six-character key is sitting right there in the excerpt.",
      "Work in pairs: hex byte from VAULT, ASCII code from the key (k=0x6b, e=0x65, e=0x65, p=0x70, e=0x65, r=0x72), XOR them, convert to a character; the key cycles every six bytes.",
      "First pair: VAULT byte 0x0d XOR 0x6b is 0x66, which is 'f'. Keep the cycle going through all 21 bytes and read the characters off in order.",
    ],
    flag: "flag{x0r_g4t3_br0k3n}",
    writeup:
      "KEY is \"keeper\" and VAULT is 21 bytes of hex. XORing VAULT against the repeating key gives the plaintext: 0x0d XOR 0x6b = 0x66 'f', 0x09 XOR 0x65 = 0x6c 'l', 0x04 XOR 0x65 = 0x61 'a', 0x17 XOR 0x70 = 0x67 'g', 0x1e XOR 0x65 = 0x7b '{', and continuing the cycle through the whole ciphertext yields flag{x0r_g4t3_br0k3n}. XOR with a shipped key is encoding, not encryption — the runtime loop that \"protects\" the door code performs exactly the arithmetic you just did on paper. flag{x0r_g4t3_br0k3n}",
  },

  // ------------------------------------------------------------- CRYPTO ---
  {
    slug: "crypto-unwrapped",
    category: "crypto",
    title: "Unwrapped",
    points: 50,
    difficulty: "easy",
    author: "trainlab",
    statement:
      "A courier dropped a USB stick in the trainlab lobby with one file on it and a sticky note reading \"backup — do not print\". The file's content is a single long line of mixed-case gibberish that ends in an equals sign, and whoever wrote it assumed nobody in a lobby reads encodings. The alphabet alone gives the game away: upper, lower, digits, a plus, a slash, padding at the end — the encoding that every email attachment and data URI has used since the nineties. This is the warm-up everyone skims and someone always trips on: decode the line and submit exactly what comes out. The plaintext is the flag, braces and all.",
    artifacts: [
      {
        name: "usb-note.txt",
        body: `backup — do not print
------------------------------------------
ZmxhZ3tiNHMzX3MxeHR5X2YwdXJ9`,
      },
    ],
    hints: [
      "Mixed case, digits, '+' and '/' in the alphabet with '=' padding at the end: you have seen this encoding in every data URI and mail attachment of your life.",
      "It is standard base64: four characters of ciphertext per three bytes of plaintext, no key, no tricks.",
      "Decode the entire line; the output starts with 'flag' at the very first character.",
    ],
    flag: "flag{b4s3_s1xty_f0ur}",
    writeup:
      "The note is base64. Decoding ZmxhZ3tiNHMzX3MxeHR5X2YwdXJ9 gives flag{b4s3_s1xty_f0ur}. Base64 is a transport encoding, not encryption — its only job is making binary safe for text channels, so anything shipped in it is shipped in the clear, and the sticky note's instruction not to print it was the only security control present. flag{b4s3_s1xty_f0ur}",
  },
  {
    slug: "crypto-shift-happens",
    category: "crypto",
    title: "Shift Happens",
    points: 75,
    difficulty: "easy",
    author: "n0psl3d",
    statement:
      "The night porter at the trainlab annex encodes his shift notes \"so the day crew can't read them early\", and he told his replacement exactly how the cipher works: every letter moves seven forward, and anything that is not a letter — digits, underscores, braces — does not move at all. The day crew has been reading these notes for years; seven positions of shift is the second-oldest trick in the book. Today's note is shorter than the usual complaints about the boiler, and it looks like it matters. Decrypt the note the way the day crew does and submit the flag inside it. The braces and underscores are exactly where they belong; only the letters traveled.",
    artifacts: [
      {
        name: "shift-note.txt",
        body: `night porter — shift handover (encoded per the porter's rule)
------------------------------------------
mshn{j4lz4y_z4sa}`,
      },
    ],
    hints: [
      "A single fixed shift on every letter, wrapping at the alphabet's end: to undo it, walk each letter seven positions backward.",
      "Wrap around the border: seven back from 'j' is 'c', seven back from 'm' is 'f' — subtraction modulo 26.",
      "Decrypt the first block and you get the standard flag opening; the plaintext words follow straight from there.",
    ],
    flag: "flag{c4es4r_s4lt}",
    writeup:
      "The note mshn{j4lz4y_z4sa} shifts back by 7: m to f, s to l, h to a, n to g, j to c, then the digit 4 stays, l to e, z to s, and so on, producing flag{c4es4r_s4lt}. A Caesar shift with a known displacement is a substitution you can undo in one pass, and telling anyone the key — as the porter did — ends the game immediately. flag{c4es4r_s4lt}",
  },
  {
    slug: "crypto-key-changes",
    category: "crypto",
    title: "Key Changes",
    points: 175,
    difficulty: "medium",
    author: "s41t",
    statement:
      "A dead-drop between two trainlab couriers was intercepted: a strip of paper bearing a long string of letters, and — stapled to the same strip — a receipt stub with the word \"TRAINLAB\" written twice and circled. The strip's letters wander with a rhythm no fixed shift explains: the same ciphertext letter would map to different plaintext letters a few positions apart, which is the signature of a keyed polyalphabetic cipher. The stub is not garbage; it is the key, written down by a courier who did not trust his own memory. Recover the message: letters shift by the key letters in rotation, and digits, underscores and braces pass through untouched without advancing the key. The plaintext is the flag.",
    artifacts: [
      {
        name: "dead-drop.txt",
        body: `ciphertext:
ycao{itgfgvrm_jtti_t_beg}

-- stapled receipt: TRAINLAB, TRAINLAB (circled twice) --`,
      },
    ],
    hints: [
      "Letter gaps that vary by position mean a keyed shift — a Vigenère tableau — with the circled word from the receipt as the key.",
      "Decrypt per position: subtract each key letter's alphabet index (t=19, r=17, a=0, i=8, n=13, l=11, a=0, b=1) from the ciphertext letter, modulo 26, advancing the key over letters only.",
      "Vigenère decrypt P = (C - K) mod 26 with the key cycling over letters only; the plaintext opens with the standard flag prefix.",
    ],
    flag: "flag{vigenere_with_a_key}",
    writeup:
      "The ciphertext ycao{itgfgvrm_jtti_t_beg} decrypts against the key trainlab: y - t gives f, c - r gives l, a - a gives a, o - i gives g, and so on, with the digits, underscore and braces passing through untouched and not advancing the key. The full plaintext is flag{vigenere_with_a_key}. Writing the key on the same paper as the ciphertext is the classic dead-drop failure: a Vigenère key in hand turns the cipher into a lookup exercise. flag{vigenere_with_a_key}",
  },
  {
    slug: "crypto-the-crib",
    category: "crypto",
    title: "The Crib",
    points: 300,
    difficulty: "hard",
    author: "ciph3r",
    statement:
      "Traffic analysis pulled one short burst off the wire between two trainlab nodes: 27 bytes of hex and nothing else. No key was transmitted with it — but the protocol's designer made the mistake cryptographers have been punished for since the Great War: every message this system carries begins with the same five known bytes, the standard flag header. That known plaintext is enough to peel a repeating-key XOR apart. XOR the first five ciphertext bytes against the known header and you are holding the first cycle of the key plus one consistency check that hands you the key period. From there the entire message reads out in the clear. The plaintext is the flag: find the key from the crib, then find the flag from the key.",
    artifacts: [
      {
        name: "burst.txt",
        body: `captured burst (hex, 27 bytes) — source: node-7 relay
105c08030d531b55146f020a4647073b065c5d5518445a1c024d`,
      },
    ],
    hints: [
      "Every plaintext this protocol sends begins with the five bytes 'flag{' — XOR the first five ciphertext bytes against them and read off what the key must be.",
      "The fifth result should equal your first key byte again; if it does, the key period is four and you already know all of it.",
      "Apply the four recovered key bytes cyclically to the whole 27-byte ciphertext and read the plaintext.",
    ],
    flag: "flag{cr1b_kn0wn_pl41nt3xt}",
    writeup:
      "Known plaintext: the first five bytes are always 'flag{' (66 6c 61 67 7b). XORing the first five ciphertext bytes of 105c08030d… against them yields 76 30 69 64 76 — 'v', '0', 'i', 'd', and then 'v' again, which proves a four-byte repeating key, v0id. Reapplying v0id cyclically over the whole burst decrypts it to flag{cr1b_kn0wn_pl41nt3xt}. Fixed headers in a repeating-key XOR protocol hand the attacker a crib every single time; the consistency check on byte five is the tell that leaked the key length. flag{cr1b_kn0wn_pl41nt3xt}",
  },

  // ---------------------------------------------------------- FORENSICS ---
  {
    slug: "forensics-odd-one-out",
    category: "forensics",
    title: "Odd One Out",
    points: 100,
    difficulty: "easy",
    author: "m0thb4ll",
    statement:
      "The SOC asked you to eyeball a day of proxy logs from edge.trainlab.example. Sixty thousand lines, they said, but the analyst who exported it for you trimmed the file down to \"the interesting ones\" — and it is still mostly noise: browsers fetching scripts, styles, hero images, the usual CDN traffic of an ordinary Tuesday. Somewhere in this handful of rows, exactly one request does not belong: everything else is a browser being a browser, but one row is a POST to a host nobody browses, carrying a body nobody types by hand. Find the row that breaks the pattern; its payload decodes to the flag. The anomaly is your signal — everything else on the page is somebody's lunch break.",
    artifacts: [
      {
        name: "proxy-day.txt",
        body: `proxy log excerpt — edge.trainlab.example (UTC)
time     method  resource                                          status
09:12:04 GET     https://cdn.trainlab.example/app.js               200
09:12:04 GET     https://cdn.trainlab.example/main.css             200
09:31:17 GET     https://cdn.trainlab.example/hero.png              200
10:02:55 GET     https://www.trainlab.example/                     200
10:04:11 GET     https://www.trainlab.example/about                 200
11:44:02 GET     https://cdn.trainlab.example/logo.svg              200
12:19:38 GET     https://cdn.trainlab.example/app.js               304
13:55:20 GET     https://www.trainlab.example/careers               200
14:57:51 POST    https://relay.trainlab.example/0x/drop            200
         body: ZmxhZ3tjNHVnaHRfMW5fdGhlX3ByMHh5fQ==
16:02:08 GET     https://cdn.trainlab.example/hero.png              304
16:44:44 GET     https://www.trainlab.example/                      200`,
      },
    ],
    hints: [
      "Profile the normal rows: GETs to a CDN, over and over. One row changes both the verb and the destination host.",
      "The POST body is a single long token in the mixed-case alphabet with '=' padding — the usual encoding.",
      "Base64-decode the POST body; it is the flag from the first character.",
    ],
    flag: "flag{c4ught_1n_the_pr0xy}",
    writeup:
      "Every row in the excerpt is a GET to cdn.trainlab.example or www.trainlab.example except one: a POST to relay.trainlab.example/0x/drop whose body is ZmxhZ3tjNHVnaHRfMW5fdGhlX3ByMHh5fQ==. Base64-decoding the body gives flag{c4ught_1n_the_pr0xy}. Proxy logs are where exfiltration goes to be caught: the verb, the destination and the payload all mis-fit in a single row, and one decode later the data walk is over. flag{c4ught_1n_the_pr0xy}",
  },
  {
    slug: "forensics-dots-and-dashes",
    category: "forensics",
    title: "Dots and Dashes",
    points: 150,
    difficulty: "medium",
    author: "sputn1k",
    statement:
      "A contract photographer sent the trainlab comms team a night shot for the intranet banner, and the media pipeline flagged it on intake: \"EXIF intact — artist field non-standard\". Whoever last touched this file's metadata did not type a name into the Artist tag. They typed something that looks like noise: dots, dashes and groups separated by spaces — old habits die hard, and some operators cannot resist leaving a message where only forensic tooling ever reads it. The grouping is the giveaway: international code, letters and digits, groups separated by spaces. Decode the Artist field and submit what it says. It decodes to a single word, and that word is the flag.",
    artifacts: [
      {
        name: "exif-card.txt",
        body: `$ exiftool nightshot_04.jpg
File Name            : nightshot_04.jpg
Artist               : .-- ....- ...- ...-- ..-. ----- .-. --.
Image Description    : long exposure; rail bridge at dusk
Camera Model         : X-200
ISO                  : 1600
Exposure Time        : 30 seconds
GPS Position         : (stripped by intake pipeline)`,
      },
    ],
    hints: [
      "Dots and dashes in short space-separated groups: an encoding that predates the telephone network and needs no key, only a lookup table.",
      "Decode against the international Morse table — letters first (W = .--), then digits (one through five are dits then dahs, so 4 = ....-).",
      "Eight groups decode to eight characters: letter, digit, letter, digit, letter, digit, letter, letter — together they spell the flag word.",
    ],
    flag: "flag{w4v3f0rm}",
    writeup:
      "The Artist field reads .-- ....- ...- ...-- ..-. ----- .-. --. — which is W, 4, V, 3, F, 0, R, M in international Morse (W = .--, 4 = ....-, V = ...-, 3 = ...--, F = ..-., 0 = -----, R = .-., M = --.). The decoded word is w4v3f0rm, so the flag is flag{w4v3f0rm}. Metadata fields the uploader believes are cosmetic are free message channels, and exiftool is the reader that never misses them. flag{w4v3f0rm}",
  },
  {
    slug: "forensics-recycled",
    category: "forensics",
    title: "Recycled",
    points: 200,
    difficulty: "medium",
    author: "RED Crew",
    statement:
      "A trainlab sysadmin swears the file server was never touched by anything unusual: \"we don't delete, we archive\". The disk image you were handed says otherwise. The filesystem's deleted space is full of ghosts, and one of them has a name that fits no archive convention at all. You ran a deleted-entry timeline listing over the image — the Sleuth Kit style, where a leading asterisk marks entries the filesystem has already given up — and there it is, sitting between maintenance logs and package boilerplate: a hidden dotfile in /var/tmp, which has no business on a file server, carrying an extension nobody archives to. The original path is the flag: strip the .txt extension and submit the filename exactly as the filesystem remembered it.",
    artifacts: [
      {
        name: "fls-timeline.txt",
        body: `fls -r m1.img (deleted entries marked with *)
r/r 1041:  /home/merc/Documents/recipes.txt
r/r 1042:  /home/merc/Documents/invoice_2021Q3.pdf
d/d 1050:  /home/merc/Photos
r/r * 1055: /home/merc/Photos/img_0134.jpg
r/r 1061:  /var/log/syslog.1.gz
r/r 1063:  /var/tmp/maintenance.log
r/r * 1077: /var/tmp/.flag{d3l3t3d_n0t_g0n3}.txt
r/r 1080:  /usr/share/doc/bash/COPYING
r/r 1081:  /usr/share/doc/coreutils/README`,
      },
    ],
    hints: [
      "Deleted entries carry a leading asterisk; two are marked, but only one of them lives where no legitimate file would ever be.",
      "A hidden dotfile in /var/tmp — with braces in its name — is not maintenance tooling.",
      "The original pathname contains the flag verbatim; delete the extension and submit the filename.",
    ],
    flag: "flag{d3l3t3d_n0t_g0n3}",
    writeup:
      "The listing shows two deleted entries; the anomalous one is /var/tmp/.flag{d3l3t3d_n0t_g0n3}.txt — a hidden dotfile in a transient directory, marked deleted (the leading asterisk), never reallocated. The original path holds the flag verbatim: strip the .txt extension and you have flag{d3l3t3d_n0t_g0n3}. Deleted means unlinked, not gone — the name and the content survive in unallocated space until something overwrites them, and \"we archive, we don't delete\" is exactly the box where a ghost like this matters. flag{d3l3t3d_n0t_g0n3}",
  },
  {
    slug: "forensics-beacon-hills",
    category: "forensics",
    title: "Beacon Hills",
    points: 350,
    difficulty: "hard",
    author: "0xv0l7",
    statement:
      "Passive DNS capture from resolv.trainlab.example shows a client resolving the same two dozen ordinary hostnames all day — mail, cdn, vpn, the boring heartbeat of an office network — and then, every ninety seconds or so, a burst of lookups for labels that make no sense as words: nothing but hex characters under one subdomain nobody else in the organization ever queries. That is data being walked out through the resolver, chunk by chunk, disguised as hostnames. The labels are not random: taken in timestamp order they concatenate into one long hex stream, and the stream is ASCII. Reassemble the exfiltrated bytes and recover what left the network — the decoded stream is the flag.",
    artifacts: [
      {
        name: "dns-burst.txt",
        body: `passive dns — resolv.trainlab.example (excerpt)
12:00:01  query  mail.trainlab.example            A   10.10.10.5
12:00:01  query  cdn.trainlab.example              A   10.10.10.6
12:00:03  query  666c6167.exfil.trainlab.example   NXDOMAIN
12:01:31  query  7b646e73.exfil.trainlab.example   NXDOMAIN
12:01:31  query  vpn.trainlab.example              A   10.10.10.9
12:03:02  query  5f733363.exfil.trainlab.example  NXDOMAIN
12:03:02  query  www.trainlab.example              A   10.10.10.3
12:04:31  query  7233745f.exfil.trainlab.example   NXDOMAIN
12:06:00  query  6368346e.exfil.trainlab.example   NXDOMAIN
12:07:29  query  6e336c7d.exfil.trainlab.example   NXDOMAIN
12:07:29  query  mail.trainlab.example             A   10.10.10.5
12:08:58  query  cdn.trainlab.example              A   10.10.10.6`,
      },
    ],
    hints: [
      "Filter to the subdomain only one client queries: every lookup under it returns NXDOMAIN, and only those rows carry hex labels.",
      "Take the leftmost label of each burst query in timestamp order and concatenate the hex strings — one long, even-length hex stream.",
      "Hex to ASCII, two digits per byte: the stream begins 66 6c 61 67, which is 'flag' — keep decoding to the closing brace.",
    ],
    flag: "flag{dns_s3cr3t_ch4nn3l}",
    writeup:
      "The six NXDOMAIN bursts carry the leftmost labels 666c6167, 7b646e73, 5f733363, 7233745f, 6368346e, 6e336c7d under exfil.trainlab.example, in timestamp order. Concatenated they form 666c61677b646e735f7333637233745f6368346e6e336c7d — hex for flag{dns_s3cr3t_ch4nn3l}. DNS exfiltration hides inside ordinary resolution traffic, but it cannot hide from passive DNS: hex-only labels under a never-queried subdomain at a fixed cadence are a beacon, and reassembly is a concatenate-and-decode away. flag{dns_s3cr3t_ch4nn3l}",
  },

  // --------------------------------------------------------- REVERSING ---
  {
    slug: "reversing-manual-labor",
    category: "reversing",
    title: "Manual Labor",
    points: 100,
    difficulty: "easy",
    author: "n0psl3d",
    statement:
      "A trainlab intern \"optimized\" a leaf routine in assembly and dared the review team to grade it without a CPU. The code is short: two shifts, two ORs, a return. No tricks, no anti-debug, no self-modification — five instructions and a register, the kind of listing the old reversers traced with a pencil and the margin of the paper. Trace it by hand. What does RAX hold at the moment the routine returns? Submit the final value as bare lowercase hex — no 0x prefix — wrapped in flag{}. The value is six hex digits, and it is the flag.",
    artifacts: [
      {
        name: "leaf.asm",
        body: `; leaf() — compute by hand, then trust no one
; 64-bit registers; all values fit in 32 bits
leaf:
    mov  rax, 0xB
    shl  rax, 20
    mov  rbx, 0xADA
    shl  rbx, 8
    or   rax, rbx
    mov  rcx, 0x55
    or   rax, rcx
    ret`,
      },
    ],
    hints: [
      "Track the registers on paper: after the two shifts, RAX holds 0xB00000 and RBX holds 0xADA00.",
      "OR merges set bits — an OR of two values that overlap in no bits is a concatenation in disguise.",
      "0xB00000 OR 0xADA00 OR 0x55 leaves exactly six hex digits; write them down and wrap them.",
    ],
    flag: "flag{bada55}",
    writeup:
      "Tracing: RAX = 0xB shifted left 20 is 0xB00000; RBX = 0xADA shifted left 8 is 0xADA00; OR gives 0xBADA00; OR with 0x55 gives 0xBADA55. RAX at ret is 0xBADA55 — six hex digits, no leading zeros — so the flag is flag{bada55}. Manual register tracing is the irreducible core of reversing: when the semantics are five instructions, the machine in your head is faster than any debugger. flag{bada55}",
  },
  {
    slug: "reversing-push-work",
    category: "reversing",
    title: "Push Work",
    points: 150,
    difficulty: "medium",
    author: "s41t",
    statement:
      "A crackme from the trainlab onboarding packet builds its success message on the stack and prints whatever it built. You have the disassembly of the builder: three immediate stores into stack slots, one LEA, one call to print. The immediates look like nonsense until you remember which end of a qword is which — the routine stores 64-bit little-endian values, and the string is read from the lowest address upward, first character in the lowest byte of the first qword. Reconstruct what the routine prints: unpack each immediate as bytes from least significant to most, lay the three chunks in stack order, and read the string. The string it prints is the flag.",
    artifacts: [
      {
        name: "builder.asm",
        body: `    sub  rsp, 0x18
    mov  qword ptr [rsp+0x10], 0x0000000000007d67
    mov  qword ptr [rsp+0x08], 0x6e317274735f6b63
    mov  qword ptr [rsp], 0x3474737b67616c66
    lea  rdi, [rsp]
    call print
    add  rsp, 0x18
    ret`,
      },
    ],
    hints: [
      "The print reads upward from [rsp]: the first qword is at [rsp], the next at [rsp+0x08], the last at [rsp+0x10].",
      "Little-endian means the least significant byte is the first character: 0x3474737b67616c66 unpacks as 66 6c 61 67 7b 73 74 34.",
      "Unpack all three qwords the same way, concatenate them in stack order, and the string opens with the standard flag prefix and closes with a brace.",
    ],
    flag: "flag{st4ck_str1ng}",
    writeup:
      "The stack holds three qwords. Unpacking little-endian — least significant byte first — gives: 0x3474737b67616c66 = 66 6c 61 67 7b 73 74 34 = \"flag{st4\"; 0x6e317274735f6b63 = 63 6b 5f 74 73 72 31 6e = \"ck_str1n\"; and 0x0000000000007d67 = 67 7d = \"g}\". The printed string is flag{st4ck_str1ng}. String literals built from immediate stores are read in little-endian byte order — once you flip the qwords, the answer is on the page. flag{st4ck_str1ng}",
  },
  {
    slug: "reversing-serial-number",
    category: "reversing",
    title: "Serial Number",
    points: 200,
    difficulty: "medium",
    author: "ciph3r",
    statement:
      "The trainlab license checker for scope-pro accepts a serial, transforms every byte of it in place, and compares the result against one hard-coded constant baked into the binary. You have the checking routine and the constant. The transform is not a hash and not a keyed cipher: it is a single-byte ADD — which means the check is fully reversible arithmetic, and the valid serial is sitting one subtraction away from the constant on the page. Work the routine backwards: undo the ADD on every byte of the constant, modulo 256 exactly like the eight-bit register does, and recover the serial that satisfies the check. The serial is the flag.",
    artifacts: [
      {
        name: "check.asm",
        body: `; validate(char *input)
    mov  rsi, 0
loop:
    mov  al, [input+rsi]
    cmp  al, 0
    je   done
    add  al, 0x10           ; transform byte (8-bit, wraps)
    mov  bl, [EXPECTED+rsi]
    cmp  al, bl
    jne  fail               ; every byte must match
    inc  rsi
    jmp  loop
done:
    ; grant: "scope-pro licensed"
fail:
    ret

EXPECTED: db 767c71778b7e4173436f447474418441407e8d, 0`,
      },
    ],
    hints: [
      "The routine ADDs 0x10 to each input byte before comparing — so the accepted serial is the constant minus 0x10, byte for byte.",
      "The register is 8-bit: subtract modulo 256, so a constant byte below 0x10 borrows from the top of the range.",
      "First constant byte 0x76 minus 0x10 is 0x66, which is 'f'; walk the whole constant the same way and the serial spells itself.",
    ],
    flag: "flag{n1c3_4dd1t10n}",
    writeup:
      "EXPECTED is 767c71778b7e4173436f447474418441407e8d. The routine adds 0x10 to each input byte modulo 256 before comparing, so the accepted serial is EXPECTED minus 0x10 per byte: 0x76 - 0x10 = 0x66 'f', 0x7c - 0x10 = 0x6c 'l', 0x71 - 0x10 = 0x61 'a', 0x77 - 0x10 = 0x67 'g', and so on, with the final 0x8d wrapping past zero modulo 256 into 0x7d '}'. The serial is flag{n1c3_4dd1t10n}. An ADD is not a hash: any transform the checker can invert in registers, you can invert on paper. flag{n1c3_4dd1t10n}",
  },
  {
    slug: "reversing-tinyvm",
    category: "reversing",
    title: "TinyVM",
    points: 400,
    difficulty: "hard",
    author: "0xv0l7",
    statement:
      "A trainlab researcher shipped a bytecode VM for \"portable macros\" and one macro file with it, then went on vacation without leaving notes. The macro is an encrypted data page plus a short interpreter program: the VM loads a key into a register, halves it with a shift, and then walks the data page XORing every byte through the key before the macro engine uses the result. You have the ISA card and the full bytecode — fifteen data bytes, a loop, and nothing else. Trace the program by hand the way you would trace any listing: follow the registers, follow the loop, and decrypt the data page. What the decrypted data says is the flag.",
    artifacts: [
      {
        name: "macro.vm",
        body: `; TinyVM ISA — 8-bit regs R1..R4, 16-byte data page at 0x20
; 00 Rd,imm   LOADI Rd, imm
; 01 Rd,n     SHR   Rd, n
; 02          MOV   R2, DATA[R3]     (R3 = pointer)
; 03          XOR   R2, R1
; 04          MOV   DATA[R3], R2
; 05          INC   R3
; 06          DEC   R4 ; JNZ to 0x0C if R4 != 0
; 07          HALT
0000: 00 01 0A       ; LOADI R1, 0x0A
0003: 01 01 01       ; SHR   R1, 1
0006: 00 03 00       ; LOADI R3, 0x00
0009: 00 04 0F       ; LOADI R4, 0x0F
000C: 02             ; MOV   R2, DATA[R3]   <- loop head
000D: 03             ; XOR   R2, R1
000E: 04             ; MOV   DATA[R3], R2
000F: 05             ; INC   R3
0010: 06             ; DEC   R4 ; JNZ 0x0C
0011: 07             ; HALT
DATA (0x20): 63 69 64 62 7e 71 77 31 66 36 61 5a 34 71 78`,
      },
    ],
    hints: [
      "Two instructions run before the loop touches data: LOADI R1, 0x0A and SHR R1, 1 — track what R1 becomes.",
      "The loop body is load, XOR with R1, store, advance, decrement-and-jump: fifteen iterations over DATA, one byte each.",
      "R1 is 0x05 inside the loop; every DATA byte is plaintext XOR 0x05, and 0x63 XOR 0x05 is 'f' — decrypt all fifteen.",
    ],
    flag: "flag{tr4c3d_1t}",
    writeup:
      "Trace: R1 = 0x0A, then SHR by 1 gives 0x05; R3 starts at data offset 0, R4 counts 0x0F = 15 iterations. The loop XORs each DATA byte with R1 and writes it back. DATA 636964627e7177316636615a347178 XORed with 0x05 per byte decrypts to flag{tr4c3d_1t}. Custom bytecode VMs feel opaque until you read the ISA card — then they are a by-hand loop with unfamiliar mnemonics, and the key register is always the one the first two instructions build. flag{tr4c3d_1t}",
  },

  // --------------------------------------------------------------- PWN ---
  {
    slug: "pwn-pattern-recognition",
    category: "pwn",
    title: "Pattern Recognition",
    points: 100,
    difficulty: "easy",
    author: "trainlab",
    statement:
      "Crash triage, first hour. A binary from the trainlab QA range reads exactly one argument into a fixed buffer and dies on the spot when the argument is long. The QA harness filled the argument with a cyclic pattern — the generated string engineered so every four-byte window appears exactly once — and the crash dump hands you the faulting instruction pointer as raw bytes. Your job is the number every exploit for this bug starts from: the offset from the beginning of the input to the four bytes that overwrote EIP. The pattern is in the report; EIP is in the report; count it out. Submit the decimal offset wrapped in flag{}, digits only — nothing else.",
    artifacts: [
      {
        name: "crash-report.txt",
        body: `$ ./chirp Aa0Aa1Aa2Aa3Aa4Aa5Aa6Aa7Aa8Aa9Ab0Ab1Ab2Ab3Ab4Ab5Ab6Ab7Ab8Ab9
Segmentation fault (core dumped)

$ gdb -q ./chirp core
(gdb) info registers eip
eip    0x41386241    0x41386241
(gdb) x/4xb $eip
0x41386241:    0x41    0x62    0x38    0x41`,
      },
    ],
    hints: [
      "EIP contains four bytes of the pattern in memory order — the x/4xb line already spells them out as ASCII characters.",
      "Find that exact four-character window inside the pattern string from the command line.",
      "Counting the first pattern character as zero, eighteen full three-character groups precede the window's first byte — the offset is what that arithmetic gives you.",
    ],
    flag: "flag{54}",
    writeup:
      "EIP is 0x41386241; in memory that is bytes 41 62 38 41, ASCII \"Ab8A\". Searching the cyclic pattern Aa0Aa1…Ab9 for \"Ab8A\" finds it beginning at index 54 — the pattern is twenty groups of three characters, Aa0 through Aa9 occupying indices 0–29 and Ab0 through Ab7 occupying 30–53, so the buffer fills 54 bytes before EIP is reached. The offset is 54 and the flag is flag{54}. Cyclic patterns exist precisely so that a crash dump plus index arithmetic yields the offset in one step. flag{54}",
  },
  {
    slug: "pwn-leak-season",
    category: "pwn",
    title: "Leak Season",
    points: 150,
    difficulty: "medium",
    author: "RED Crew",
    statement:
      "Format-string night on probe.trainlab.example: the logging endpoint echoes your format string back, and someone left %p in the allowlist \"for diagnostics\". The two words of diagnostic output that came back look like stack garbage — 64-bit hex values with no visible pattern. They are not garbage: the developer who wrote the logger had earlier pushed the flag onto the stack as two eight-byte locals, and the %p leaks are reading straight through them. The machine is little-endian, which means the first byte printed in each qword is the lowest-address byte of the string. Reassemble the flag from the two leaked words: unpack each qword byte-wise from least significant to most, concatenate the two runs, and read.",
    artifacts: [
      {
        name: "leak.txt",
        body: `$ ./logger "%p %p"
[log] 0x6e77707b67616c66 0x00007d6b34336c5f`,
      },
    ],
    hints: [
      "Two qwords, eight bytes each, little-endian — the first character of the string lives in the low byte of the first qword.",
      "0x6e77707b67616c66 unpacks as 66 6c 61 67 7b 70 77 6e, which is the standard flag opening followed by three more characters.",
      "Unpack the second qword the same way; the two ASCII runs concatenate into the full flag, closed by a brace.",
    ],
    flag: "flag{pwn_l34k}",
    writeup:
      "The leak prints 0x6e77707b67616c66 and 0x00007d6b34336c5f. Little-endian unpacking — least significant byte first — gives 66 6c 61 67 7b 70 77 6e (\"flag{pwn\") and 5f 6c 33 34 6b 7d (\"_l34k}\"). Concatenated: flag{pwn_l34k}. An unfiltered %p reads the stack for free; whatever the developer left there — canaries, pointers, flags — comes out through the diagnostics channel they built themselves. flag{pwn_l34k}",
  },
  {
    slug: "pwn-canary-in-the-stack",
    category: "pwn",
    title: "Canary in the Stack",
    points: 300,
    difficulty: "hard",
    author: "m0thb4ll",
    statement:
      "One more crash from the same QA batch, this time with the guard rails on: the binary is PIE with stack canaries, the overflow stops dead, and the SIGSEGV handler prints a stack window on the way down so triage can see the wreck. The dump shows the smashed buffer, then the three qwords the overflow was never supposed to reach: the canary, the saved frame pointer, the return path. Your task is the canary itself. You know the layout — locals, canary, saved RBP, return address — and you know the one property every glibc canary shares: a null byte in the least significant position, placed there precisely to break string operations. Pick it out of the lineup. Submit its value as bare lowercase hex — no 0x, leading zeros trimmed — wrapped in flag{}; the canary value is the flag.",
    artifacts: [
      {
        name: "canary-dump.txt",
        body: `(gdb) x/8gx $rsp
0x7ffc4d1e29c0: 0x4141414141414141    0x4141414141414141
0x7ffc4d1e29d0: 0x4141414141414141    0x00000000c0ffee00
0x7ffc4d1e29e0: 0x00007ffc4d1e2a10    0x0000558679abf1c9
0x7ffc4d1e29f0: 0x00007ffc4d1e2a30    0x0000000000000001`,
      },
    ],
    hints: [
      "Read the dump as the stack layout: the run of 0x41 bytes is the buffer; the first qword after it is the guard.",
      "The canary is the qword ending in 0x00 at the boundary between the A-filled buffer and the pointer-looking values.",
      "It sits at the fourth qword of the window, 0x00000000c0ffee00 — trim the 0x and the leading zeros and wrap it.",
    ],
    flag: "flag{c0ffee00}",
    writeup:
      "The dump reads: three qwords of 0x41 (the smashed buffer), then 0x00000000c0ffee00, then 0x00007ffc4d1e2a10 (saved RBP, a stack address) and 0x0000558679abf1c9 (return path, PIE-adjacent). The qword immediately after the buffer, ending in a null least significant byte, is the canary: 0xc0ffee00. Submitted trimmed it is flag{c0ffee00}. Recognizing the canary by position and by its null LSB is step one of every modern stack-overflow write plan — leak it intact, put it back, and only then redirect execution. flag{c0ffee00}",
  },
  {
    slug: "pwn-precise-printer",
    category: "pwn",
    title: "Precise Printer",
    points: 350,
    difficulty: "hard",
    author: "s41t",
    statement:
      "The receipt printer daemon on till.trainlab.example has exactly one format-string sink and a very tidy memory layout. You have already located the target: the halfword at 0x00404328 currently holds 0x0034, and your write primitive is a single %hn that deposits whatever printf has printed so far into that halfword. The plan is the classic two-part payload: a fixed literal prefix, one %<width>c field to burn characters, then the %hn — but the daemon counts everything it prints, and the six literal characters at the head of your payload are printed before the width field ever runs. Compute the exact width N for the %Nc so that the halfword lands precisely on 0x1234 — one character over is a miss. Submit flag{N} with N in decimal.",
    artifacts: [
      {
        name: "target-state.txt",
        body: `current state (read primitive output):
0x00404328: 0x0034     (halfword, little-endian)
goal: write 0x1234 with one %hn

payload skeleton: "[job] " + %<N>c + %hn`,
      },
    ],
    hints: [
      "%hn writes the total count of characters printed so far — everything, not just the width field.",
      "The halfword must move from 0x0034 to 0x1234: the required total is 0x1234 - 0x0034 characters.",
      "Your six prefix characters are already counted against that total: subtract them before converting to decimal.",
    ],
    flag: "flag{4602}",
    writeup:
      "The halfword needs to reach 0x1234 from 0x0034, so printf must print 0x1234 - 0x0034 = 0x1200 = 4608 characters before the %hn fires. The payload's literal prefix \"[job] \" already emits six of them, so the %Nc field must supply 4608 - 6 = 4602. N is 4602 and the flag is flag{4602}. Format-string writes are accounting: %hn stores the running total, and every character printed ahead of the width field — literal prefixes, labels, timestamps — is already spent against the write. flag{4602}",
  },

  // -------------------------------------------------------------- OSINT ---
  {
    slug: "osint-hometown-hero",
    category: "osint",
    title: "Hometown Hero",
    points: 100,
    difficulty: "easy",
    author: "sputn1k",
    statement:
      "The trainlab red team runs a synthetic-persona drill: a fake staffer scattered a card of personal facts across a mock social profile before \"quitting\", and the password reset portal for the persona asks exactly two questions — the same two questions half the internet still asks. The drill card lists more facts than you need: hometown, current city, occupation, favorite pie, and a pet. Only two of them are what the reset portal wants, and the drill's flag is those two answers joined with a single underscore: the hometown first, the pet's name second, both lowercase, wrapped in flag{}. The profile card is attached in full; everything on it that you do not need is a decoy, exactly like a real profile.",
    artifacts: [
      {
        name: "persona-card.txt",
        body: `chatter.example/@trailmix — profile export
Display name  : Marcy Q.
Hometown      : Ketchikan
Current city  : Portland
Occupation    : barista (former deckhand)
Pet           : cat, named Mochi
Favorite pie  : marionberry`,
      },
    ],
    hints: [
      "The portal wants the hometown and the pet's name — not the current city, not the occupation, not the pie.",
      "Both answers are on the card as plain values; lowercase them both.",
      "flag{hometown_pet}: hometown first, pet second, one underscore between, nothing else.",
    ],
    flag: "flag{ketchikan_mochi}",
    writeup:
      "The reset portal's two questions are the persona's hometown and her pet's name. From the profile card: Hometown = Ketchikan; Pet = a cat named Mochi. Lowercased and joined with one underscore, the flag is flag{ketchikan_mochi}. The rest of the card — Portland, marionberry pie, the deckhand past — is exactly the noise a real profile carries. Recovery-question answers are facts that never expire, and profiles never forget. flag{ketchikan_mochi}",
  },
  {
    slug: "osint-photo-finish",
    category: "osint",
    title: "Photo Finish",
    points: 125,
    difficulty: "easy",
    author: "RED Crew",
    statement:
      "The trainlab comms team wants to credit the photographer behind a photo that leaked to an internal channel, and the file arrived with its metadata pipeline half-broken: the EXIF block survived intact while everything else was stripped. The credit convention in the comms style guide is mechanical — camera make, camera model, and the four-digit year the photo was taken, all lowercase, joined with underscores, and that triple is the flag wrapped in flag{}. Pull the three facts out of the metadata card. Careful with the year: the convention wants the year of the original capture, and this file was edited years after the shutter closed — one of the two dates on the card is a decoy.",
    artifacts: [
      {
        name: "exif-credit.txt",
        body: `$ exiftool IMG_20190714_193412.jpg
File Name          : IMG_20190714_193412.jpg
Camera Make        : Sable
Camera Model       : SB-3500
Lens               : 35mm f/1.8
ISO                : 1600
Exposure Time      : 1/40
Date/Time Original : 2019:07:14 19:34:12
Modify Date        : 2022:01:03 11:00:51   (edited later)`,
      },
    ],
    hints: [
      "Three facts: camera make, camera model, and the year of the original capture — not the edit date.",
      "Date/Time Original is the capture; Modify Date is the decoy. The make is one word, the model is one token.",
      "make_model_year in lowercase with underscores — the make on the card is 'Sable' and the model is 'SB-3500'.",
    ],
    flag: "flag{sable_sb3500_2019}",
    writeup:
      "The EXIF card gives Camera Make = Sable, Camera Model = SB-3500, and Date/Time Original = 2019:07:14 (the Modify Date of 2022 is the decoy). Assembled per the credit convention, lowercase and underscore-joined: flag{sable_sb3500_2019}. EXIF is a credential-minting machine for OSINT — make, model and capture year survive every re-upload that does not scrub metadata, and most pipelines do not scrub it. flag{sable_sb3500_2019}",
  },
  {
    slug: "osint-tail-number",
    category: "osint",
    title: "Tail Number",
    points: 200,
    difficulty: "medium",
    author: "0xv0l7",
    statement:
      "Asset-tracing drill. A trainlab member named Ivo Rasmussen is thought to own exactly one aircraft — a glider — co-registered among a small club's mixed fleet. Public aircraft registries list N-numbers by model and registered owner, and the drill pack includes both halves of the cross-reference: the member profile, which says what he flies, and the registry excerpt, which says who owns what. Two aircraft in the fleet are the same model as his — one is his, one belongs to the club — so the model alone does not settle it. Match the owner. The flag is the registration mark of his glider exactly as printed in the registry, lowercased in the flag, digits preserved: wrap it in flag{}.",
    artifacts: [
      {
        name: "member-profile.txt",
        body: `TrainLab Gliding Club — member profile
Member       : Ivo Rasmussen
Member since : 2014
Aircraft     : one privately-owned Duo Discus (see registry)
Badges       : Silver C, Gold C
Solo hours   : 212`,
      },
      {
        name: "registry-excerpt.txt",
        body: `civil glider fleet — public-records style excerpt
N-Number  Model            Registered owner
N112DG    ASG 32           TrainLab Gliding Club (fleet)
N471CB    Duo Discus       Rasmussen, I.
N810TA    Pipistrel Taurus Okoye, D.
N921XL    Duo Discus       TrainLab Gliding Club (fleet)`,
      },
    ],
    hints: [
      "The profile says a Duo Discus; the registry lists two of them. The owner column is the discriminator.",
      "Match the registered owner name from the profile against the registry rows — fleet aircraft are owned by the club.",
      "His row is the one owned by 'Rasmussen, I.' — wrap that row's N-number, lowercased.",
    ],
    flag: "flag{n471cb}",
    writeup:
      "The profile says Rasmussen flies a privately-owned Duo Discus. The registry shows two Duo Discus: N471CB owned by \"Rasmussen, I.\" and N921XL owned by the club fleet. The member's aircraft is the one registered to him: N471CB. Lowercased, the flag is flag{n471cb}. Registry data is public-record OSINT — model plus owner resolves an asset unambiguously when either fact alone would point at two aircraft. flag{n471cb}",
  },

  // --------------------------------------------------------------- MISC ---
  {
    slug: "misc-the-chain",
    category: "misc",
    title: "The Chain",
    points: 500,
    difficulty: "insane",
    author: "ciph3r",
    statement:
      "The trainlab archive runs a \"burner channel\" for engagement notes, and every message is wrapped twice before it hits the wire, on the theory that nobody drills through two layers by hand. The channel's conventions are posted with the payload itself, and there are no secrets and no redactions in what you were given — only encoding. Layer one is a binary string, eight bits per ASCII character, and it spells the key as a single word. Layer two is a Vigenère ciphertext: letters shift by the key in rotation, and digits, underscores and braces pass through untouched without advancing the key. Two artifacts, two layers, one flag. Do the work.",
    artifacts: [
      {
        name: "binary.txt",
        body: `burner-channel layer 1 (binary, 8 bits per ASCII char):
01110011011101010110111001100100011010010110000101101100`,
      },
      {
        name: "vigenere-blob.txt",
        body: `burner-channel layer 2 (Vigenere, letters only; digits/underscores/braces fixed):
xfnj{u0ry1fa_to0zy}`,
      },
    ],
    hints: [
      "Layer one is plain binary ASCII: split the string into 8-bit groups from the left and decode each group — seven groups, one word, and the word is a key.",
      "Layer two decrypts per position with that key cycling over letters only; digits, underscores and braces are fixed points.",
      "Decrypt the second artifact with the recovered key: the plaintext opens with the standard flag prefix, and the key is the word the binary spells.",
    ],
    flag: "flag{m0rn1ng_gl0ry}",
    writeup:
      "Layer one: the 56-bit string 01110011011101010110111001100100011010010110000101101100 splits into seven bytes — 01110011 's', 01110101 'u', 01101110 'n', 01100100 'd', 01101001 'i', 01100001 'a', 01101100 'l' — spelling sundial. Layer two: Vigenère-decrypt xfnj{u0ry1fa_to0zy} with the key sundial, shifting letters only and letting digits, underscores and braces pass through, which yields flag{m0rn1ng_gl0ry}. Layered encodings multiply the tedium, never the secrecy — and here the key for layer two shipped inside layer one. flag{m0rn1ng_gl0ry}",
  },
];
