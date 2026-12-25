import type { CtfMachineSeed } from "./types";

/**
 * CTF machines — 4 multi-stage boxes (user -> root style), 3 stages each.
 * OS mix: 2 Linux (larkspur easy, warpstone hard) / 2 Windows (thimble, gallows).
 * Every stage prompt embeds the data needed to derive that stage's flag
 * (nmap banners, config snippets, Kerberos output, SAM rows, sudo rules, group lists).
 */
export const CTF_MACHINES: CtfMachineSeed[] = [
  // ---------------------------------------------------------- LARKSPUR ---
  {
    slug: "larkspur",
    name: "larkspur",
    difficulty: "easy",
    points: 100,
    os: "Linux",
    brief:
      "An aging order-processing box for a florist chain. Straightforward foothold, a careless backup config, and a sudo rule nobody ever audited. Three flags, one watering can.",
    attackPath:
      "Recon is done for you: 10.10.10.24 answers on 21, 22 and 80 only. The engagement notes say the FTP banner caught the intern's eye during enumeration — old software on an old flower server.",
    stages: [
      {
        stage: 1,
        name: "Front Door",
        prompt:
          "Your nmap sweep of the florist's order server came back clean and boring — until you read the version column:\n\nNmap scan report for 10.10.10.24\nPORT   STATE SERVICE VERSION\n21/tcp open  ftp     vsftpd 2.3.4\n22/tcp open  ssh     OpenSSH 7.4 (protocol 2.0)\n80/tcp open  http    Apache httpd 2.4.6 ((Unix))\n\nThat FTP daemon version is not merely old — that build shipped with a backdoor that made headlines when it was pulled from mirrors within days of discovery. The engagement expects you to name the flaw before you touch it. Wrap the CVE ID of the backdoor (dashes as underscores) in flag{} and claim the foothold flag.",
        flag: "flag{cve_2011_2523}",
        hint:
          "The backdoored build's CVE year matches the year the 2.3.4 tarball was replaced on mirrors; NVD has the ID.",
      },
      {
        stage: 2,
        name: "The Ledger",
        prompt:
          "The backdoor handed you a shell as the ftp daemon user. Sweeping /home turns up one live directory: /home/florist/.bkp/ holds a database client config somebody forgot to purge before the box was imaged:\n\n[client]\nhost   = 10.10.10.24\nuser   = root\npassword = snapdragon7\n\nThe florist keeps the stage flag inside the database credential. Wrap the password value in flag{}.",
        flag: "flag{snapdragon7}",
        hint:
          "MySQL .cnf files keep plaintext user and password lines — the flag is the value on the password line, nothing more.",
      },
      {
        stage: 3,
        name: "Watering Can",
        prompt:
          "Pivoting through the web app you now run as www-data, and you check your sudo standing:\n\nMatching Defaults entries for www-data:\n    env_reset, secure_path\n\nUser www-data may run the following commands on larkspur:\n    (root) NOPASSWD: /usr/sbin/reboot, /usr/bin/find, /usr/bin/hostname\n\nThree binaries, NOPASSWD, root. Two of them do exactly what their names say and nothing else; the third is listed on GTFOBins and turns sudo into a root shell with one well-known argument. Wrap the basename of the binary that gives you root in flag{}.",
        flag: "flag{find}",
        hint:
          "GTFOBins rates find as a sudo-to-shell binary via -exec; reboot and hostname are dead ends.",
      },
    ],
    writeup:
      "Stage one: the nmap banner reads vsftpd 2.3.4 — the build that shipped with a malicious backdoor listening on port 6200, withdrawn from mirrors within days of discovery. Its CVE is 2011-2523, so the foothold flag is flag{cve_2011_2523}. Stage two: the shell lands as the daemon user, and /home/florist/.bkp/florist.cnf is a plaintext MySQL client config — the password line reads snapdragon7, and the user flag is flag{snapdragon7}; config files left in home directories are the oldest credential leak in the book. Stage three: sudo -l shows three NOPASSWD root binaries, and only find is on GTFOBins — sudo find with -exec hands you an immediate root shell, so the root flag is flag{find}. Larkspur is the easy pattern in miniature: banner to CVE, config to credential, misconfiguration to shell.",
  },

  // ----------------------------------------------------------- THIMBLE ---
  {
    slug: "thimble",
    name: "thimble",
    difficulty: "medium",
    points: 200,
    os: "Windows",
    brief:
      "A tailor-shop Windows host that still runs the 2011 point-of-sale build. Legacy OS, a chatty PowerShell history, and a registry that never forgets an autologon.",
    attackPath:
      "10.10.10.31 answers on 139, 445 and 3389. Enumeration shows an SMBv1-only workgroup box; the shop's owner says the machine \"hasn't been reimaged since the POS install\".",
    stages: [
      {
        stage: 1,
        name: "Loose Thread",
        prompt:
          "Your SMB probe of the shop floor box returns a banner that ends the question of how you get in:\n\nNmap scan report for 10.10.10.31\nPORT     STATE SERVICE       VERSION\n139/tcp  open  netbios-ssn   Windows 7 Professional 7601 Service Pack 1\n445/tcp  open  microsoft-ds  Windows 7 Professional 7601 Service Pack 1 (SMBv1 enabled)\n3389/tcp open  ssl/ms-wbt-server Terminal Services\n\nA Windows 7 SP1 machine speaking SMBv1 to the world is the textbook victim of the 2017 wormable SMB family — the flaw whose exploit was leaked, never patched here, and then wormed across the internet that year. Name the primary CVE of that flaw for this banner (dashes as underscores) and wrap it in flag{}.",
        flag: "flag{cve_2017_0144}",
        hint:
          "MS17-010's most-quoted CVE ID is the one everyone means by EternalBlue; wrap it with underscores for dashes.",
      },
      {
        stage: 2,
        name: "Pincushion",
        prompt:
          "EternalBlue hands you a shell as the local shop user. Hunting for credentials, you recover the PowerShell console history from C:\\Users\\shopkeep\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt:\n\nGet-ChildItem C:\\sales\n$pw = \"cDFudGhyZWFk\"\n$sec = ConvertTo-SecureString $pw -AsPlainText -Force\nrunas /user:THIMBLE\\shopkeep cmd\n\nThe shopkeep stored a password in that history as a base64 literal before feeding it to ConvertTo-SecureString. Decode the literal and wrap the password it holds in flag{}.",
        flag: "flag{p1nthread}",
        hint:
          "ConvertTo-SecureString -AsPlainText takes the literal in the clear — the history line just has it base64-encoded; decode cDFudGhyZWFk.",
      },
      {
        stage: 3,
        name: "Needlework",
        prompt:
          "With the shopkeep session under your control you go after the machine's real prize: the autologon credential, stored where Windows keeps it, in the clear, for any admin to query:\n\nHKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\n    AutoAdminLogon   REG_SZ   1\n    DefaultUserName  REG_SZ   Administrator\n    DefaultPassword  REG_SZ   n33dl3w0rk\n\nThis box logs the local Administrator in automatically at every boot. Wrap the autologon password value in flag{}.",
        flag: "flag{n33dl3w0rk}",
        hint:
          "Winlogon's DefaultPassword is the cleartext autologon credential; the flag is the REG_SZ value on that line.",
      },
    ],
    writeup:
      "Stage one: the nmap banner is Windows 7 Professional SP1 with SMBv1 enabled — the classic EternalBlue target, and MS17-010's primary CVE is 2017-0144, so the foothold flag is flag{cve_2017_0144}. Stage two: the recovered PSReadLine history shows shopkeep building a SecureString from a base64 literal; decoding cDFudGhyZWFk gives p1nthread, and the user flag is flag{p1nthread} — PowerShell history is a credentials file nobody means to write. Stage three: with control of the shopkeep session, the Winlogon key shows AutoAdminLogon enabled with DefaultUserName Administrator and DefaultPassword n33dl3w0rk — a cleartext autologon credential the box re-enters at every boot, so the root flag is flag{n33dl3w0rk}. Thimble is the legacy-Windows pattern end to end: banner to CVE, history to password, registry to the admin's own key.",
  },

  // ----------------------------------------------------------- GALLOWS ---
  {
    slug: "gallows",
    name: "gallows",
    difficulty: "medium",
    points: 250,
    os: "Windows",
    brief:
      "A domain controller for gallows.trainlab.example — one of those lazy single-forest domains: pre-auth optional, local hashes lying around, and krbtgt one DCSync away from disaster.",
    attackPath:
      "The DC at 10.10.10.40 answers on 53, 88, 135, 389, 445, 464, 636, 3268 — a textbook domain-controller fingerprint. Anonymous LDAP enumeration returned the username list; the rest is up to you.",
    stages: [
      {
        stage: 1,
        name: "The Roast",
        prompt:
          "Anonymous LDAP gave you the user list, and your Kerberos user enumeration against gallows.trainlab.example returns one entry that stands out from the service accounts:\n\n[*] merc            : preauth required\n[*] svc-backup      : preauth required\n[*] svc-helpdesk    : NO PREAUTH REQUIRED   <- flagged\n[*] krbtgt          : preauth required\n\nAn account that skips Kerberos pre-authentication hands its AS-REP to anyone who asks — and that response can be cracked offline like a hash. The engagement wants the name of the technique, spelled exactly the way the Rubeus action spells it: one lowercase word, no underscores, no hyphens. Wrap it in flag{}.",
        flag: "flag{asreproast}",
        hint:
          "Rubeus names the harvest-and-crack action for no-preauth accounts with one lowercase word; the flag is that word.",
      },
      {
        stage: 2,
        name: "Hash Row",
        prompt:
          "You cracked the roast and came back with a shell. Later, with local SAM access, you dump the box's local accounts and get three rows in the familiar LM:NT format:\n\n500   Administrator : aad3b435b51404eeaad3b435b51404ee:b33fb33fdead0000feedf00db33fcafe\n501   Guest         : aad3b435b51404eeaad3b435b51404ee:31d6cfe0d16ae931b73c59d7a0c089c0\n1010  svc-pos       : aad3b435b51404eeaad3b435b51404ee:6f2d3b2f9e8a1d0c7a4b5c6d7e8f9a0b\n\nOne of these rows belongs to the built-in local Administrator, and its NT hash is the stage flag. The empty hash on one row is a decoy belonging to a disabled account. Wrap the Administrator's 32-hex NT hash in flag{}, lowercase, no 0x.",
        flag: "flag{b33fb33fdead0000feedf00db33fcafe}",
        hint:
          "RID 500 is the built-in Administrator; the famous 31d6cfe0… row is the empty-password hash on Guest — a decoy.",
      },
      {
        stage: 3,
        name: "The Crown",
        prompt:
          "Domain admin at last. You run a DCSync against gallows.trainlab.example and extract the krbtgt account's NT hash — the key that signs every ticket-granting ticket in the domain. With that hash you can mint arbitrary domain tickets no patch can revoke: any user, any group memberships, valid for as long as you care to keep them — ten years if you like. The stage flag is the name of the forged-credential technique this enables: two words, underscore-joined, lowercase. Wrap it in flag{}.",
        flag: "flag{golden_ticket}",
        hint:
          "krbtgt's hash forges TGTs for any user with any group memberships — the persistence technique named after the cinema ticket that admits anyone.",
      },
    ],
    writeup:
      "Stage one: the enumeration flags svc-helpdesk with \"NO PREAUTH REQUIRED\" — accounts without Kerberos pre-authentication leak crackable AS-REP material, and the technique (and the Rubeus action that harvests it) is asreproast: the flag is flag{asreproast}. Stage two: the SAM dump has three rows; RID 500 is the built-in local Administrator, whose NT hash b33fb33fdead0000feedf00db33fcafe is the stage flag — flag{b33fb33fdead0000feedf00db33fcafe} — while the famous 31d6cfe0… row is the empty-password hash on Guest and svc-pos is a red herring. Stage three: DCSync on krbtgt yields the domain's TGT-signing key; forging tickets with it is golden-ticket persistence, so the root flag is flag{golden_ticket}. Gallows is the standard AD attack chain in miniature: roast the lazy account, read the SAM correctly, and take the domain's crown key.",
  },

  // --------------------------------------------------------- WARPSTONE ---
  {
    slug: "warpstone",
    name: "warpstone",
    difficulty: "hard",
    points: 350,
    os: "Linux",
    brief:
      "A crypto-broker analytics host that mistakes obfuscation for security. Three doors, three derivations — every key is taped to the wall next to its lock.",
    attackPath:
      "10.10.10.55 exposes 22, 443 and an internal heartbeat API on 8080 behind a basic-auth relay. The engagement brief includes one captured monitoring request to get you started; the rest of the box is yours to work.",
    stages: [
      {
        stage: 1,
        name: "Cold Read",
        prompt:
          "The monitoring agent on your workstation speaks to the analytics API on 10.10.10.55:8080 through a basic-auth relay, and the brief includes one captured request, verbatim:\n\nGET /api/v1/heartbeat HTTP/1.1\nHost: warpstone.trainlab.example:8080\nAuthorization: Basic c3ZjX2FwaTpiYXNpbGlzazY=\nUser-Agent: metrics/1.4\n\nBasic auth is a base64 of username:password — the colon is the boundary. Decode the header, take the password half, and wrap it in flag{}.",
        flag: "flag{basilisk6}",
        hint:
          "Authorization: Basic is literally base64 of \"user:pass\" — decode the blob and split on the colon.",
      },
      {
        stage: 2,
        name: "Archive Room",
        prompt:
          "The API account is a service user, and its reach into the daemon's home turns up the config at /opt/warpstone/etc/warpd.ini:\n\n[daemon]\nlisten = 0.0.0.0:8443\nmetrics = on\n\n[db]\nuser = warp\n; ops convention: passwords at rest stored ROT13'd\npassword = fgbarphggre\n\nThe comment in the config is the ops team telling on themselves. Decode the database password and wrap it in flag{}.",
        flag: "flag{stonecutter}",
        hint:
          "The comment says ROT13: apply it to the password line — thirteen positions forward or back, it is the same road.",
      },
      {
        stage: 3,
        name: "Root Cellar",
        prompt:
          "Your shell is the service user quant, and the usual Linux loot comes up empty — no sudo misconfig, no SUID surprises. But the account's group memberships are not empty:\n\n$ id\nuid=1000(quant) gid=1000(quant) groups=1000(quant),27(sudo),999(docker)\n$ ls -l /var/run/docker.sock\nsrw-rw---- 1 root docker 0 /var/run/docker.sock\n\nOne of those groups is functionally root on this host: its socket spawns privileged containers that mount the host filesystem, and the host has no defenses wired against it. The root flag is the one-word name of that runtime. Wrap it in flag{}.",
        flag: "flag{docker}",
        hint:
          "Membership in the docker group means controlling the docker socket, and a privileged container with the host mounted is game over; the flag is the runtime's name.",
      },
    ],
    writeup:
      "Stage one: the captured request carries Authorization: Basic c3ZjX2FwaTpiYXNpbGlzazY=; basic auth is base64 of user:password, and decoding gives svc_api:basilisk6 — the password half is the flag flag{basilisk6}. Stage two: the daemon config's comment confesses that stored passwords are ROT13'd; fgbarphggre rotated thirteen places is stonecutter, so the user flag is flag{stonecutter} — obfuscation inside a config file is a plaintext credential with extra steps. Stage three: the service account sits in the docker group alongside root, and the docker socket is group-writable; a privileged container mounting the host disk is instant root, so the root flag is flag{docker}. Warpstone's lesson is that hard boxes are often three soft doors in a trench coat: read the header, read the comment, read the group list.",
  },
];
