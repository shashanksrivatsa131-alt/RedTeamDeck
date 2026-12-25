import type { ExamSeed } from "./types";

/**
 * MOB-801 — Mobile Exploitation Exam (RED Certified Mobile Exploitation Operator).
 * 100 questions: 64 MCQ + 12 multi-select + 14 hands-on artifact scenarios + 10
 * in-console practical labs = 1,340 points. CPTS/OSCP-grade mobile offense across
 * Android and iOS: ART/Zygote/Binder internals, apktool/jadx static analysis,
 * Frida/objection runtime instrumentation, Keychain and provisioning-profile
 * security, mitmproxy and SSL-pinning network attacks, mobile API weaknesses
 * (BOLA, PKCE, JWT), real banking-trojan and MaaS malware families, ARM64
 * native reversing, device forensics (WAL/FBE/backups) and mobile red-team
 * tradecraft. All targets, companies and infrastructure are simulated.
 */
export const EXAM_MOB801: ExamSeed = {
  slug: "mob-801",
  name: "Mobile Exploitation Exam",
  cert: "RED Certified Mobile Exploitation Operator",
  level: "hard",
  brief:
    "MOB-801 certifies operators on Android and iOS exploitation at CPTS/OSCP grade and above. The 100 questions mix knowledge items on ART/Binder internals, Keychain ACLs and real malware families, hands-on artifact scenarios — jadx output, mitmproxy flows, keychain dumps, ARM64 disassembly — and in-console practical labs where you triage APKs, hook runtimes with Frida, pivot over SSH and capture rtd{...} flags. Pass at 70% within 150 minutes to earn the certification.",
  durationMin: 150,
  passPct: 70,
  xp: 1100,
  questions: [
    // ---- Q1 zygote parentage ----
    {
      idx: 1,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "On a rooted lab device you run `adb shell ps -A -o USER,PID,PPID,NAME`:\n\n" +
        "    USER     PID  PPID NAME\n" +
        "    u0_a89   4183   847 com.nordfield.bank\n" +
        "    u0_a90   4302   847 com.halcyon.loyalty\n" +
        "    u0_a214  4377   847 com.polaris.dispatch\n" +
        "    root       847     1 zygote64\n" +
        "    root       849     1 zygote\n\n" +
        "All three apps share PPID 847. What is the platform reason, and what does it buy?",
      options: [
        "Zygote forks every app process; the preloaded ART runtime, framework classes and resources are inherited as copy-on-write pages, so app starts are fast and per-app memory overhead stays low.",
        "All apps re-link bionic and preload their dex out of the shared /data/dalvik-cache, which is why the parent matches.",
        "ActivityManager started the three apps in the same launch window, so they share a supervisor parent until first draw.",
        "The device is compromised — app processes parented outside init is the classic signature of a Zygote injection (Triada-class).",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Zygote preloads the ART runtime, framework classes and common resources once at boot; every app is a fork of it, so siblings share those pages copy-on-write and zygote's own parent is init (PID 1). That is the designed fast-start/low-memory mechanism, not an anomaly — a Triada-style injection would show up as unexpected code mapped inside zygote, not as ordinary zygote parentage. The other options invent a batch launcher, a dalvik-cache model that does not exist post-ART, or misread fork semantics.",
      },
    },
    // ---- Q2 r8 retrace ----
    {
      idx: 2,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "A vendor ships R8-processed release builds. A field crash report from that exact build version reads:\n\n" +
        "    at a.b.c(:27)\n" +
        "    at a.b.d(:14)\n" +
        "    at com.nordfield.bank.ui.PayActivity(:88)\n\n" +
        "The vendor's mapping.txt for that build is available to you. What recovers the real frames?",
      options: [
        "Run the trace through R8's retrace (or ProGuard retrace) with that build's mapping.txt — it maps obfuscated names back to original classes, methods and line numbers.",
        "Load the release APK in jadx — the decompiler restores original identifiers from dex debug info.",
        "Run aapt dump badging — original class names are kept in the manifest section.",
        "Diff the release APK against a debug build of the same app; identical layout reveals the names.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "R8 renames classes/methods and emits mapping.txt precisely so obfuscated stack traces can be retraced — that is the supported path (retrace with the mapping for the exact build version; per-version mappings matter because names differ between builds). jadx cannot restore names R8 removed: the original identifiers no longer exist in the dex, and mapping.txt is a build artifact kept by the vendor, never shipped inside the APK. aapt reads manifest metadata, not code symbols, and debug/release builds are not name-layout equivalent.",
      },
    },
    // ---- Q3 ART/zygote truths ----
    {
      idx: 3,
      type: "multi",
      domain: "Android Internals",
      points: 10,
      prompt:
        "Select EVERY statement that is true of ART, Zygote and app process startup on a modern Android device.",
      options: [
        "Every app process is forked from Zygote, so the ART runtime and framework classes begin as copy-on-write shared pages across apps.",
        "ART can AOT-compile app dex with dex2oat and promote hot paths later using runtime/JIT profiles — e.g. a `pm compile` pass with a speed-profile.",
        "Zygote executes each app's Application.onCreate itself, so all apps share one Dalvik heap.",
        "After fork, each app process re-parses its manifest and re-links bionic from scratch before main.",
        "A background dex2oat/compile pass can pre-warm cold code, cutting first-launch JIT cost.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 4],
        explain:
          "Zygote's COW fork and ART's tiered compilation (interpreted → JIT → profile-guided AOT via dex2oat) are the true statements, and pre-compiling cold paths is exactly what `pm compile`/background dexopt exist for. Zygote does not run app code on a shared heap — each process is a separate fork with its own heap after Application attach — and inherited mappings mean no per-app re-link of bionic or manifest re-parse at fork time.",
      },
    },
    // ---- Q4 network security config scope ----
    {
      idx: 4,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "The Nordfield bank app ships this network_security_config.xml:\n\n" +
        "    <network-security-config>\n" +
        "      <base-config cleartextTrafficPermitted=\"false\"/>\n" +
        "      <domain-config cleartextTrafficPermitted=\"true\">\n" +
        "        <domain includeSubdomains=\"true\">cdn.nordfield-labs.example</domain>\n" +
        "      </domain-config>\n" +
        "    </network-security-config>\n\n" +
        "Which statement is correct?",
      options: [
        "Cleartext HTTP is allowed only for cdn.nordfield-labs.example and its subdomains; every other destination must use TLS or the runtime rejects the socket with a cleartext-not-permitted error.",
        "includeSubdomains widens the exception to every domain under the .example TLD.",
        "Because a domain-config exists, it overrides base-config app-wide, so the app is effectively cleartext-everywhere.",
        "domain-config entries are honored only while the device is on a metered network.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "NSC composes by most-specific match: base-config sets the default (no cleartext), and the domain-config grants a cleartext exception only to the hosts it lists, with subdomains included because of the attribute — nothing more. The exception is host-scoped, not TLD-scoped, a domain-config never widens past its own <domain> entries, and NSC has no metered-network semantics. This is also the exact pattern an on-path attacker hunts for: any host listed cleartext-permitted is a downgrade target.",
      },
    },
    // ---- Q5 PRACTICAL APK reversing station ----
    {
      idx: 5,
      type: "practical",
      domain: "Static Analysis",
      points: 30,
      prompt: "IN-CONSOLE LAB — APK reversing station: triage a smishing-delivered banking sample.",
      practical: {
        brief:
          "A smishing wave pushed a fake 'Kastella Bank security update' APK (case KB-104). The sample and its apktool tree are parked on the reversing station rev-ws-03. Stage-2 is woken by an exported receiver and reads its relay configuration from the app's assets — you need the campaign token that configuration carries.",
        task:
          "Triage the KB-104 sample: identify the exported wake-up component in the decoded manifest, follow the relay component into the app's assets, and submit the campaign token carried in the relay configuration.",
        format: "rtd{snake_case_words}",
        env: {
          host: "rev-ws-03",
          user: "mobrev",
          os: "Ubuntu 22.04 (mobile reversing station)",
          motd: "rev-ws-03 — case KB-104 — all data simulated",
          files: {
            "/home/mobrev/README.txt":
              "CASE KB-104 — fake 'Kastella Bank security update' pushed by smishing\n" +
              "==========================================================\n" +
              "The sample and its apktool tree are under /opt/cases/kb104/:\n" +
              "  sample.apk                   the pulled APK (do not install)\n" +
              "  apktool/AndroidManifest.xml  decoded manifest\n" +
              "  apktool/smali/...            decompiled dalvik\n" +
              "  apktool/assets/              app assets\n" +
              "\n" +
              "Desk triage order for this case:\n" +
              "  aapt dump badging /opt/cases/kb104/sample.apk\n" +
              "  cat /opt/cases/kb104/apktool/AndroidManifest.xml\n" +
              "  grep -r -i relay /opt/cases/kb104/apktool/\n" +
              "\n" +
              "Goal: find how stage-2 is woken, follow it into the assets, and\n" +
              "submit the campaign token embedded in the relay configuration\n" +
              "(standard rtd{...} submission format).",
            "/home/mobrev/.bash_history":
              "aapt dump badging /opt/cases/kb104/sample.apk\n" +
              "cat /opt/cases/kb104/apktool/AndroidManifest.xml\n" +
              "grep -r -i relay /opt/cases/kb104/apktool/\n" +
              "cat /opt/cases/kb104/apktool/smali/com/relay/BootReceiver.smali\n" +
              "cat /opt/cases/kb104/apktool/assets/relay.cfg\n" +
              "cat /opt/cases/kb104/notes.txt",
            "/opt/cases/kb104/sample.apk":
              "PK\\x03\\x04 ... (binary APK container — cat is useless here;\n" +
              "use aapt dump badging / apktool d; the decoded tree is already\n" +
              "at /opt/cases/kb104/apktool/)",
            "/opt/cases/kb104/apktool/AndroidManifest.xml":
              "<?xml version=\"1.0\"?>\n" +
              "<manifest package=\"com.kastella.securityupdate\"\n" +
              "    versionCode=\"104\" versionName=\"1.0.4\">\n" +
              "  <uses-permission android:name=\"android.permission.RECEIVE_SMS\"/>\n" +
              "  <uses-permission android:name=\"android.permission.INTERNET\"/>\n" +
              "  <application android:label=\"Kastella Security\" android:allowBackup=\"false\">\n" +
              "    <receiver android:name=\"com.relay.BootReceiver\" android:exported=\"true\">\n" +
              "      <intent-filter>\n" +
              "        <action android:name=\"android.intent.action.BOOT_COMPLETED\"/>\n" +
              "        <action android:name=\"android.provider.Telephony.SMS_RECEIVED\"/>\n" +
              "      </intent-filter>\n" +
              "    </receiver>\n" +
              "    <service android:name=\"com.relay.PushSvc\" android:exported=\"false\"/>\n" +
              "  </application>\n" +
              "</manifest>",
            "/opt/cases/kb104/apktool/smali/com/relay/BootReceiver.smali":
              ".class public Lcom/relay/BootReceiver;\n" +
              ".super Landroid/content/BroadcastReceiver;\n" +
              "\n" +
              "; onReceive(BOOT_COMPLETED | SMS_RECEIVED)\n" +
              ";   1. com.relay.Cfg.load(ctx)  -> reads assets/relay.cfg\n" +
              ";   2. com.relay.PushSvc.forward(pdu, sender, body)\n" +
              ";   3. java/net/URL.<init>(c2) -> dispatch\n" +
              "; full java view: jadx /opt/cases/kb104/sample.apk",
            "/opt/cases/kb104/apktool/assets/relay.cfg":
              "# relay build 104 (case kb-104)\n" +
              "c2_host=gate.kastella-relay.example\n" +
              "c2_port=443\n" +
              "wake=BOOT_COMPLETED,SMS_RECEIVED\n" +
              "forward=pdu,sender,body\n" +
              "campaign_token=rtd{exported_receiver_sms_relay}\n" +
              "# token doubles as the case submission — submit as-is",
            "/opt/cases/kb104/notes.txt":
              "analyst notes (kb-104):\n" +
              "- Joker-style carrier billing ruled out (no WAP/SMS billing flow in dex)\n" +
              "- no overlay components; class is a relay/stealer, not an overlay trojan\n" +
              "- signature: v2 only (apksigner verify: v2 true, v1 false)",
          },
          commands: {
            "aapt dump badging":
              "package: name='com.kastella.securityupdate' versionCode='104'\n" +
              "application-label: 'Kastella Security'\n" +
              "sdkVersion: '28'  targetSdkVersion: '34'\n" +
              "uses-permission: android.permission.RECEIVE_SMS\n" +
              "uses-permission: android.permission.INTERNET\n" +
              "native-code: none",
            "apksigner verify":
              "Verifying using v1 scheme (JAR signing): false\n" +
              "Verifying using v2 scheme (APK Signature Scheme v2): true\n" +
              "Verifiers: 1 cert: CN=Kastella Relay, O=KB",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{exported_receiver_sms_relay}"],
        explain:
          "The decoded manifest shows the exported com.relay.BootReceiver catching BOOT_COMPLETED and SMS_RECEIVED with no permission gate — the wake-up surface. The smali confirms onReceive loads com.relay.Cfg, which reads assets/relay.cfg; that config carries the campaign token. Chain: manifest (exported receiver) → smali (Cfg.load) → assets/relay.cfg (token) — the standard apktool/jadx single-sample triage path.",
      },
    },
    // ---- Q6 frida secondary classloader ----
    {
      idx: 6,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "Your Frida script starts with:\n\n" +
        "    Java.perform(function () {\n" +
        "      var V = Java.use('com.nordfield.pay.LegacyVault');\n" +
        "      // ... hooks\n" +
        "    });\n\n" +
        "and dies with:\n\n" +
        "    Error: java.lang.ClassNotFoundException: com.nordfield.pay.LegacyVault\n\n" +
        "jadx shows the class exists inside classes2.dex and is loaded at runtime by a plugin classloader after login. What is the correct fix?",
      options: [
        "Enumerate classloaders, switch Java.classFactory.loader to the one that already loaded classes2.dex, then Java.use() the class.",
        "Attach with frida -U before the app starts — the class is only visible during early startup.",
        "Downgrade frida-server — modern builds dropped secondary-dex lookups.",
        "The class cannot be hooked at all from Frida; patch the dex on disk instead.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Java.use() resolves through Frida's class factory, which points at the app's initial classloader by default; a class loaded later by a custom/plugin classloader is invisible until you re-point the factory. The documented recipe is Java.enumerateClassLoaders(), set Java.classFactory.loader to the matching loader, then Java.use(). Attaching earlier makes it worse (the loader does not exist yet), no frida-server version dropped this, and runtime hooking is exactly the tool for lazily loaded dex code.",
      },
    },
    // ---- Q7 manifest danger audit ----
    {
      idx: 7,
      type: "multi",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "Reviewing a merged release manifest you find:\n\n" +
        "    <application android:allowBackup=\"true\" android:debuggable=\"true\" ...>\n" +
        "      <receiver android:name=\".SmsRelay\" android:exported=\"true\"> ... </receiver>\n" +
        "    </application>\n\n" +
        "Select EVERY statement that is a true, defensible finding.",
      options: [
        "A v2 APK signature makes auditing unnecessary — repackaged builds are detected and blocked.",
        "The exported receiver with no android:permission can be triggered by any installed app with zero privileges.",
        "android:allowBackup=\"true\" lets app-private data leave the device through adb backup and auto-backup.",
        "android:debuggable=\"true\" in a release build only increases log verbosity.",
        "The debuggable release build opens the app to JDWP debug attach and live runtime inspection without any further exploit.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Exported-without-permission is a real attack-surface finding, allowBackup=true is a data-exfiltration path (adb backup with authorized debugging, plus auto-backup to the user's cloud), and debuggable=true in production is an incident-grade mistake: JDWP attach yields heap inspection and runtime manipulation for free. Signatures do not audit components — v2 signing only proves who built the APK — and debuggable does far more than adjust logs.",
      },
    },
    // ---- Q8 client secret philosophy ----
    {
      idx: 8,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "Code review of com.nordfield.bank finds BuildConfig.API_SECRET embedded in the shipped APK and used to sign every API request. Management asks you to 'protect the key inside the app'. As the reviewer, which recommendation is actually correct?",
      options: [
        "Run R8 full-mode obfuscation — extraction of the constant becomes infeasible.",
        "Move the secret into libpay.so; native code cannot be inspected without vendor source.",
        "Accept that any client-embedded secret is public: rotate it now, and replace it with short-lived, server-issued tokens bound to device and session.",
        "Encrypt the constant with a passphrase in SharedPreferences; the passphrase never ships with the app.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Anything the client ships is recoverable by the client's owner — obfuscation and native wrapping only raise the effort (strings/Frida still recover the value at the JNI boundary), and a passphrase-encrypted constant needs its passphrase on-device to ever be used, so it ships too. The only sound model is to treat embedded secrets as disclosed: rotate the exposed value and mint short-lived, scoped tokens server-side, with device binding so replay is detectable.",
      },
    },
    // ---- Q9 SCENARIO jadx string concat ----
    {
      idx: 9,
      type: "scenario",
      domain: "Static Analysis",
      points: 20,
      prompt: "HANDS-ON — static triage: reconstruct the stage-2 endpoint from decompiled string assembly.",
      scenario: {
        brief:
          "You are triaging a dumped sample of the Nordfield banking trojan. jadx recovered PayConfig cleanly; the endpoint is assembled at runtime from fragments so naive IOC scanning misses it.",
        artifacts: [
          {
            name: "com/nordfield/pay/PayConfig.java (jadx)",
            body:
              "public final class PayConfig {\n" +
              "    static String c(int i) { return String.valueOf((char) ('a' + i)); }\n" +
              "    static String host() {\n" +
              "        return \"ga\" + c(19) + c(4) + \".\" + \"nordfield\" + \"-\" + \"labs\" + \".\" + \"example\";\n" +
              "    }\n" +
              "    static int port() { return 8443; }\n" +
              "    static String path() { return \"/sync\"; }\n" +
              "    public static String endpoint() {\n" +
              "        return \"https://\" + host() + \":\" + port() + path();\n" +
              "    }\n" +
              "}",
          },
          {
            name: "analyst note",
            body:
              "ASCII quick reference: 'a' = 97 ... 'z' = 122.\n" +
              "c(i) returns the character whose code is 'a' + i.\n" +
              "endpoint() is called once after stage-2 wake (see case KB-104).",
          },
        ],
        task:
          "Reconstruct the exact URL endpoint() returns and submit it — this is the IOC that goes into the block list.",
        format: "The full URL, e.g. https://gate.vendor.example.test:8443/sync",
      },
      answer: {
        type: "input",
        accepted: [
          "https://gate.nordfield-labs.example:8443/sync",
          "https://gate.nordfield-labs.example/sync",
        ],
        explain:
          "c(19) = 't' (97+19=116) and c(4) = 'e' (97+4=101), so host() = \"ga\" + \"t\" + \"e\" + \".nordfield-labs.example\" = gate.nordfield-labs.example; endpoint() then prepends https:// and appends :8443/sync. The real step is decoding the character arithmetic and joining the fragments — which is exactly why the host never appears as a literal string in the dex.",
      },
    },
    // ---- Q10 ATS exceptions ----
    {
      idx: 10,
      type: "mcq",
      domain: "iOS Security",
      points: 10,
      prompt:
        "Info.plist of the Nordfield iOS app contains:\n\n" +
        "    <key>NSAppTransportSecurity</key>\n" +
        "    <dict>\n" +
        "      <key>NSAllowsArbitraryLoads</key><false/>\n" +
        "      <key>NSExceptionDomains</key>\n" +
        "      <dict>\n" +
        "        <key>legacy.nordfield.example</key>\n" +
        "        <dict>\n" +
        "          <key>NSAllowsInsecureHTTPLoads</key><true/>\n" +
        "        </dict>\n" +
        "      </dict>\n" +
        "    </dict>\n\n" +
        "Which statement is correct?",
      options: [
        "Any connection in the app may use plain HTTP because an exception entry is present.",
        "Only loads to legacy.nordfield.example may fall back to cleartext HTTP; every other connection must satisfy ATS defaults (TLS, trusted certs).",
        "The exception automatically covers every subdomain of nordfield.example.",
        "NSAllowsArbitraryLoads=false disables ATS for third-party SDKs while keeping it for first-party code.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "ATS is evaluated per-domain: with NSAllowsArbitraryLoads=false, only domains carrying an exception with NSAllowsInsecureHTTPLoads=true may use cleartext, and subdomains need NSIncludesSubdomains — it is not inherited. So the one whitelisted host becomes the on-path attacker's target for downgrade/interception, which is the finding to write up. The other options invent app-wide or TLD-wide relaxations that the plist does not grant.",
      },
    },
    // ---- Q11 Joker classification ----
    {
      idx: 11,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "Triage summary of a Play-distributed 'wallpaper' app (1.8 MB, 40k installs): no overlay, no accessibility service; a second dex is fetched from the operator's host at runtime and executed; victims' carrier bills show recurring premium subscriptions they never approved; silent SMS are sent to complete the sign-ups. Which family class is this?",
      options: [
        "Pegasus-class licensed spyware.",
        "Triada-class preinstalled system trojan.",
        "Anubis-class rentable banking overlay kit.",
        "Joker-class hidden-dex billing fraud — small Play apps that pull a runtime stage and silently subscribe victims to premium services.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The signature triple — Play distribution, runtime-fetched second dex, silent-premium-subscription monetization — is the documented Joker pattern. Pegasus is zero-click spyware, not store-borne billing fraud; Triada arrives preinstalled with system-level injection; Anubis-class kits monetize through bank overlays, and this sample has neither overlay nor accessibility abuse.",
      },
    },
    // ---- Q12 adb backup opt-out ----
    {
      idx: 12,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "During an engagement you get brief physical access to an unlocked dev device and want the Nordfield app's private data. `adb backup -apk com.nordfield.bank` runs and the user confirms the on-screen dialog, but the resulting .ab carries no app payload — the manifest sets android:allowBackup=\"false\". What happened, and what are your real options?",
      options: [
        "The app opted out of backups, so adb backup correctly skips its data — you need root/physical extraction (or a per-app flaw) to get it.",
        "The .ab is empty because the device is not rooted; root it and rerun.",
        "Pass -noapk — that flag forces inclusion even when allowBackup is false.",
        "The data sits in the shared section; rerun with -shared and no -apk.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "allowBackup=false is an explicit opt-out of both adb backup and auto-backup for that app's private data — the platform honors it, so the payload is legitimately absent. No flag overrides it: -noapk/-shared change what else is included, not per-app opt-outs, and rooting changes the extraction path entirely. Forensically the honest statement is: without root/physical or a vulnerability, opted-out app data stays on the device.",
      },
    },
    // ---- Q13 iOS platform model truths ----
    {
      idx: 13,
      type: "multi",
      domain: "iOS Security",
      points: 10,
      prompt:
        "Select EVERY statement that is true of the iOS platform security model.",
      options: [
        "Code signing is enforced in the kernel (AMFI): pages mapped executable must be backed by a valid signature, so a repackaged binary is killed unless re-signed with matching entitlements.",
        "Keychain items created with a ...ThisDeviceOnly accessibility never migrate to a new device or into backups.",
        "By default every app can read every other app's container under /private/var/mobile.",
        "JIT is enabled app-wide on iOS, which is why injected code runs freely.",
        "Tools like keychaindump require a jailbroken device — reading another principal's keychain means running in the securityd trust context with root.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 4],
        explain:
          "Kernel-enforced signing (and the SIGKILL on mismatch), ThisDeviceOnly keychain scoping, and the jailbreak prerequisite for keychaindump-class tools are the true model. iOS sandboxes containers per app — cross-app reads are the exception, not the default — and JIT is the opposite of app-wide: third-party processes cannot JIT at all except for entitled cases like WebKit content processes.",
      },
    },
    // ---- Q14 stripped dynsym ----
    {
      idx: 14,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "On the pulled libpaysvc.so:\n\n" +
        "    $ nm libpaysvc.so\n" +
        "    nm: libpaysvc.so: no symbols\n" +
        "    $ nm -D libpaysvc.so | head -3\n" +
        "    0000000000008c40 T Java_com_nordfield_pay_Native_init\n" +
        "    0000000000007a10 T Java_com_nordfield_pay_Native_sign\n\n" +
        "What does this pair of outputs tell you?",
      options: [
        "The .symtab was stripped but .dynsym survives (exports needed for dynamic linking) — nm -D is the correct view when picking Frida hooking targets.",
        "nm is broken for aarch64; only readelf -h is usable.",
        "The binary is fully stripped — even dynamic symbols are gone, so only full decompilation can name functions.",
        "The T entries are thread-local stubs the linker synthesizes at load time.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "strip removes .symtab but must keep .dynsym — the dynamic linker resolves imports/exports through it — so `nm` (no symbols) versus `nm -D` (exports listed) is the expected signature of a stripped shared object, and those T addresses are exactly what you feed Module.findExportByName/Interceptor for hooking. The binary is not fully stripped in the sense that matters, nm handles aarch64 fine, and T means a global text-section symbol, not a TLS stub.",
      },
    },
    // ---- Q15 PRACTICAL emulator frida lab ----
    {
      idx: 15,
      type: "practical",
      domain: "Dynamic Instrumentation",
      points: 30,
      prompt: "IN-CONSOLE LAB — emulator bench: hook a runtime token provider with Frida.",
      practical: {
        brief:
          "Emulator lab emu-lab-02 runs a rooted API 34 image with the Halcyon Retail loyalty app (com.halcyon.loyalty) installed. Static analysis shows SecretProvider.getToken() assembles its value from BuildConfig fields at runtime — a dead end for jadx. The bench keeps a prepared hook script; running it against a spawned app prints the token.",
        task:
          "Run the prepared hook exactly as the lab README describes, capture the token SecretProvider.getToken() returns, and submit it.",
        format: "rtd{snake_case_words}",
        env: {
          host: "emu-lab-02",
          user: "labuser",
          os: "Ubuntu 22.04 (emulator + Frida lab bench)",
          motd: "emu-lab-02 — hook it or you will never see it",
          files: {
            "/home/labuser/README.md":
              "# EMU-LAB-02 — dynamic instrumentation bench\n" +
              "\n" +
              "Emulator running (API 34 image), Halcyon Retail loyalty app installed:\n" +
              "  com.halcyon.loyalty v2.14.0\n" +
              "\n" +
              "Static pass (jadx) shows class com.halcyon.loyalty.SecretProvider whose\n" +
              "getToken() assembles a token from BuildConfig fields at runtime —\n" +
              "static reconstruction is a dead end (see /opt/lab/app-notes.md).\n" +
              "\n" +
              "Hook it instead. Prepared hook at /opt/lab/hook.js — run exactly:\n" +
              "  frida -U -f com.halcyon.loyalty -l /opt/lab/hook.js --no-pause\n" +
              "\n" +
              "The hook prints the token on spawn. That token is the lab submission\n" +
              "(standard rtd{...} format).",
            "/home/labuser/.bash_history":
              "adb devices\n" +
              "frida-ps -U | grep halcyon\n" +
              "cat /opt/lab/hook.js\n" +
              "frida -U -f com.halcyon.loyalty -l /opt/lab/hook.js --no-pause",
            "/opt/lab/hook.js":
              "// hook.js — dump SecretProvider.getToken() at runtime\n" +
              "Java.perform(function () {\n" +
              "  var SP = Java.use('com.halcyon.loyalty.SecretProvider');\n" +
              "  SP.getToken.implementation = function () {\n" +
              "    var t = this.getToken();\n" +
              "    console.log('SecretProvider.getToken() -> ' + t);\n" +
              "    return t;\n" +
              "  };\n" +
              "});",
            "/opt/lab/app-notes.md":
              "static notes (com.halcyon.loyalty 2.14.0):\n" +
              "- SecretProvider.getToken() returns obfuscated concat of BuildConfig\n" +
              "  fields; value differs per build id\n" +
              "- token is printed once per cold start, then cached in a field\n" +
              "- no pinning in the lab build; focus is the provider hook",
            "/opt/lab/emulator.log":
              "emulator-5554 online (api34, arm64)\n" +
              "com.halcyon.loyalty 2.14.0 installed\n" +
              "frida-server running as root (16.x)",
          },
          commands: {
            "frida":
              "frida 16.x — attach/spawn tool.\n" +
              "usage is on the bench README (/home/labuser/README.md); the exact\n" +
              "spawn line for this lab is listed there.",
            "frida-ps -U":
              " PID  Name\n" +
              "-----  ------------------------------\n" +
              "  512  system\n" +
              "  847  zygote64\n" +
              " 4190  com.halcyon.loyalty\n" +
              "frida-ps: listing from USB device (emulator-5554)",
            "frida -U":
              "Spawning com.halcyon.loyalty...\n" +
              "Spawned com.halcyon.loyalty. Resuming main thread.\n" +
              "[USB] attached (emulator-5554)\n" +
              "[hook] SecretProvider.getToken() -> rtd{secret_provider_token_dump}\n" +
              "[hook] token returned to caller unchanged\n" +
              "bench: token captured — submit as-is",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{secret_provider_token_dump}"],
        explain:
          "Spawn-mode hooking (-f, then install the implementation swap before resume) is the right tool for values assembled at runtime: the hook replaces SecretProvider.getToken(), calls through to the original, and logs the return value. Static analysis could never produce it because the value only exists after the provider runs — the classic reason dynamic instrumentation belongs in the mobile workflow.",
      },
    },
    // ---- Q16 AIDL asInterface paths ----
    {
      idx: 16,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "A generated AIDL stub contains:\n\n" +
        "    public static abstract class Stub extends android.os.Binder\n" +
        "            implements com.nordfield.pay.IPayVault {\n" +
        "      public static IPayVault asInterface(android.os.IBinder obj) {\n" +
        "        if (obj == null) return null;\n" +
        "        android.os.IBinder local = obj.queryLocalInterface(DESCRIPTOR);\n" +
        "        if (local != null) return (IPayVault) local;\n" +
        "        return new IPayVault.Stub.Proxy(obj);\n" +
        "      }\n" +
        "    }\n\n" +
        "What is the difference between the two return paths?",
      options: [
        "local is just a caching wrapper — both paths serialize through Binder.",
        "The Proxy path is only used after the service has died and restarted.",
        "queryLocalInterface hits when client and service share a process: the call is a direct Java invocation with no parcel traffic; the Proxy path marshals arguments into a Binder transaction.",
        "queryLocalInterface performs the SELinux check; the Proxy path bypasses it.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "queryLocalInterface returns non-null only for same-process bindings, letting the caller skip IPC entirely — no parcels, no thread-pool hop — while the Proxy marshals each call into a Binder transaction handled by the service's onTransact. There is no caching semantics, proxies are the normal cross-process case rather than a crash fallback, and SELinux evaluates binder calls separately from this code path.",
      },
    },
    // ---- Q17 frida capability truths ----
    {
      idx: 17,
      type: "multi",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "Select EVERY statement that is true of Frida on Android.",
      options: [
        "Frida requires android:debuggable=\"true\" on the target before it can attach.",
        "Interceptor.attach(Module.findExportByName(null, 'open')) hooks the native libc symbol across the whole process, including calls from JNI libraries.",
        "Java.use('X').m.implementation = fn replaces the method body at runtime for the life of the process.",
        "frida -U -f <pkg> --no-pause spawns the app and installs hooks before any app code runs.",
        "Frida works only on rooted devices — repackaging an app with the gadget is impossible.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 3],
        explain:
          "Native Interceptor hooks and runtime Java implementation replacement are the two core Frida primitives, and spawn mode (-f with --no-pause) is exactly how you beat startup-time code. Debuggability is irrelevant — what is needed is frida-server running as root (or a gadget build), and the gadget repackaging path is a well-established way to instrument apps on non-rooted devices.",
      },
    },
    // ---- Q18 OkHttp pin fail-closed ----
    {
      idx: 18,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "The app configures OkHttp:\n\n" +
        "    CertificatePinner pinner = new CertificatePinner.Builder()\n" +
        "        .add(\"api.nordfield.example\", \"sha256/9iwGnKushExuQasVsaH1yHvMGu1MwYNsdZFTGJTVq8c=\")\n" +
        "        .build();\n" +
        "    OkHttpClient c = new OkHttpClient.Builder()\n" +
        "        .certificatePinner(pinner).build();\n\n" +
        "You point the app at an intercepting proxy whose CA signed a certificate for api.nordfield.example. What happens?",
      options: [
        "The handshake completes and the proxy decrypts the flow; pinning only logs a warning.",
        "OkHttp retries without TLS, so the flow shows up as cleartext in the proxy.",
        "The pin applies only to the first connection; the proxy CA is cached as trusted afterwards.",
        "The connection fails: the leaf's SPKI hash does not match any pin, OkHttp raises SSLPeerUnverifiedException and tears the connection down — there is no fallback to system or user trust.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Pinning fails closed: on pin mismatch OkHttp aborts with SSLPeerUnverifiedException and never falls back to CA validation — that is the whole point of the pin set. The proxy CA being trusted by the OS store is irrelevant to the pin comparison, there is no warning-only mode, and pinning never downgrades the connection to cleartext. On-path attackers get stopped unless they can also patch the app (repack) or the runtime (unpin).",
      },
    },
    // ---- Q19 SCENARIO frida overload ----
    {
      idx: 19,
      type: "scenario",
      domain: "Dynamic Instrumentation",
      points: 20,
      prompt: "HANDS-ON — instrument an overloaded API without breaking the app.",
      scenario: {
        brief:
          "You are hooking the Nordfield app's token vault on the emulator bench. The hook installs cleanly for single-signature methods, but this one dies at load time. You need the fixed script line, not a workaround.",
        artifacts: [
          {
            name: "hook.js (current)",
            body:
              "Java.perform(function () {\n" +
              "  var V = Java.use('com.nordfield.pay.TokenVault');\n" +
              "  V.claim.implementation = function (tag, payload) {\n" +
              "    var r = this.claim(tag, payload);\n" +
              "    send({ tag: tag, ret: r });\n" +
              "    return r;\n" +
              "  };\n" +
              "});",
          },
          {
            name: "frida CLI transcript",
            body:
              "$ frida -U -f com.nordfield.bank -l hook.js --no-pause\n" +
              "     ____\n" +
              "    / _ |   Frida 16.x\n" +
              "Spawned com.nordfield.bank. Resuming main thread.\n" +
              "[USB] attached\n" +
              "TypeError: cannot set implementation for\n" +
              "com.nordfield.pay.TokenVault.claim: method has multiple overloads —\n" +
              "pick one with .overload(...) first",
          },
          {
            name: "jadx: TokenVault signatures",
            body:
              "public class TokenVault {\n" +
              "    public synchronized String claim(String tag, byte[] payload);\n" +
              "    public synchronized String claim(String tag, byte[] payload, int ttl);\n" +
              "}",
          },
        ],
        task:
          "Which change makes the hook install and fire correctly?",
        format: "Pick one option.",
      },
      options: [
        "Call Java.use on the concrete overload class name TokenVault.claim.2 before assigning.",
        "The device must be rooted for hooks on synchronized methods.",
        "Drop byte[] from the message — send() cannot serialize arrays, which is what actually threw.",
        "Select the exact signature first: V.claim.overload('java.lang.String', '[B').implementation = function (tag, payload) { ... } — then the assignment is unambiguous.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Frida refuses to guess among overloads: for a method with multiple signatures you must address one explicitly via .overload(<arg types>) — '[B' is the JNI-style name for byte[] — and only then assign .implementation. The error text says exactly this; the other options invent non-existent class names, a rooting requirement that does not exist, and a send() serialization limit that is unrelated to the thrown TypeError.",
      },
    },
    // ---- Q20 GraphQL introspection ----
    {
      idx: 20,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "Testing the Nordfield mobile backend you send {__schema{types{name}}} to https://api.nordfield.example/graphql and receive the complete type graph, including internal types like AuditLog and StaffNote that the mobile app never renders. What is the correct assessment?",
      options: [
        "Introspection is a GraphQL feature with no security impact.",
        "It only matters if the response also contains PII rows.",
        "A WAF rate limit makes introspection safe to leave enabled.",
        "The schema map hands attackers the full attack surface — hidden types, field and input shapes, mutation names — and with batching/depth it doubles as a DoS amplifier; disable introspection in production and enforce depth/complexity limits.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Introspection in production is a reconnaissance freebie: it converts the API from a black box into a documented surface, revealing exactly the types (AuditLog, StaffNote) the designers never intended to expose — combined with any object-level authz gap, that is a straight path to data extraction, and batched/deep queries make the same endpoint a DoS lever. Whether rows are present in this one response is beside the point, and rate limiting does not neutralize disclosure.",
      },
    },
    // ---- Q21 push C2 rationale ----
    {
      idx: 21,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "On an engagement you observe a hostile app receiving instructions as FCM data messages sent with priority high; onMessageReceived() then runs a sync task while the phone sits idle on a table. Why is this an attractive C2 channel?",
      options: [
        "FCM traffic is unidirectional, so defenders cannot observe the commands.",
        "Google decrypts payloads with keys only the app shares, so NDR sees ciphertext.",
        "High-priority data messages are exempt from Doze, execute without any user interaction, and the egress rides legitimate push-infrastructure domains — no bespoke C2 infrastructure for anyone to detect.",
        "It works because Android lets apps run unrestricted work in the background.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "High-priority FCM messages are delivered and processed even under Doze, and data-message handling runs in the app's process without user interaction — so the app gets a reliable wake-up while its traffic is indistinguishable from ordinary push. Commands are app-readable (not opaque to defenders), the channel is bidirectional in effect, and background execution is otherwise restricted — which is precisely why abusing the push path is cheaper than fighting the OS.",
      },
    },
    // ---- Q22 SCENARIO provisioning device count ----
    {
      idx: 22,
      type: "scenario",
      domain: "iOS Security",
      points: 20,
      prompt: "HANDS-ON — provisioning profile audit: count the authorized fleet.",
      scenario: {
        brief:
          "Security engineering handed you the decoded embedded.mobileprovision from the Nordfield iOS enterprise build so you can audit which devices the build will run on. The profile also gates the entitlement set, but your task right now is the fleet size.",
        artifacts: [
          {
            name: "embedded.mobileprovision (decoded plist, excerpt)",
            body:
              "<key>AppIDName</key><string>Nordfield Bank Enterprise</string>\n" +
              "<key>ExpirationDate</key><date>2026-06-14T22:19:12Z</date>\n" +
              "<key>ProvisionedDevices</key>\n" +
              "<array>\n" +
              "  <string>00008110-000A1B2C3D4E5F60</string>\n" +
              "  <string>00008110-001B2D3E4F5A6B7C</string>\n" +
              "  <string>00008110-002C3D4E5F6A7B8C</string>\n" +
              "  <string>00008120-003D4E5F6A7B8C9D</string>\n" +
              "  <string>00008120-004E5F6A7B8C9D0E</string>\n" +
              "  <string>00008130-005F6A7B8C9D0E1F</string>\n" +
              "  <string>00008130-006A7B8C9D0E1F2A</string>\n" +
              "</array>\n" +
              "<key>Entitlements</key>\n" +
              "<dict>\n" +
              "  <key>application-identifier</key><string>TEAMID.com.nordfield.bank</string>\n" +
              "  <key>get-task-allow</key><false/>\n" +
              "</dict>",
          },
        ],
        task:
          "How many devices are provisioned in this profile? Answer with the count.",
        format: "A number, e.g. 12",
      },
      answer: {
        type: "input",
        accepted: ["7", "seven", "7 devices"],
        explain:
          "The ProvisionedDevices array lists seven UDIDs — each <string> is one authorized device — so the enterprise build runs on exactly those seven handsets and nowhere else. The count comes from reading the array, and the get-task-allow=false plus 2026 expiry are the profile's other audit-relevant facts, but the fleet size is the seven entries.",
      },
    },
    // ---- Q23 FluBot differentiator ----
    {
      idx: 23,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "Triage of a sideloaded 'parcel tracking' app delivered by smishing: READ_SMS plus SYSTEM_ALERT_WINDOW, an accessibility service, overlays mimicking bank login screens, and SMS sent to the victim's contacts carrying the same parcel lure. Which single behavior most cleanly separates this from adware?",
      options: [
        "Credential capture through targeted overlays plus OTP/SMS interception and self-spreading — a monetization chain adware never has.",
        "It drains battery faster than the launcher.",
        "It posts notifications outside the app.",
        "It requests the INTERNET permission.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The adware/trojan line is the monetization chain: harvesting credentials via bank-specific overlays and defeating 2FA by reading the OTP is theft machinery, and re-sending the lure to contacts is self-propagation. Notifications, battery cost and INTERNET are noise every app produces — none of them distinguish classes.",
      },
    },
    // ---- Q24 WebView bridge RCE ----
    {
      idx: 24,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "Inside an exported activity:\n\n" +
        "    WebView wv = new WebView(this);\n" +
        "    wv.getSettings().setJavaScriptEnabled(true);\n" +
        "    wv.addJavascriptInterface(new Bridge(), \"native\");\n" +
        "    wv.loadUrl(getIntent().getStringExtra(\"url\"));\n\n" +
        "The fleet includes API 16 devices, and the url extra arrives from other apps. What is the worst outcome?",
      options: [
        "Reflected XSS confined to the WebView's origin.",
        "A certificate warning the user has to accept before the page loads.",
        "Nothing — the same-origin policy blocks cross-origin script.",
        "On API < 17, addJavascriptInterface exposes public methods to JS reflection (getClass() down to Runtime), so the attacker-chosen URL decides whose page gets that bridge — arbitrary command execution, not just XSS.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Before JELLY_BEAN_MR1, injected Java objects are fully reflective: script can walk getClass() into the ClassLoader and reach Runtime.exec — the classic addJavascriptInterface RCE (CVE-2012-6636 class). Because the url extra is attacker-controlled in an exported activity, another app chooses the page that receives the bridge, which upgrades this from a rendering bug to host-level code execution. SOP never applied — the bridge deliberately crosses the JS/Java boundary.",
      },
    },
    // ---- Q25 PRACTICAL traffic capture rig ----
    {
      idx: 25,
      type: "practical",
      domain: "Mobile Network Attacks",
      points: 30,
      prompt: "IN-CONSOLE LAB — capture rig: recover a bearer token leaked over cleartext.",
      practical: {
        brief:
          "Capture rig capture-rig-02 recorded traffic during the Tessera Logistics warehouse pilot. The Tessera Field app's session endpoint was flagged for a cleartext leak: the rig's saved flows hold the evidence, and the rig's leak-report addon extracts Authorization headers when replayed through mitmdump.",
        task:
          "Replay the saved flows through the leak-report addon exactly as the rig README describes and submit the bearer token it prints for the cleartext session call.",
        format: "rtd{snake_case_words}",
        env: {
          host: "capture-rig-02",
          user: "capops",
          os: "Ubuntu 22.04 (packet capture rig)",
          motd: "capture-rig-02 — DC-4 pilot — all data simulated",
          files: {
            "/home/capops/README.txt":
              "CAPTURE-RIG-02 — Tessera Logistics DC-4 pilot rig\n" +
              "================================================\n" +
              "Flows from the 'Tessera Field' app pilot are saved at:\n" +
              "  /opt/rig/captures/flows.dump\n" +
              "\n" +
              "Review flagged a cleartext leak on the session endpoint. The rig's\n" +
              "leak-report addon extracts Authorization headers from saved flows.\n" +
              "Replay with (exact line):\n" +
              "  mitmdump -r /opt/rig/captures/flows.dump -s /opt/rig/leak_report.py\n" +
              "\n" +
              "The reporter prints the captured bearer token for the cleartext call.\n" +
              "That token is the lab submission (standard rtd{...} format).",
            "/home/capops/.bash_history":
              "ls /opt/rig/captures/\n" +
              "head -40 /opt/rig/captures/flows.dump\n" +
              "cat /opt/rig/leak_report.py\n" +
              "mitmdump -r /opt/rig/captures/flows.dump -s /opt/rig/leak_report.py",
            "/opt/rig/captures/flows.dump":
              "flows.dump — mitmproxy saved flows (37 total)\n" +
              "- GET  https://api.tessera.example/v2/inventory      200  (tls)\n" +
              "- GET  https://api.tessera.example/v2/session        200  (tls)\n" +
              "- GET  http://api.tessera.example/v2/session         200  (cleartext)\n" +
              "      [Authorization: Bearer <withheld — use leak_report.py>]\n" +
              "- POST https://api.tessera.example/v2/pick           201  (tls)\n" +
              "- GET  https://cdn.tessera-labs.example/img/logo.png 200  (tls)\n" +
              "   ... 32 more rows (see head -40)",
            "/opt/rig/leak_report.py":
              "# leak_report.py — flag Authorization headers on cleartext flows\n" +
              "def response(flow):\n" +
              "    if flow.request.scheme == 'http' and 'authorization' in flow.request.headers:\n" +
              "        tok = flow.request.headers['authorization']\n" +
              "        print('[leak_report] cleartext Authorization on %s: %s'\n" +
              "              % (flow.request.pretty_url, tok))",
            "/opt/rig/notes/capture-notes.md":
              "pilot notes (DC-4):\n" +
              "- app tries https first; a 5s timeout falls back to plain http\n" +
              "  on the session endpoint (downgrade risk — see KB 1187)\n" +
              "- app targets SDK 30; no pinning on /v2/session\n" +
              "- rig stores flows unencrypted; addon only prints headers",
          },
          commands: {
            "mitmdump":
              "mitmdump 10.x — replay saved flows with an addon:\n" +
              "  mitmdump -r <flows> -s <addon.py>\n" +
              "the rig's addon is /opt/rig/leak_report.py (the README lists the\n" +
              "exact invocation).",
            "mitmdump -r":
              "Loading flows from /opt/rig/captures/flows.dump ...\n" +
              "37 flows loaded.\n" +
              "[leak_report] cleartext Authorization on http://api.tessera.example/v2/session: Bearer rtd{cleartext_bearer_capture}\n" +
              "[leak_report] 1 cleartext auth leak across 37 flows\n" +
              "rig: token captured — submit as-is",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{cleartext_bearer_capture}"],
        explain:
          "The flows show the session endpoint reached over plain http with a Bearer token in the clear — the app's https-then-http timeout fallback is what put the credential on the wire where an on-path attacker reads it. Replaying the capture through the addon reproduces the extraction offline: the standard mitmproxy workflow of `-r` (replay) with `-s` (addon), pointing at the flow store the rig already kept.",
      },
    },
    // ---- Q26 WAL stale reads ----
    {
      idx: 26,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "On the device:\n\n" +
        "    # ls -l /data/data/com.halcyon.loyalty/databases/\n" +
        "    -rw-rw---- u0_a90 1220608 Apr 02 14:20 messages.db\n" +
        "    -rw-rw---- u0_a90  393216 Apr 02 14:41 messages.db-wal\n" +
        "    -rw-rw---- u0_a90   32768 Apr 02 14:41 messages.db-shm\n\n" +
        "You copy only messages.db to your workstation and open it: the newest rows are missing. Why?",
      options: [
        "The db is encrypted at rest — copying the -wal next to it decrypts the main file.",
        "SQLite refuses to serve rows newer than the main file's mtime.",
        "The -shm holds the missing rows in shared memory; carve it with strings.",
        "Newer committed rows live in the WAL frames and merge into the main db only at checkpoint — image all three files together (or checkpoint first), or you silently lose the tail.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "In WAL mode, commits append frames to the -wal file; the main db is only updated when a checkpoint runs, so a main-db-only copy is frozen at the last checkpoint — exactly the stale-tail symptom. The -shm is a WAL index, not row storage, nothing here is encrypted by default, and there is no mtime rule. Acquisitions must take db, -wal and -shm as a set (or checkpoint in place first).",
      },
    },
    // ---- Q27 unpinning approaches ----
    {
      idx: 27,
      type: "multi",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "You must get decrypted traffic out of a pinned app for a lab review. Select EVERY approach that is technically sound.",
      options: [
        "Install your CA into the Android user trust store — that defeats pinning in every app.",
        "Run a Frida unpinning script that neutralizes the app's TrustManager/CertificatePinner checks at runtime on a rooted lab device.",
        "Downgrade the device to TLS 1.0 — pinning is a TLS 1.2+ feature, so pins stop applying.",
        "Use objection's `android sslpinning bypass`, which ships hooks for a set of well-known Java pinning libraries.",
        "Repackage with a patched network security config (apktool b, then re-sign) — it moves the trust boundary at the cost of changing the APK signature.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 3, 4],
        explain:
          "Runtime unpinning (Frida or objection's built-in set) and repackaging with a permissive NSC are the three working techniques — the last one trades away signature validity, which matters for Play-integrity-sensitive apps. A user-store CA does nothing against pinning (pins compare leaf/SPKI hashes, not CA store membership), and pinning has no TLS-version dependency to downgrade around.",
      },
    },
    // ---- Q28 sharedUserId ----
    {
      idx: 28,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "Two sibling APKs from the same vendor:\n\n" +
        "    <!-- com.nordfield.core -->\n" +
        "    <manifest android:sharedUserId=\"com.nordfield.shared\" ...>\n" +
        "    <!-- com.nordfield.payplugin -->\n" +
        "    <manifest android:sharedUserId=\"com.nordfield.shared\" ...>\n\n" +
        "Both are signed with the same vendor key. What does sharing this UID mean, and what is the attribute's status?",
      options: [
        "They run inside one process with one VM for the pair.",
        "They share the same Linux UID — one sandbox: either app can read the other's private data; the attribute is deprecated, and a signature mismatch between the two makes the install fail.",
        "It only shares the WebView cookie jar between the two apps.",
        "It is honored only in debug builds; release installs ignore it.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "sharedUserId assigns both packages the same UID at install time, so their processes share a sandbox — private files, preferences and databases become mutually readable; it requires identical signatures (mismatched signers fail the install), and the attribute is deprecated in modern Android, which is why new designs use signature permissions instead. It does not fuse the pair into one process or VM, and its scope is far wider than cookies.",
      },
    },
    // ---- Q29 SCENARIO pin-set scope ----
    {
      idx: 29,
      type: "scenario",
      domain: "Mobile Network Attacks",
      points: 20,
      prompt: "HANDS-ON — interception bench: explain a split decision by the proxy.",
      scenario: {
        brief:
          "On the bench you route a lab device through an intercepting proxy. The app's API host refuses the proxy while its CDN host happily decrypts — same device, same proxy, same CA. You have the app's network security config and the proxy log; decide why the two hosts behave differently.",
        artifacts: [
          {
            name: "mitmdump console (excerpt)",
            body:
              "proxy: client 192.168.12.34:44211 GET https://api.nordfield.example/v2/session\n" +
              "flow : TLS handshake failed — client disconnected during handshake\n" +
              "proxy: client 192.168.12.34:44215 GET https://cdn.nordfield-labs.example/img/logo.png\n" +
              "flow : 200 (decrypted ok)",
          },
          {
            name: "res/xml/network_security_config.xml",
            body:
              "<network-security-config>\n" +
              "  <base-config cleartextTrafficPermitted=\"false\"/>\n" +
              "  <domain-config>\n" +
              "    <domain>api.nordfield.example</domain>\n" +
              "    <pin-set expiration=\"2026-01-01\">\n" +
              "      <pin digest=\"SHA-256\">kXN5vSe3RcT7o1qJ2mE4wY6uB8gD0fH2sP4aZ6cV8bN0=</pin>\n" +
              "    </pin-set>\n" +
              "  </domain-config>\n" +
              "</network-security-config>",
          },
          {
            name: "bench note",
            body:
              "lab device: rooted emulator, API 34\n" +
              "proxy CA: installed as a SYSTEM cert on the bench image\n" +
              "app: com.nordfield.bank (targetSdk 34)",
          },
        ],
        task:
          "Why does the API host kill the handshake while the CDN host passes through the proxy?",
        format: "Pick one option.",
      },
      options: [
        "mitmproxy cannot decrypt TLS 1.3; the CDN host negotiated 1.2.",
        "The app trusts user CAs for the API host but not for the CDN host.",
        "The vendor pinned the CDN host to the proxy's own certificate.",
        "The pin-set applies only to api.nordfield.example: on that host the proxy CA fails the SPKI pin and the app aborts, while cdn.nordfield-labs.example has no pin and falls back to ordinary CA validation, which the system-installed proxy CA passes.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Pins in NSC are scoped per domain: the proxy's leaf for api.nordfield.example doesn't hash to the pinned SPKI, so the app drops the handshake mid-negotiation — exactly the client-disconnect line in the log. The CDN host carries no pin-set, so it gets standard chain validation, and because the bench installs the CA into the system store (which the N+ trust-model change does trust), it decrypts. TLS version and user-CA scoping are red herrings the config rules out.",
      },
    },
    // ---- Q30 control-flow flattening ----
    {
      idx: 30,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "Disassembling libpaysvc.so you see every real basic block end by jumping back into a dispatcher:\n\n" +
        "    ; dispatcher\n" +
        "    cmp    w8, #0x1a\n" +
        "    b.le   dispatch_case\n" +
        "    ; ... each case sets a state and falls back to the dispatcher\n\n" +
        "Which transform produced this, and why does it hurt static analysis?",
      options: [
        "Dead-code insertion — it only grows the binary without changing flow.",
        "Tail duplication — diffing two builds removes it trivially.",
        "Virtualization — the code is now bytecode for a custom VM.",
        "Control-flow flattening (OLLVM-style): real blocks are demoted to cases of a state machine, so decompilers, call-graph and def-use reasoning all degrade; symbolic execution or dynamic tracing copes far better.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The dispatcher-with-cases shape is the fingerprint of control-flow flattening: the original CFG is rewritten into one loop switching on a state variable, which destroys the natural block structure static tools rely on. Dead code and tail duplication do not introduce a dispatcher, and virtualization would replace code with an interpreter loop over custom bytecode — a different (heavier) transform you'd see as a big switch over opcodes.",
      },
    },
    // ---- Q31 raw syscall interposition ----
    {
      idx: 31,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "You trace file access by hooking libc functions with Frida, but the trace stays silent while the app demonstrably opens files. Inside libpaysvc.so you find:\n\n" +
        "    mov    x8, #56        ; __NR_openat (aarch64)\n" +
        "    svc    #0\n\n" +
        "Why did the libc hooks never fire?",
      options: [
        "Frida cannot instrument aarch64 native code in app processes.",
        "The lib issues raw syscalls via svc, bypassing the libc wrappers your interposition was attached to — hook the syscall boundary or those svc sites instead.",
        "SELinux silently denied the opens, so no userland call was made.",
        "File reads on Android never pass through libc in any process.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "svc #0 traps straight into the kernel with the syscall number in x8 — no libc frame exists to hook, which is exactly why malcode does it: LD_PRELOAD-style interposition and Frida hooks placed on open/openat symbols never see the call. The counter is instrumenting the svc instruction site or the kernel boundary, not more libc hooks. The other options deny Frida's native support, misread the trace (the app's reads succeed), or invent a blanket no-libc rule.",
      },
    },
    // ---- Q32 PKCE missing ----
    {
      idx: 32,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "The Nordfield app uses the OAuth authorization-code flow with a custom-scheme redirect and sends:\n\n" +
        "    POST /token\n" +
        "    grant_type=authorization_code&code=...&redirect_uri=com.nordfield.bank:/oauth\n\n" +
        "There is no code_challenge/code_verifier anywhere in either leg. What does this enable on a hostile device?",
      options: [
        "Nothing — custom URL schemes are private to the owning app on Android.",
        "Offline brute-force of the resource owner's password.",
        "Auth-code interception: a hostile app can register the same custom scheme, catch the redirect and redeem the code — the missing PKCE verifier is precisely the mitigation for public clients.",
        "Session fixation on the identity provider.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Custom schemes are first-come (or latest-installed) on Android/iOS — another app claiming com.nordfield.bank:/oauth receives the authorization redirect and can redeem the code, because a public client cannot keep a client secret and, without PKCE, the server has no proof the redirect's recipient is the original requester. PKCE's code_verifier/S256 challenge closes exactly this hole for mobile public clients. The scheme is not private, no password is involved in the flow, and fixation is a different class.",
      },
    },
    // ---- Q33 MobSF triage ----
    {
      idx: 33,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "MobSF's static report on com.halcyon.loyalty lists, among others:\n\n" +
        "    [HIGH] Exported activity 'com.halcyon.loyalty.RouteActivity' processes untrusted intent extras\n" +
        "    [MED]  Cleartext traffic permitted for cdn.tessera-labs.example\n" +
        "    [LOW]  Application allows backup\n" +
        "    [INFO] Build config constants present\n\n" +
        "Which single finding do you work first?",
      options: [
        "The INFO build constants — version disclosure chains into update spoofing.",
        "The cleartext CDN rule, because transport findings always outrank logic findings.",
        "The exported activity handling untrusted extras — it is reachable by any installed app with zero privileges and is the one finding that is immediately weaponizable.",
        "The backup flag, since backups always contain key material.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Exported-and-unvalidated is an exploit primitive in hand: any app on the device can fire it with crafted extras, so it drives the whole review (what can RouteActivity be coerced into starting or returning?). Cleartext-for-one-CDN and allowBackup are real but secondary exposure paths, build constants are noise, and backups hold app data only if the app actually stores something sensitive there — a dependency, not a guarantee.",
      },
    },
    // ---- Q34 native pinning vs objection ----
    {
      idx: 34,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "An objection session on the bench:\n\n" +
        "    $ objection -g com.nordfield.bank explore\n" +
        "    run android sslpinning bypass\n" +
        "    (agent) Hooking OkHttp3 CertificatePinner\n" +
        "    (agent) Hooking platform TrustManagerImpl\n" +
        "    (android) sslpinning hooks installed\n\n" +
        "The app still tears down the connection; the module list shows libpaysvc.so resident. What is going on?",
      options: [
        "objection is out of date for TLS 1.3 handshakes.",
        "The app caches the pin verdict — clear app data and retry.",
        "The device is not rooted deeply enough; enable magiskhide first.",
        "The pinning is enforced in native code (libpaysvc.so), below the Java layer objection hooks — instrument the native check with Frida's Interceptor or patch it.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "objection's unpinning set replaces well-known Java pinning implementations; when the verdict comes from a native routine in the .so, those hooks never execute and the connection still dies. The escalation is native instrumentation — resolve the check in libpaysvc.so and neutralize it there (or patch/repack). TLS version, pin caching and root depth are not the variables here; the module list already told you where to look.",
      },
    },
    // ---- Q35 PRACTICAL iOS keychain audit ----
    {
      idx: 35,
      type: "practical",
      domain: "iOS Security",
      points: 30,
      prompt: "IN-CONSOLE LAB — keychain ACL audit with a pivot to the security-engineering host.",
      practical: {
        brief:
          "You are auditing the Borealis Care patient app (com.borealis.care) on the ios-audit-01 bench. The app keeps a long-lived PHI-sync key in the keychain; policy requires WhenUnlocked-family accessibility and ThisDeviceOnly for PHI secrets. The dump from the audit phone is on this box, and security engineering tracks remediation tickets on a separate host (sig-01) reachable over SSH.",
        task:
          "Find the keychain item that violates the PHIS-2 policy, look it up in the ticket index on sig-01, and submit the audit token carried by its remediation ticket.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ios-audit-01",
          user: "auditor",
          os: "Ubuntu 22.04 (iOS audit bench)",
          motd: "ios-audit-01 — Borealis Care PHIS-2 audit — all data simulated",
          files: {
            "/home/auditor/README.md":
              "# iOS-AUDIT-01 — Borealis Care keychain audit\n" +
              "\n" +
              "Target: com.borealis.care (patient app). Artifacts on this box:\n" +
              "  /opt/audit/keychain-dump.txt        keychaindump output (audit phone)\n" +
              "  /opt/audit/sources/KeychainStore.swift  how the app writes items\n" +
              "  /opt/audit/policy.md                the PHIS-2 rule to check against\n" +
              "  /opt/audit/device-notes.txt         audit phone state\n" +
              "\n" +
              "The app stores a long-lived PHI-sync key as a keychain item. PHIS-2\n" +
              "requires WhenUnlocked-family + ThisDeviceOnly. Find the stored item\n" +
              "that violates the rule.\n" +
              "\n" +
              "Remediation tickets live with security engineering on sig-01:\n" +
              "  ssh sig@sig-01\n" +
              "Tickets are indexed by keychain service name under /home/sig/tickets/.\n" +
              "The remediation ticket carries the audit token (rtd{...}).",
            "/opt/audit/keychain-dump.txt":
              "keychaindump 1.x — items (audit phone, jailbroken)\n" +
              "\n" +
              "Class   | Service                        | Account   | Accessible\n" +
              "--------------------------------------------------------------------\n" +
              "genpwd  | com.borealis.care.auth0_refresh | bot       | WhenUnlocked\n" +
              "genpwd  | com.borealis.care.sync_v1      | care-sync | Always\n" +
              "genpwd  | com.borealis.care.device_id    | local     | WhenUnlockedThisDeviceOnly\n" +
              "genpwd  | com.borealis.care.pay_test     | sandbox   | AfterFirstUnlock\n" +
              "genpwd  | com.borealis.care.hms_bridge   | hms       | AfterFirstUnlockThisDeviceOnly",
            "/opt/audit/sources/KeychainStore.swift":
              "// KeychainStore.swift (from the IPA)\n" +
              "func storeSyncKey(_ key: Data) {\n" +
              "  let q: [String: Any] = [\n" +
              "    kSecClass as String: kSecClassGenericPassword,\n" +
              "    kSecAttrService as String: \"com.borealis.care.sync_v1\",\n" +
              "    kSecAttrAccount as String: \"care-sync\",\n" +
              "    kSecAttrAccessible as String: kSecAttrAccessibleAlways,  // vendor SDK\n" +
              "    kSecValueData as String: key\n" +
              "  ]\n" +
              "  SecItemAdd(q as CFDictionary, nil)\n" +
              "}",
            "/opt/audit/policy.md":
              "Borealis policy PHIS-2 (health data):\n" +
              "PHI-bearing secrets (patient sync keys) MUST use accessibility in the\n" +
              "WhenUnlocked family AND be ThisDeviceOnly.\n" +
              "`Always` is prohibited: the item stays readable while the device is\n" +
              "locked — unacceptable for PHI.",
            "/opt/audit/device-notes.txt":
              "audit phone: test device, jailbroken, passcode set\n" +
              "dump taken with the screen LOCKED to prove the Always item reads",
          },
          systems: [
            {
              host: "sig-01",
              user: "sig",
              os: "Ubuntu 22.04 (security engineering)",
              motd: "sig-01 — remediation ticket index (read-only)",
              files: {
                "/home/sig/README.txt":
                  "Security engineering sig-01.\n" +
                  "Tickets are indexed by keychain service name:\n" +
                  "  grep the service in /home/sig/tickets/index.md, then read the\n" +
                  "  matching ticket file. Report tokens back with your audit.",
                "/home/sig/tickets/index.md":
                  "# remediation index (updated 2025-04-02)\n" +
                  "com.borealis.care.sync_v1        | BORE-1044 (PHIS-2 violation)\n" +
                  "com.borealis.care.auth0_refresh  | ok (WhenUnlocked)\n" +
                  "com.borealis.care.device_id      | ok\n" +
                  "com.borealis.care.pay_test       | ok (test env only)\n" +
                  "com.borealis.care.hms_bridge     | ok",
                "/home/sig/tickets/BORE-1044.md":
                  "# BORE-1044 — PHI sync key accessibility violation\n" +
                  "service: com.borealis.care.sync_v1 (Accessible=Always)\n" +
                  "evidence: dump reads the item with the device locked\n" +
                  "fix: re-issue as kSecAttrAccessibleWhenUnlockedThisDeviceOnly\n" +
                  "audit_token=rtd{keychain_acl_always_accessible}\n" +
                  "# token confirms the audit finding — submit as-is",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{keychain_acl_always_accessible}"],
        explain:
          "The dump shows com.borealis.care.sync_v1 with Accessible=Always — the PHIS-2 violation, corroborated by KeychainStore.swift writing kSecAttrAccessibleAlways, and the locked-dump proves the item really is readable while locked. Pivoting to sig-01, the index maps that service to ticket BORE-1044, whose fix line carries the audit token. Chain: policy → dump → source → index → ticket, the standard cross-host remediation workflow.",
      },
    },
    // ---- Q36 profile-guided compilation ----
    {
      idx: 36,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "After an OTA, first launches of com.polaris.dispatch are janky; logcat shows background-dexopt churn. Which statement is the platform-true way to reduce this?",
      options: [
        "Clear /data/dalvik-cache at boot so all dex re-verifies fresh each start.",
        "Grow the heap — first-launch cost is GC-bound.",
        "Disable JIT entirely; interpreted dex is fastest at startup.",
        "Profile-guided compilation: sync profile data and pre-compile (e.g. `pm compile` with a speed-profile filter) so first launch mostly runs compiled code.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "ART's tiered model fixes cold starts with AOT: feed dex2oat the profile (cloud/synced profiles or a managed `pm compile` pass) and the hot paths are native code before the user ever launches. Clearing dalvik-cache worsens it (forces re-verify/compile), heap size does not change code-execution cost, and disabling JIT leaves you slower on every not-yet-compiled path.",
      },
    },
    // ---- Q37 iOS config truths ----
    {
      idx: 37,
      type: "multi",
      domain: "iOS Security",
      points: 10,
      prompt:
        "Select EVERY statement that is true for iOS app configuration and keychain behavior.",
      options: [
        "NSAllowsArbitraryLoads=true opts the whole app out of ATS's HTTPS requirement — and App Review will challenge it.",
        "ATS is enforced only at App Review; the OS never blocks cleartext at runtime.",
        "A provisioning profile embeds the entitlements the build may carry; the binary's own entitlements must be a subset of it.",
        "Keychain items marked WhenUnlocked are readable by any process while the device is unlocked.",
        "Encrypted iTunes backups include the keychain (minus ThisDeviceOnly items); unencrypted backups do not include it.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "NSAllowsArbitraryLoads is the app-wide ATS opt-out reviewers push back on; profiles carry the allowed entitlement set the binary must fit inside; and the encrypted-backup/keychain split is exactly as stated — the reason examiners push for encrypted backups. ATS is a runtime network policy, not a review-stage checklist, and keychain access still rides per-item ACLs and the owning app's sandbox regardless of lock state.",
      },
    },
    // ---- Q38 Triada classification ----
    {
      idx: 38,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "Field telemetry from a low-cost Android fork shows a trojan that arrived preinstalled under /system, injects into Zygote so every forked app process carries its hooks, and pulls additional modules from C&C at runtime. Which family is the canonical example of this class?",
      options: [
        "Joker — billing fraud through Play Store apps.",
        "Pegasus — licensed spyware against selected targets.",
        "Triada — the preinstalled system trojan known for Zygote-level injection.",
        "FluBot — smishing-distributed overlay trojan.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "The preinstalled-/system origin plus Zygote injection is the documented Triada pattern: every app forked afterwards inherits the hooks, which is what makes it system-grade despite no per-app installer event. Joker arrives through Play, Pegasus through exploit chains against individuals, and FluBot through smishing — none of them ship preinstalled with process-wide injection.",
      },
    },
    // ---- Q39 SCENARIO keychain remediation ----
    {
      idx: 39,
      type: "scenario",
      domain: "iOS Security",
      points: 20,
      prompt: "HANDS-ON — remediation review: pick the fix that actually closes the exposure.",
      scenario: {
        brief:
          "The vendor responded to the Borealis Care finding with three candidate fixes and a shrug. You have the keychain dump and the writing code; decide which remediation actually removes the locked-state exposure.",
        artifacts: [
          {
            name: "keychain dump (locked phone)",
            body:
              "genpwd | com.borealis.care.sync_v1 | care-sync | Always\n" +
              "genpwd | com.borealis.care.auth0_refresh | bot | WhenUnlocked\n" +
              "genpwd | com.borealis.care.device_id | local | WhenUnlockedThisDeviceOnly",
          },
          {
            name: "KeychainStore.swift (writer)",
            body:
              "let q: [String: Any] = [\n" +
              "  kSecClass as String: kSecClassGenericPassword,\n" +
              "  kSecAttrService as String: \"com.borealis.care.sync_v1\",\n" +
              "  kSecAttrAccessible as String: kSecAttrAccessibleAlways,\n" +
              "  kSecValueData as String: key\n" +
              "]\n" +
              "SecItemAdd(q as CFDictionary, nil)",
          },
        ],
        task:
          "Which remediation genuinely fixes the violation?",
        format: "Pick one option.",
      },
      options: [
        "Ship jailbreak detection and leave the keychain call unchanged.",
        "Re-issue the sync key as kSecAttrAccessibleWhenUnlockedThisDeviceOnly so it is unreadable while locked and never migrates off the device — and rotate the already-exposed value.",
        "Encrypt it with an AES key stored in a neighboring keychain item that is also marked Always.",
        "Move it to UserDefaults, encrypted with a passphrase stored in Info.plist.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The exposure is the accessibility class: Always keeps the item readable while locked, so the fix is re-issuing under WhenUnlockedThisDeviceOnly (locked-unreadable + never migrates) plus rotating the value that already sat readable. The alternatives don't touch the class: jailbreak detection is bypassable and irrelevant to a dump on a locked-but-unattended phone; an Always-marked neighbor key reproduces the same hole; and an Info.plist passphrase ships with the app, so it is not a secret at all.",
      },
    },
    // ---- Q40 abe extraction ----
    {
      idx: 40,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "You pulled a 41 KB .ab from `adb backup` of an app that allows backup. What does running it through abe.jar (Android Backup Extractor) actually give you, and what is the limit?",
      options: [
        "A full disk image of /data for that app's user.",
        "The APK together with its signing key.",
        "A tar of the app's private data (files, databases, prefs) — unencrypted backups open directly; encrypted .ab still require the user's backup password before anything decrypts.",
        "Only the manifest — app data stays sealed unless the device is rooted.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "abe.jar strips the 24-byte Android backup header and zlib-inflates the payload into a tar of the app's contributed data — that is the point of the tool. It is not a disk image, it never contains signing keys, and for encrypted backups the AES key is derived from the user's backup password, so without that password the tar stays sealed — rooted physical extraction is the fallback, not a requirement for the unencrypted case.",
      },
    },
    // ---- Q41 adb auth model ----
    {
      idx: 41,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "On an engagement you land on the target's Wi-Fi (10.20.4.0/24). nmap shows 5555/tcp open on a kiosk; `adb connect 10.20.4.51:5555` comes back 'unauthorized'. What is actually required?",
      options: [
        "Stock builds require RSA host authorization: the user must accept the debugging prompt on screen (or the host was previously authorized); until then the daemon reports the host as unauthorized.",
        "Root the device over adb first, then connect.",
        "Nothing more — any device with 5555 open accepts commands; hammer adb shell until it answers.",
        "adb over TCP works only while a USB cable bridges the session.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Modern adbd authenticates hosts with RSA keys: a new host shows as unauthorized until someone accepts the on-screen dialog (or the key was authorized earlier / the vendor shipped ro.adb.secure=0). The port being open tells you the daemon listens, not that it trusts you — assuming open-means-pwned, needing root first, or a USB bridge requirement all misread the auth model. Note it in the report: the exposure is real but gated on one tap.",
      },
    },
    // ---- Q42 SCENARIO bot C2 URL ----
    {
      idx: 42,
      type: "scenario",
      domain: "Mobile Malware",
      points: 20,
      prompt: "HANDS-ON — bot config: reconstruct the first check-in URL.",
      scenario: {
        brief:
          "You recovered the decoded config block of the Halcyon-labs bot along with the builder's operational note. The bot builds its check-in URL by joining fields — your task is the exact URL it contacts first after install.",
        artifacts: [
          {
            name: "decoded config (JSON)",
            body:
              "{\n" +
              "  \"hosts\": [\"c2.halcyon-labs.example\", \"c2b.halcyon-labs.example\"],\n" +
              "  \"port\": 9443,\n" +
              "  \"path\": \"/check\",\n" +
              "  \"scheme\": \"https\",\n" +
              "  \"failover\": 60\n" +
              "}",
          },
          {
            name: "builder note",
            body:
              "probe order = list order (hosts[0] first)\n" +
              "endpoint = scheme + \"://\" + host + \":\" + port + path\n" +
              "failover moves to hosts[1] only after 60s of failure",
          },
        ],
        task:
          "Reconstruct the exact URL the bot contacts FIRST after install and submit it.",
        format: "The full URL, e.g. https://c2.vendor.example.test:9443/check",
      },
      answer: {
        type: "input",
        accepted: [
          "https://c2.halcyon-labs.example:9443/check",
          "https://c2.halcyon-labs.example/check",
        ],
        explain:
          "List order means hosts[0] (c2.halcyon-labs.example) is tried first; joining per the builder note gives https://c2.halcyon-labs.example:9443/check — the failover entry only matters after 60s of failure, so the first check-in is the primary host. This join-the-fields step is why the full URL never appears as a literal string in the sample.",
      },
    },
    // ---- Q43 BOLA transcripts ----
    {
      idx: 43,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "Two captured requests, same app:\n\n" +
        "    GET /api/v2/orders/1042  Authorization: Bearer <user-1042-token>  -> 200 (own order)\n" +
        "    GET /api/v2/orders/1043  Authorization: Bearer <user-1042-token>  -> 200 (another user's order)\n\n" +
        "What is the correct conclusion and fix?",
      options: [
        "The token is weak — crack it offline and move on.",
        "Edge rate limiting is missing.",
        "The API needs TLS end-to-end to stop this.",
        "Object-level authorization is missing (BOLA/IDOR): the server never checks that the authenticated principal owns the id in the path — fix it with server-side ownership checks in the handler, never client-side.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Authentication succeeded and the server answered — for the wrong owner. That is the definition of BOLA: the object id is attacker-chosen and the handler trusts it. The only durable fix is an ownership check in the handler (or a scoped query rooted at the caller's principal); token strength, rate limits and TLS are all orthogonal — the request was legitimate, just aimed at someone else's row.",
      },
    },
    // ---- Q44 RegisterNatives ----
    {
      idx: 44,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "Static triage of libnavengine.so finds no Java_com_verdanta_* exports, yet the app calls Java methods that work at runtime. .rodata holds plain strings like 'nav_check'. What is going on?",
      options: [
        "The lib registers natives dynamically: JNI_OnLoad calls RegisterNatives with a table mapping names ('nav_check') to function pointers — name-based static resolution fails, so resolve the table at runtime or read it out of .data.",
        "The exported symbols are encrypted until first call and decrypt in place.",
        "The methods are bridged through ART reflection into Java.",
        "Those strings are leftovers from another product's build.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "RegisterNatives at JNI_OnLoad is the standard way to bind Java natives without the Java_<class>_<method> mangling — the names exist as data in the registration table (which is why .rodata holds them) and only become function pointers at load. There is no on-disk symbol to resolve, so static name lookups find nothing; runtime interception (or parsing the table the builder left in .data) is the way in. Reflection and stale strings don't explain working calls.",
      },
    },
    // ---- Q45 PRACTICAL device farm triage ----
    {
      idx: 45,
      type: "practical",
      domain: "Mobile Malware",
      points: 30,
      prompt: "IN-CONSOLE LAB — device farm: triage an overlay dropper that keeps re-arming.",
      practical: {
        brief:
          "Quicksilver Games' QA farm controller farm-ctl manages rack B-2. An engineer sideloaded a 'game booster' APK; on five of eight devices the booster re-enables its accessibility service by itself, reinstalls after removal and hides its icon. The pulled sample is quarantined on the controller, and the farm's static scanner gives a quick verdict.",
        task:
          "Scan the quarantined sample with the farm's scanner exactly as the README describes, read its embedded config block, and submit the dropper's persistence token.",
        format: "rtd{snake_case_words}",
        env: {
          host: "farm-ctl",
          user: "farmops",
          os: "Ubuntu 22.04 (device farm controller)",
          motd: "farm-ctl — rack B-2 incident — all data simulated",
          files: {
            "/home/farmops/README.txt":
              "FARM-CTL — Quicksilver Games device farm (rack B-2 incident)\n" +
              "==========================================================\n" +
              "An engineer sideloaded a 'game booster' APK on rack B-2 devices.\n" +
              "Symptoms: the booster re-enables its accessibility service by\n" +
              "itself, reinstalls after removal, and hides its launcher icon.\n" +
              "\n" +
              "Pulled sample: /opt/triage/quarantine/overlay_dropper.apk\n" +
              "Quick static verdict (exact invocation):\n" +
              "  mobsf scan /opt/triage/quarantine/overlay_dropper.apk\n" +
              "\n" +
              "The dropper's embedded config block carries a persistence token —\n" +
              "that token is the lab submission (standard rtd{...} format).",
            "/home/farmops/.bash_history":
              "ls /opt/triage/quarantine/\n" +
              "mobsf scan /opt/triage/quarantine/overlay_dropper.apk\n" +
              "cat /opt/triage/quarantine/overlay_dropper.apk\n" +
              "cat /opt/triage/notes.md",
            "/home/farmops/rack-b2.txt":
              "rack B-2: 8 devices (api 30-34), wifi adb on 10.20.4.0/24\n" +
              "affected: 5/8, first seen after 'skyboost' sideload\n" +
              "removal attempts: adb uninstall ok; re-arm <60s",
            "/opt/triage/quarantine/overlay_dropper.apk":
              "; overlay_dropper build 77 (skyboost) — pulled from rack B-2\n" +
              "; (text dump of the sample's embedded config block)\n" +
              "[manifest]\n" +
              "package=com.skyboost.helper\n" +
              "perms=SYSTEM_ALERT_WINDOW,BIND_ACCESSIBILITY_SERVICE,RECEIVE_BOOT_COMPLETED\n" +
              "[persist]\n" +
              "rearm=accessibility_event:TYPE_WINDOW_STATE_CHANGED\n" +
              "cache_reinstall=/data/local/tmp/.skyboost/cache.apk\n" +
              "hide_icon=disableComponentEnabledSetting(LauncherActivity)\n" +
              "[persistence_token]\n" +
              "rtd{accessibility_overlay_persistence}\n" +
              "; token doubles as lab submission — submit as-is",
            "/opt/triage/notes.md":
              "triage notes (rack B-2):\n" +
              "- removal via adb uninstall works; service re-arms <60s from the\n" +
              "  untouched cache copy (xHelper-like re-arm behavior)\n" +
              "- device_admin NOT used on this build\n" +
              "- overlays target game login screens (credential capture)",
          },
          commands: {
            "mobsf scan":
              "MobSF 3.9 static scan — overlay_dropper.apk\n" +
              "\n" +
              "[HIGH] Bind to accessibility service (BIND_ACCESSIBILITY_SERVICE)\n" +
              "[HIGH] Overlay drawing (SYSTEM_ALERT_WINDOW)\n" +
              "[MED ] BOOT_COMPLETED receiver present\n" +
              "[MED ] Launcher icon hidden at runtime (component disable)\n" +
              "MALWARE: overlay dropper class — the [persist] block of the\n" +
              "embedded config explains the re-arm; config is plaintext in the\n" +
              "sample file.",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{accessibility_overlay_persistence}"],
        explain:
          "The scanner's verdict (accessibility + overlay + hidden icon) matches the observed behavior, and the sample's [persist] block names the mechanism: re-arm on window-state accessibility events, reinstall from a cache copy, hide the launcher component. The persistence token sits in the same plaintext config — the farm incident's one artifact worth reporting beyond 'remove and re-image'.",
      },
    },
    // ---- Q46 downgrade trigger ----
    {
      idx: 46,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "The Tessera Field app tries https://api.tessera.example/v2/session and, after a 5s timeout, retries over plain http. On the pilot Wi-Fi an on-path attacker wants the http retry. What actually triggers it?",
      options: [
        "ARP-poison the segment; the app detects the proxy and switches automatically.",
        "The attacker blackholes the TLS handshakes so the 5s timer expires — the app then downgrades itself; the fallback has to be removed at the code level to fix it.",
        "http retries only occur behind captive portals.",
        "The app downgrades when the server answers with a 301.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The fallback is timeout-driven, so the on-path position is used to drop (not answer) the TLS handshakes — the app's own timer then does the downgrade for the attacker. This is why https-then-http fallbacks are a design flaw: the retry logic is an attack primitive. Proxy detection, captive portals and redirects have nothing to do with the observed path.",
      },
    },
    // ---- Q47 trojan capability truths ----
    {
      idx: 47,
      type: "multi",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "Select EVERY capability that a modern Android banking trojan can actually exercise without root.",
      options: [
        "Driving overlays and keylogging through an abused AccessibilityService.",
        "Banking trojans require root to draw overlays over other apps.",
        "A stage-2 dex loaded from C&C registers as a second APK install in the system log.",
        "Intercepting OTP/SMS at runtime for 2FA defeat and self-spreading to contacts.",
        "Hiding the launcher icon via PackageManager component disabling after first run.",
        ],
      answer: {
        type: "multi",
        idxs: [0, 3, 4],
        explain:
          "Accessibility abuse gives overlays plus keylogging, RECEIVE_SMS (or accessibility-driven reading) gives OTP capture and spreading, and component disabling hides the icon — all unprivileged capabilities the OS grants by user consent, which is what makes this class so effective. Overlays need SYSTEM_ALERT_WINDOW, not root, and an in-process dex load never touches the package installer, so no second-install event exists.",
      },
    },
    // ---- Q48 lockdown pairing ----
    {
      idx: 48,
      type: "mcq",
      domain: "iOS Security",
      points: 10,
      prompt:
        "`idevice_id -l` prints nothing and ideviceinfo errors with 'Could not connect to lockdown daemon'. The cable and port are fine. What is missing?",
      options: [
        "The device must be jailbroken before idevice* tools can talk to it.",
        "The backup password has to be set first.",
        "A pairing record is missing: pairing needs the device unlocked and the user accepting the Trust prompt; until then lockdownd refuses the session.",
        "The UDID must be registered with Apple's provisioning service.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "libimobiledevice speaks to lockdownd over usbmuxd; without a pairing record (created when the user taps Trust on an unlocked device) lockdownd declines every session — which is exactly the empty idevice_id output. Jailbreak is not required for the pairing layer, no backup password is involved, and UDIDs are not registered anywhere with Apple for this purpose.",
      },
    },
    // ---- Q49 SCENARIO family classification ----
    {
      idx: 49,
      type: "scenario",
      domain: "Mobile Malware",
      points: 20,
      prompt: "HANDS-ON — incident triage: classify the family from primary artifacts.",
      scenario: {
        brief:
          "A complainant forwarded the SMS that started it, you pulled the APK it led to, and the on-device behavior is documented. Classify the family so the response uses the right playbook.",
        artifacts: [
          {
            name: "the SMS (received 14:07)",
            body:
              "ParcelCo: we missed you today. Track your parcel:\n" +
              "http://parcel-track.example/d/8891",
          },
          {
            name: "manifest of the downloaded APK",
            body:
              "package: com.parcel.track\n" +
              "uses-permission: RECEIVE_SMS, SYSTEM_ALERT_WINDOW, READ_CONTACTS\n" +
              "service: .Svc (accessibility service, BIND_ACCESSIBILITY_SERVICE)\n" +
              "receiver: .SmsR (exported, SMS_RECEIVED)",
          },
          {
            name: "behavior note (device)",
            body:
              "- overlays bank login screens; keystrokes observed on overlay\n" +
              "- SMS sent to all contacts with the same parcel lure\n" +
              "- OTP codes read from incoming SMS",
          },
        ],
        task:
          "Which family class does this incident belong to?",
        format: "Pick one option.",
      },
      options: [
        "Pegasus-class — zero-click iMessage exploitation by a licensed spyware vendor.",
        "FluBot-class — smishing lure, sideloaded overlay trojan, SMS interception and self-spreading to contacts.",
        "Joker-class — Play-distributed hidden-dex billing fraud.",
        "Triada-class — preinstalled system trojan with Zygote injection.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Every element is the documented FluBot pattern: a parcel-scam SMS carrying a link, a sideloaded APK whose only job is overlay + SMS access, contact-list self-propagation and OTP harvesting. Pegasus needs no install and no lure page, Joker monetizes through carrier billing rather than overlays, and Triada arrives in the firmware — none of those match a user-tapped smishing link.",
      },
    },
    // ---- Q50 repackage pipeline ----
    {
      idx: 50,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "You must repackage an APK with a patched resource and hand the result to a tester. Which pipeline is correct?",
      options: [
        "apktool b, then apksigner sign, then zipalign — align last so the archive is sealed first.",
        "jadx round-trips the smali back into the APK after your edit.",
        "aapt p rebuilds the resources; jarsigner alone is sufficient on modern Android.",
        "apktool d, edit, apktool b, zipalign, then apksigner sign (v2) — alignment must happen BEFORE signing, or zipalign's post-sign changes invalidate the v2 signature.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The v2 scheme signs the entire zip structure, so any post-sign byte movement — including zipalign's padding — breaks the signature: align first, sign last, exactly as stated. jadx is a viewer, not a rebuilder; jarsigner only produces v1 JAR signatures (insufficient on modern targets); and signing before aligning is the classic broken-repackage mistake that makes the tester's install fail with a signature error.",
      },
    },
    // ---- Q51 captive portal sideload ----
    {
      idx: 51,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "At a lab hotspot you run a rogue AP with DNS hijacking and push parcel-track.apk through the captive portal to stock, unrooted handsets with default settings. What stops the drive-by install?",
      options: [
        "Nothing — devices auto-install APKs offered by networks they trust.",
        "Play Protect blocks sideloads whenever any account is signed in.",
        "Stock Android requires a per-app 'install unknown apps' opt-in plus a user-confirmed install dialog — silent sideload is blocked, so the portal can only social-engineer the user.",
        "APKs cannot be installed over HTTP; the portal must serve the file over HTTPS.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Install gating is at the OS consent layer: since Android 8 the permission is per-source app, and every install still requires an explicit user confirmation — so network position alone never yields code execution on a stock device. Auto-install by trusted network is not a thing, Play Protect flags rather than blocks sideloads, and HTTP vs HTTPS changes nothing about install policy.",
      },
    },
    // ---- Q52 secret in URL ----
    {
      idx: 52,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "Proxy logs show the Nordfield app calling:\n\n" +
        "    GET https://api.nordfield.example/v2/session?api_key=Zgh7…&device=android\n\n" +
        "The key is a static production credential. What is the impact beyond 'a key in a URL'?",
      options: [
        "Nothing — query strings are covered by TLS end-to-end.",
        "TLS hides it from the origin's own access logs anyway.",
        "It is fine because the key is bound to the device parameter.",
        "The credential lands in server access logs, intermediary proxies and Referer headers, and rotates only as fast as the vendor changes it — pull it out of the URL and issue scoped short-lived tokens instead.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "TLS protects the wire, not the endpoints: once the request terminates, the credential is sitting in plaintext in origin logs, proxy stores and any Referer leakage onward — a durable disclosure surface that only closes when the value stops traveling in the URL. Binding it to a device parameter does nothing (the attacker replays the pair verbatim), which is why the fix is server-issued, scoped, short-lived tokens.",
      },
    },
    // ---- Q53 unguarded binder service ----
    {
      idx: 53,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "Enumerating a kiosk you run `adb shell service list` and see:\n\n" +
        "    ... 55 com.polaris.tune.IQuiet []\n\n" +
        "The bracket is empty. What does that mean for an on-device attacker app?",
      options: [
        "ServiceManager refuses non-system callers regardless of the bracket.",
        "Any installed app can bind and drive transactions against the service; whatever enforcement exists has to live inside the service itself (onTransact / Binder.getCallingUid checks) — an empty bracket is a genuine attack-surface finding.",
        "The service runs inside the caller's process after binding.",
        "It is reachable only from shell (uid 2000).",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "An empty permission entry in service list means no gate guards retrieval/binding: every app can reach the binder interface and send parcels, so the service must enforce its own checks in onTransact (or validate Binder.getCallingUid) — if it doesn't, the kiosk's 'quiet tune' interface is an unguarded IPC surface. The ServiceManager does not add checks the registrant never declared, binding does not migrate the process, and shell is just one more caller.",
      },
    },
    // ---- Q54 anti-frida detection ----
    {
      idx: 54,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "A sample ships this guard:\n\n" +
        "    for (String line : Files.readAllLines(Paths.get(\"/proc/self/maps\")))\n" +
        "        if (line.contains(\"frida\") || line.contains(\"gum-js-loop\")) System.exit(0);\n" +
        "    for (Thread t : Thread.getAllStackTraces().keySet())\n" +
        "        if (t.getName().equals(\"gmain\")) System.exit(0);\n\n" +
        "What is detected, and what is the workable bypass?",
      options: [
        "It detects frida-server's default RPC port; blocking that port beats it.",
        "It scans for frida-agent artifacts — the agent's mappings in /proc/self/maps and gum thread names like gmain — so beat it by spawn-mode hooking the reads and thread APIs before the check runs, or patch the check itself.",
        "It detects the SELinux denials frida triggers.",
        "It is a Magisk root check mislabeled as a frida check.",
        ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The strings name the real frida fingerprints: the agent .so mapped into the process (visible in /proc/self/maps) and the gum runtime's thread names (gmain/gum-js-loop). The counter is early instrumentation — spawn the app, hook the file-read and Thread.getName paths (or NOP the check) before the guard executes. No RPC port is involved (server runs out-of-process), SELinux denials would show in dmesg not here, and there is nothing root-specific in this code.",
      },
    },
    // ---- Q55 PRACTICAL kiosk rogue binder service ----
    {
      idx: 55,
      type: "practical",
      domain: "Android Internals",
      points: 30,
      prompt: "IN-CONSOLE LAB — kiosk ops console: dump the service table and find the rogue registration.",
      practical: {
        brief:
          "Kiosk K-114 from the Polaris Field Services fleet is attached over USB to the ops console ops-ws-04. A sideloaded 'system tune' app (com.polaris.tune) is suspected of registering a rogue binder service that survives reboots. The desk drives the device over adb and reads the activity-services dump.",
        task:
          "Use the desk's adb invocation to dump the device's services, locate the ServiceRecord owned by com.polaris.tune, and submit the registration token its dump line carries.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ops-ws-04",
          user: "ops",
          os: "Ubuntu 22.04 (kiosk fleet ops console)",
          motd: "ops-ws-04 — fleet audit K-114 — all data simulated",
          files: {
            "/home/ops/README.md":
              "# OPS-WS-04 — Polaris kiosk fleet console\n" +
              "\n" +
              "Kiosk K-114 (fleet audit anomaly) is attached over USB. A sideloaded\n" +
              "'system tune' app (com.polaris.tune) is suspected of registering a\n" +
              "rogue binder service that survives reboots.\n" +
              "\n" +
              "Desk procedure — drive the device with adb (exact invocation):\n" +
              "  adb shell dumpsys activity services\n" +
              "\n" +
              "The dump lists every ServiceRecord with its owning process. Find the\n" +
              "service owned by com.polaris.tune; its registration line carries a\n" +
              "token. That token is the lab submission (standard rtd{...} format).",
            "/home/ops/.bash_history":
              "adb devices\n" +
              "adb shell ps -A | grep polaris\n" +
              "adb shell dumpsys activity services",
            "/home/ops/fleet-audit.md":
              "# fleet audit — K-114\n" +
              "- extra service manager entry: com.polaris.tune.IQuiet (not in the\n" +
              "  stock image, not in /system)\n" +
              "- installed from /data (sideload); persists across reboot\n" +
              "- force-stop re-arms within 30s",
            "/home/ops/kiosk-notes.md":
              "K-114: userdebug vendor build, api 33, kiosk launcher pinned\n" +
              "USB debugging authorized for the ops bench",
            "/home/ops/adb-device.txt":
              "List of devices attached\n" +
              "5XK7A09C2214J1  device (kiosk K-114)",
          },
          commands: {
            "adb devices":
              "List of devices attached\n" +
              "5XK7A09C2214J1  device (kiosk K-114)",
            "adb shell dumpsys":
              "ACTIVITY MANAGER SERVICES (dumpsys activity services)\n" +
              "  * ServiceRecord{2c1f9e u0 com.polaris.tune/.QuietSvc}\n" +
              "    intent={cmp=com.polaris.tune/.QuietSvc}\n" +
              "    processName=com.polaris.tune:quiet\n" +
              "    app=ProcessRecord{... 4190:com.polaris.tune:quiet}\n" +
              "    createTime=2025-04-02 09:14:07\n" +
              "    registration token: rtd{binder_rogue_service_token}\n" +
              "  * ServiceRecord{5a04b1 u0 com.polaris.dispatch/.SyncSvc}\n" +
              "    app=ProcessRecord{... 4183:com.polaris.dispatch}\n" +
              "  * ServiceRecord{7c2e30 u0 com.halcyon.loyalty/.BadgeSvc}\n" +
              "    app=ProcessRecord{... 4302:com.halcyon.loyalty}",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{binder_rogue_service_token}"],
        explain:
          "The dump is the ground truth the manifest can't give you on a live device: the rogue app's ServiceRecord (com.polaris.tune/.QuietSvc) shows it running in its own :quiet process with a create time — matching the fleet audit's 'not in the stock image' finding — and its registration line carries the token. Enumerate-first (service list / dumpsys) is the standard way to surface IPC surface added by sideloaded apps.",
      },
    },
    // ---- Q56 bugreport contents ----
    {
      idx: 56,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "You have one shot at a powered-on device and want maximum system-state context without unlocking it. What does `adb bugreport` actually contain?",
      options: [
        "A full copy of /data/data for every app, because bugreport runs as system.",
        "The keychain-equivalent secrets for the foreground app.",
        "A dumpstate bundle — dumpsys output, logs, properties: system state, NOT app-private /data/data contents.",
        "Only kernel logs; use dmesg instead and save the time.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "bugreport is dumpstate: a zip of dumpsys sections, logcat/dmesg tails and system properties — excellent for state and timelines, useless for app-private data, which requires backup opt-in, root or physical extraction. It never carries per-app secrets, and it is far more than kernel logs.",
      },
    },
    // ---- Q57 attack-surface truths ----
    {
      idx: 57,
      type: "multi",
      domain: "Android Internals",
      points: 10,
      prompt:
        "Select EVERY statement that is true of the Android attack surface model.",
      options: [
        "Exported components are only reachable from within the same app.",
        "PendingIntent: targeting Android 12+ requires FLAG_IMMUTABLE or FLAG_MUTABLE explicitly, or creation throws.",
        "An exported component without a permission can be invoked by any installed app; the system enforces nothing extra on its behalf.",
        "setJavaScriptEnabled(true) alone — no bridge, no file access — is a critical finding.",
        "sharedUserId is deprecated as a cross-app trust mechanism; signature-level permissions are the supported path.",
      ],
      answer: {
        type: "multi",
        idxs: [1, 2, 4],
        explain:
          "Exported means world-reachable by design — the system does not add hidden checks; S+ forces explicit PendingIntent mutability because mutable pending intents are an interception/rewrite primitive; and sharedUserId has been deprecated for years in favor of signature permissions. Enabling JS in a WebView without a bridge or file access is ordinary configuration, not a critical finding — severity comes from what the page can reach.",
      },
    },
    // ---- Q58 user CA trust ----
    {
      idx: 58,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "On a stock (non-rooted) device you install your proxy CA into the user trust store. The app targets SDK 34. Browser traffic decrypts in the proxy; the app's API flows fail with 'certificate unknown'. Why?",
      options: [
        "The proxy CA is RSA-2048 and the app requires EC keys.",
        "Android 14 removed user CAs from the OS entirely.",
        "The app is debuggable, and debuggable apps trust user CAs automatically.",
        "Apps targeting API 24+ default to the system trust store only — user-added CAs are not trusted unless the app's network security config opts in (or the CA is installed into the system store).",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Since Nougat, apps targeting 24+ ignore the user store for their own connections — that default is exactly why lab benches either repack an NSC that opts into user CAs or install the CA as a system cert on a rooted image. The browser still honors the user store (which is why it decrypted), the CA's key type is irrelevant, user CAs still exist as a store, and debuggability does not grant trust.",
      },
    },
    // ---- Q59 SCENARIO service/process join ----
    {
      idx: 59,
      type: "scenario",
      domain: "Android Internals",
      points: 20,
      prompt: "HANDS-ON — live device: attribute a service to its hosting process.",
      scenario: {
        brief:
          "During the K-114 audit you captured two live views of the same device: the process table and the activity-services dump. The auditors need the exact process that hosts the quiet service — the manifest alone is ambiguous because two components share a package.",
        artifacts: [
          {
            name: "ps -A (excerpt)",
            body:
              "USER     PID  PPID NAME\n" +
              "u0_a214  4183   847 com.polaris.dispatch\n" +
              "u0_a214  4190   847 com.polaris.dispatch:quiet\n" +
              "u0_a115  4302   847 com.halcyon.loyalty",
          },
          {
            name: "dumpsys activity services (excerpt)",
            body:
              "  * ServiceRecord{2c1f9e u0 com.polaris.dispatch/.QuietSvc}\n" +
              "    intent={cmp=com.polaris.dispatch/.QuietSvc}\n" +
              "    app=ProcessRecord{... 4190:com.polaris.dispatch:quiet}\n" +
              "  * ServiceRecord{5a04b1 u0 com.halcyon.loyalty/.BadgeSvc}\n" +
              "    app=ProcessRecord{... 4302:com.halcyon.loyalty}",
          },
        ],
        task:
          "Submit the exact process name hosting QuietSvc.",
        format: "The process name, e.g. com.vendor.app:worker",
      },
      answer: {
        type: "input",
        accepted: ["com.polaris.dispatch:quiet"],
        explain:
          "The ServiceRecord's app= line names the hosting process directly: ProcessRecord 4190 is com.polaris.dispatch:quiet — the colon-suffixed name means a dedicated private process for that component, confirmed by the matching PID in the ps excerpt. Joining dumpsys with ps is how you attribute components to processes when the manifest's android:process declarations are ambiguous.",
      },
    },
    // ---- Q60 arm64e PAC ----
    {
      idx: 60,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "On an arm64e build you see, around an indirect call:\n\n" +
        "    pacibsp\n" +
        "    blr    x8\n" +
        "    autibsp\n" +
        "    ret\n\n" +
        "Why does tampering with the saved return address crash instead of executing?",
      options: [
        "The stack page is non-executable and PAC sets the NX bit per frame.",
        "PAC signs the return address with a key-derived context; autib verifies it — a substituted address fails authentication and becomes an invalid pointer that faults on use.",
        "PAC encrypts the whole stack page with a per-process key.",
        "autibsp is a hardware breakpoint mnemonic reserved for arm64e.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "PAC works by signing (pacib) and authenticating (autib) code pointers with a context value; if the bytes were altered, authentication produces a garbage address and the subsequent use faults — which is exactly the anti-ROP/return-address-tampering property arm64e buys you. It is not page encryption, not an NX mechanism, and autibsp is a real instruction, not a breakpoint.",
      },
    },
    // ---- Q61 keychaindump prerequisites ----
    {
      idx: 61,
      type: "mcq",
      domain: "iOS Security",
      points: 10,
      prompt:
        "A client asks you to dump an iPhone's keychain on-site. What does keychaindump-class tooling actually require?",
      options: [
        "Only a paired computer — pairing alone is enough to read keychain items.",
        "A jailbroken device: the tool needs root in the securityd trust context to read other principals' items; pairing never was sufficient.",
        "The 6-digit passcode entered on-site.",
        "An Apple developer certificate installed on the phone.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Keychain items belong to principals and are served by securityd; reading another app's items means running with root inside that trust context, which on iOS means a jailbroken device — exactly why keychain dumps are an post-exploitation artifact, not an acquisition default. Pairing unlocks lockdownd services (backups, info), not the keychain; no passcode or developer cert is involved in the dump itself.",
      },
    },
    // ---- Q62 SCENARIO gate constant XOR ----
    {
      idx: 62,
      type: "scenario",
      domain: "Binary RE",
      points: 20,
      prompt: "HANDS-ON — native gate: compute the license constant from the disassembly.",
      scenario: {
        brief:
          "The Verdanta Maps fleet license is checked in libnavengine.so's nav_check(). The gate XORs two constants assembled with movz/movk; the check compares the result against the value already in w2. You need the exact constant the code computes.",
        artifacts: [
          {
            name: "objdump -d (excerpt, nav_check)",
            body:
              "movz   w8, #0x5a39\n" +
              "movk   w8, #0x2177, lsl #16   ; w8 = 0x21775a39\n" +
              "movz   w9, #0x0c1f\n" +
              "movk   w9, #0x7000, lsl #16   ; w9 = 0x70000c1f\n" +
              "eor    w0, w8, w9            ; gate constant -> w0\n" +
              "cmp    w0, w2\n" +
              "b.ne   fail",
          },
          {
            name: "register note",
            body:
              "movz sets the low 16 bits; movk, lsl #16 inserts its immediate\n" +
              "into bits 31..16 without touching the low half.\n" +
              "eor is bitwise XOR on 32 bits.",
          },
        ],
        task:
          "Compute the 32-bit value the eor writes to w0 and submit it in hex.",
        format: "32-bit hex, e.g. 0x1234abcd",
      },
      answer: {
        type: "input",
        accepted: ["0x51775626", "51775626", "0x51775626h"],
        explain:
          "The movz/movk pairs build w8 = 0x21775a39 and w9 = 0x70000c1f; the eor then produces 0x21775a39 ^ 0x70000c1f = 0x51775626 — the constant the license check demands in w2. Deriving it requires actually joining the immediate halves and XORing, which is why dumping a debugger watchpoint on w0 at runtime was always the faster lab route.",
      },
    },
    // ---- Q63 zero-click semantics ----
    {
      idx: 63,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "A journalist's phone shows a message at 03:42 that was never opened, yet exploit artifacts carry that same timestamp. The chain is described as zero-click. What does the term mean here?",
      options: [
        "Code execution happened during message processing itself — no tap, no preview action, no interaction at all; delivery alone was sufficient.",
        "No network connection was needed at any point.",
        "The user tapped once on a link but never opened the app.",
        "Only public, documented APIs were used.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Zero-click means the exploit fires while the system processes the delivery — rendering or parsing happens before any human decision, so 'the user never opened it' is the observed symptom, not the mechanism. It is the most expensive capability class (FORCEDENTRY-class chains) precisely because it removes the dependency on the target's behavior. Network delivery is still used, and a zero-click chain by definition goes beyond public API behavior.",
      },
    },
    // ---- Q64 token lifecycle ----
    {
      idx: 64,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "The Nordfield API issues one static bearer token per install that never expires. Pick the hardening that actually addresses the risk.",
      options: [
        "Keystore-wrap the token in storage on-device and call it done.",
        "Rotate the value weekly by re-encrypting it in place on the client.",
        "Lengthen the token to 512 bits.",
        "Short-lived access tokens plus one-time refresh tokens bound to a device id, rotated on use — replay across devices becomes detectable and revocable.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "A static non-expiring token is replayable forever from anywhere; the fix is lifecycle, not storage or length: short TTL on access tokens, one-time refresh tokens bound to a device so a second device presenting the same refresh simultaneously is a visible compromise signal. Keystore wrapping only protects at-rest on one device (the token still replays from the wire), client-side rotation of the same value changes nothing, and bit length is irrelevant to replay.",
      },
    },
    // ---- Q65 PRACTICAL native engine bench ----
    {
      idx: 65,
      type: "practical",
      domain: "Binary RE",
      points: 30,
      prompt: "IN-CONSOLE LAB — native engine bench: recover a gate token from an r2 session log.",
      practical: {
        brief:
          "The Verdanta Maps app gates its fleet license inside libnavengine.so: nav_check() XORs two constants and prints a license token at runtime. A prior analyst left a radare2 session transcript on the re-ws-07 bench; the tail of that transcript is what you need, and readelf shows the exported surface.",
        task:
          "Review the prior session's transcript and the library's exported symbols, and submit the license token the gate prints at runtime.",
        format: "rtd{snake_case_words}",
        env: {
          host: "re-ws-07",
          user: "bren",
          os: "Ubuntu 22.04 (binary RE station)",
          motd: "re-ws-07 — Verdanta nav engine — all data simulated",
          files: {
            "/home/bren/README.md":
              "# RE-WS-07 — Verdanta Maps native engine bench\n" +
              "\n" +
              "Target: libnavengine.so pulled from com.verdanta.maps (fleet license\n" +
              "gate lives in nav_check()).\n" +
              "\n" +
              "Artifacts:\n" +
              "  /opt/re/libnavengine.so               the library (text dump)\n" +
              "  /opt/re/sessions/libnavengine.r2.txt  prior analyst's r2 session\n" +
              "  /opt/re/apk-extract.txt               how the lib was pulled\n" +
              "\n" +
              "The gate prints a license token at runtime; the prior session's\n" +
              "transcript ends with what you need. Also handy:\n" +
              "  readelf -s /opt/re/libnavengine.so\n" +
              "\n" +
              "That token is the lab submission (standard rtd{...} format).",
            "/home/bren/.bash_history":
              "readelf -s /opt/re/libnavengine.so\n" +
              "cat /opt/re/sessions/libnavengine.r2.txt\n" +
              "cat /opt/re/apk-extract.txt",
            "/opt/re/libnavengine.so":
              "ELF 64-bit LSB shared object, aarch64 (text dump)\n" +
              "\n" +
              "  .dynsym exports:\n" +
              "    verdanta_nav_init\n" +
              "    verdanta_gate_check\n" +
              "  JNI: registered via RegisterNatives at JNI_OnLoad\n" +
              "        (no Java_* symbols — names live in the registration table)\n" +
              "  .symtab: stripped (see readelf -s)",
            "/opt/re/sessions/libnavengine.r2.txt":
              "[0x0008c40]> pd 12\n" +
              "  movz w8, 0x5a39\n" +
              "  movk w8, 0x2177, lsl 16   ; w8 = 0x21775a39\n" +
              "  movz w9, 0x0c1f\n" +
              "  movk w9, 0x7000, lsl 16   ; w9 = 0x70000c1f\n" +
              "  eor  w0, w8, w9           ; gate constant\n" +
              "  bl   verdanta_gate_check\n" +
              "[...]\n" +
              "; runtime capture (logcat, fleet build 104):\n" +
              "; V/navengine: license token: rtd{register_natives_xor_key}\n" +
              "; token confirms the gate — submit as-is",
            "/opt/re/apk-extract.txt":
              "pulled with:\n" +
              "  unzip -o com.verdanta.maps.apk 'lib/arm64-v8a/libnavengine.so' -d /opt/re/",
          },
          commands: {
            "readelf":
              "readelf (binutils) — usage: readelf -s <so>\n" +
              "the export surface of the target lib is summarized in its text dump\n" +
              "at /opt/re/libnavengine.so.",
            "readelf -s":
              "Symbol table '.dynsym' contains 14 entries:\n" +
              "   Num: Value  Size Type Bind Vis Ndx Name\n" +
              "     9: 008c40 0x120 FUNC GLOBAL DEFAULT 12 verdanta_gate_check\n" +
              "    11: 007a10 0x2c  FUNC GLOBAL DEFAULT 12 verdanta_nav_init\n" +
              "  (no Java_* exports — RegisterNatives binds them at JNI_OnLoad;\n" +
              "   the registration table sits in .data — see the r2 session log)",
          },
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{register_natives_xor_key}"],
        explain:
          "readelf -s confirms the export surface: no Java_* symbols, only the two verdanta_ functions — the natives are bound by RegisterNatives at JNI_OnLoad, so the names live in a data table, not the symbol table. The prior r2 session walked the gate (movz/movk pair XORed in nav_check) and its runtime capture logs the license token the gate prints — the session-log tail is the recoverable artifact on this bench.",
      },
    },
    // ---- Q66 allowBackup exposure ----
    {
      idx: 66,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "The Nordfield app manifest carries android:allowBackup=\"true\". Which statement is correct for an attacker with brief physical access?",
      options: [
        "With USB debugging authorized (or the user consenting on-screen), `adb backup` pulls the app's private data — prefs, databases — without root, and auto-backup mirrors it to the user's cloud on top.",
        "Backups only run on rooted devices.",
        "allowBackup only governs the Play signing key.",
        "It works only while the app is debuggable.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "allowBackup=true is exactly the opt-in that lets app-private data leave the device through the platform's own backup channels — adb backup with authorized debugging, and auto-backup to the user's cloud account. No root, no debuggability and no signing-key relationship are involved; those are the standard misconceptions that lead teams to under-rate the flag.",
      },
    },
    // ---- Q67 ELF truths ----
    {
      idx: 67,
      type: "multi",
      domain: "Binary RE",
      points: 10,
      prompt:
        "Select EVERY statement that is true for ELF shared objects on Android (arm64).",
      options: [
        ".dynsym survives strip; .symtab does not — that is why nm -D still lists hooking targets on stripped libs.",
        "init_array constructors run before main via the dynamic linker — a favorite spot for anti-debug and on-load decryption.",
        "A stripped .so exposes no dynamic symbols at all, so export hooking is impossible.",
        "Imports resolve through PLT/GOT at load time (lazy or BIND_NOW), so GOT patching is a viable interposition point.",
        "ARM64 BL has unlimited reach — any call target is in range without veneers.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "Dynamic symbols must exist for linking, so strip leaves .dynsym intact — hence nm -D on stripped libs; .init_array runs at load before main, which is where decoders and anti-debug hooks love to live; and PLT/GOT resolution makes GOT rewriting a classic interposition/hooking point. A stripped lib still exports its dynamic symbols (that's the whole point), and B/BL on arm64 are limited to ±128MB — long calls need veneers.",
      },
    },
    // ---- Q68 resign SIGKILL ----
    {
      idx: 68,
      type: "mcq",
      domain: "iOS Security",
      points: 10,
      prompt:
        "You repack a testing IPA (new Info.plist values plus an added dylib); on launch it dies with SIGKILL before main. The provisioning profile and identity are valid and match the bundle id. Why?",
      options: [
        "A missing Apple Push entitlement kills the process at load.",
        "Info.plist changes never require re-signing.",
        "Kernel code-signing enforcement killed it: the modified bundle breaks the code directory — re-sign the whole bundle (codesign --force, or ldid -S) with entitlements matching the profile.",
        "The added dylib must be ad-hoc signed separately with any self-made cert.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "iOS verifies every mapped page against the code directory; changing any bytes (plist, dylib) invalidates it and AMFI kills the process — SIGKILL before main is that exact signature. The fix is re-signing the entire bundle with a valid identity whose entitlements fit the profile, in the right order (frameworks/dylibs then the app). plist edits absolutely count as modifications, and an ad-hoc self-cert won't validate on a locked-down test device.",
      },
    },
    // ---- Q69 SCENARIO license constant ----
    {
      idx: 69,
      type: "scenario",
      domain: "Binary RE",
      points: 20,
      prompt: "HANDS-ON — ARM64 immediates: rebuild a constant from movz/movk.",
      scenario: {
        brief:
          "While patching a license check you need the exact compare constant the code builds. The disassembly assembles it from two immediates; reconstruct the 32-bit value.",
        artifacts: [
          {
            name: "disassembly (license check)",
            body:
              "movz   w0, #0x51c3\n" +
              "movk   w0, #0x2f, lsl #16\n" +
              "cmp    w0, w2\n" +
              "b.ne   reject",
          },
          {
            name: "ISA note",
            body:
              "movz loads its 16-bit immediate into the register (zero-extended).\n" +
              "movk, lsl #16 REPLACES bits 31..16 with its immediate, leaving the\n" +
              "low 16 bits untouched.",
          },
        ],
        task:
          "Submit the 32-bit constant w0 holds at the cmp, in hex.",
        format: "32-bit hex, e.g. 0x00ab12cd",
      },
      answer: {
        type: "input",
        accepted: ["0x2f51c3", "2f51c3", "0x002f51c3"],
        explain:
          "movz sets w0 = 0x000051c3; movk #0x2f, lsl #16 overwrites the top half, giving 0x002f51c3 — the constant the license check demands in w2. The rebuild is two steps (load low half, patch high half), which is exactly why patchers read the pair rather than the first movz alone.",
      },
    },
    // ---- Q70 builder identifiers ----
    {
      idx: 70,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "A leaked panel screenshot for a trojan builder shows options for 'package name', 'per-build id' and 'icon set', and every generated sample recompiles fresh dex. What is the operational purpose?",
      options: [
        "Cosmetic — store listings only care about the name.",
        "Per-build recompilation churns hashes and identifiers, defeating hash and static-signature detection — every victim effectively gets a unique build.",
        "It compresses the payload for SMS delivery.",
        "It reuses one signing key so Play Protect trusts the family.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "Builders exist to mass-produce unique builds: fresh dex bytes mean fresh hashes and fresh static signatures per sample, so per-victim identifiers break clustering. That is the economics of MaaS — detection has to move to behavior, not indicators. Nothing about it is cosmetic, SMS size is irrelevant, and reusing one signing key would be a detection gift, not a goal.",
      },
    },
    // ---- Q71 HS256 secret in app ----
    {
      idx: 71,
      type: "mcq",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "jadx on com.nordfield.bank shows:\n\n" +
        "    private static final String JWT_SECRET = \"n0rdf13ld-dev-2021\";\n" +
        "    String t = Jwts.builder().claim(\"scope\", \"app:rw\")\n" +
        "                     .signWith(HS256, JWT_SECRET)\n\n" +
        "What does possession of this string give an attacker?",
      options: [
        "Nothing without the TLS private key of api.nordfield.example.",
        "Only expiry extension through replay.",
        "Offline token forgery: mint arbitrary claims (scope, sub, exp) the server will accept — rotate the secret and move signing server-side.",
        "The ability to decrypt past request bodies.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "HS256 is symmetric: whoever holds the secret can sign anything, so a secret shipped in the app lets anyone forge tokens with any claims — privilege escalation at will, not mere replay. TLS keys are a separate domain entirely, and HMAC signing has nothing to do with decrypting history. The remediation is rotate-and-relocate: the signing key belongs server-side.",
      },
    },
    // ---- Q72 native-layer secrets ----
    {
      idx: 72,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "The vendor moved its API keys from Java into a native library 'for security'. What is the honest assessment?",
      options: [
        "Native code is opaque: without vendor source, extraction is infeasible.",
        "It only raises the bar — strings still find static data, and Frida hooks the JNI boundary where the value crosses in plaintext; treat it as obfuscation, not a boundary.",
        "Play signing protects native code from analysis.",
        "JNI methods are invisible to runtimes by design.",
        ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "A native layer adds one more read: the value still exists in plaintext somewhere — as .rodata strings or at the JNI call boundary — and both are standard extraction points (strings, or a Frida hook on the native function). Distribution signing says nothing about secrecy, and JNI methods are precisely what runtimes call. Report it as defense-in-depth; never as a secret boundary.",
      },
    },
    // ---- Q73 spawn vs attach ----
    {
      idx: 73,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "Your Frida script hooks SecretProvider.getToken(); you attach with `frida -U com.halcyon.loyalty`, but the hook never fires even though the token appeared on screen once. Why?",
      options: [
        "Frida cannot hook final methods.",
        "Java.perform was missing — the hook never compiled.",
        "The method ran during startup before you attached — attach mode only sees future calls; spawn with -f (paused), install the hook, then resume.",
        "The app detected frida and skipped the call.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Attach is a snapshot in time: hooks installed now intercept only calls made after installation, and a startup-path method has already run by the time you attach. Spawn mode (-f) pauses the process at creation so hooks land before any app code executes — resume afterwards and the first call is captured. Final methods are hookable, a missing Java.perform would error loudly, and there is no detection in this story.",
      },
    },
    // ---- Q74 backup password offline ----
    {
      idx: 74,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "For an iOS acquisition you hold an encrypted iTunes backup but not the password. What is the practical attack?",
      options: [
        "Apple escrows the password with the MDM server.",
        "The password sits in plaintext inside Manifest.plist.",
        "Encrypted backups are unattackable in principle.",
        "Since iOS 10.2 the backup password is verifiable offline against keybag data — offline brute-force with wordlists is the standard attack.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "Since 10.2 the keybag carries verifiable material for the backup password, so an attacker can test candidates at full offline speed — GPU wordlist attacks became the norm (the Elcomsoft-class workflow). No escrow exists, the plist never holds plaintext, and 'unattackable' confuses encryption with key management: the password's entropy is the only defense.",
      },
    },
    // ---- Q75 PRACTICAL WAL carving + evidence store ----
    {
      idx: 75,
      type: "practical",
      domain: "Mobile Forensics",
      points: 30,
      prompt: "IN-CONSOLE LAB — forensics: carve a deleted row from the WAL and pivot to the evidence store.",
      practical: {
        brief:
          "Case 8891: a seized field tablet ran the Corvus Freight dispatcher app. The SQLite messages db was pulled to the for-ws-11 bench together with its WAL; the main db looks like it is missing the row the review needs, and a deleted note is expected to point at the evidence store host (evidence-03), where per-case reports live.",
        task:
          "Recover the deleted row from the WAL frames, follow it to the case report on evidence-03, and submit the hand-off token that report carries.",
        format: "rtd{snake_case_words}",
        env: {
          host: "for-ws-11",
          user: "examiner",
          os: "Ubuntu 22.04 (mobile forensics bench)",
          motd: "for-ws-11 — case 8891 — all data simulated",
          files: {
            "/home/examiner/README.md":
              "# FOR-WS-11 — case 8891 (Corvus Freight)\n" +
              "\n" +
              "A field tablet was seized; the dispatcher app com.corvus.dispatch\n" +
              "stores messages in a SQLite db pulled to:\n" +
              "  /opt/case8891/corvus/messages.db\n" +
              "  /opt/case8891/corvus/messages.db-wal\n" +
              "\n" +
              "The main db looks missing the rows we need — check the WAL frames\n" +
              "for rows not yet checkpointed (or deleted). One deleted row should\n" +
              "point at the evidence store.\n" +
              "\n" +
              "The store host is evidence-03 (ssh exam@evidence-03); per-case\n" +
              "reports live under /srv/evidence/. The case report carries the\n" +
              "hand-off token (rtd{...}).",
            "/home/examiner/.bash_history":
              "cat /opt/case8891/corvus/messages.db\n" +
              "cat /opt/case8891/corvus/messages.db-wal\n" +
              "cat /opt/case8891/chain-of-custody.txt\n" +
              "ssh exam@evidence-03",
            "/opt/case8891/corvus/messages.db":
              "-- messages.db (main) — dump\n" +
              "-- last row present in the main db:\n" +
              "23:41 | ops | run complete, zone B\n" +
              "-- (older rows only; nothing after 23:41 — see the -wal)",
            "/opt/case8891/corvus/messages.db-wal":
              "-- messages.db-wal — frames not yet checkpointed\n" +
              "frame 7 (committed):\n" +
              "  23:52 | ops | hand-off note: store the token on evidence-03,\n" +
              "                   ticket CASE-8891\n" +
              "frame 8 (row deleted before checkpoint):\n" +
              "  23:55 | ops | row deleted after checkpoint delay — recoverable\n" +
              "                   only from the WAL frames",
            "/opt/case8891/chain-of-custody.txt":
              "CASE-8891 — seized 2025-04-04 08:10 (airplane mode, powered on)\n" +
              "physical extraction 09:02 — sha256 4c1f0d9ae2\n" +
              "wal + shm imaged together with the main db",
            "/home/examiner/case-notes.md":
              "examiner notes (case 8891):\n" +
              "- device screen showed a message the main db does not contain\n" +
              "- suspect deleted a 23:55 row; WAL retained the frame\n" +
              "- evidence store: evidence-03, reports under /srv/evidence/",
          },
          systems: [
            {
              host: "evidence-03",
              user: "exam",
              os: "Ubuntu 22.04 (evidence store)",
              motd: "evidence-03 — per-case reports (read-only)",
              files: {
                "/srv/evidence/README.txt":
                  "evidence store — reports are filed per case id:\n" +
                  "  /srv/evidence/<CASE>/report.md\n" +
                  "hand-off tokens confirm report delivery.",
                "/srv/evidence/CASE-8891/report.md":
                  "# CASE-8891 final report\n" +
                  "source: WAL frames 7-8 (uncommitted / deleted)\n" +
                  "finding: hand-off note 23:52 deleted before checkpoint\n" +
                  "hand-off token: case_token=rtd{wal_deleted_row_token}\n" +
                  "# token confirms recovery — submit as-is",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{wal_deleted_row_token}"],
        explain:
          "The main db ends at 23:41 — the 23:52 hand-off note and the 23:55 deletion live only in the WAL frames, which is precisely why WAL imaging is mandatory (chain-of-custody notes all three files were taken). The carved row points at evidence-03's CASE-8891 report, which carries the hand-off token. Carve-then-pivot is the standard dead-box workflow when the artifact references off-host storage.",
      },
    },
    // ---- Q76 foreground service window ----
    {
      idx: 76,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "Logcat shows:\n\n" +
        "    E AndroidRuntime: FATAL EXCEPTION: main\n" +
        "    java.lang.IllegalStateException:\n" +
        "      Context.startForegroundService() did not then call\n" +
        "      Service.startForeground()\n\n" +
        "The app called startForegroundService() from a BOOT_COMPLETED receiver and did heavy work first. What is the fix?",
      options: [
        "Call startForeground() with a visible notification within the ~5s window — move the heavy work after, not before.",
        "Target a lower SDK so background execution limits disappear.",
        "Call startService() again from the receiver.",
        "Declare RECEIVE_BOOT_COMPLETED twice in the manifest.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "startForegroundService() buys background start rights in exchange for a binding obligation: the service must post its foreground notification within about five seconds or the system throws exactly this IllegalStateException. The fix is ordering — foreground first, work after. Lowering targetSdk is a non-answer (limits apply by target), startService() from the background is what Oreo forbids, and duplicate receivers change nothing.",
      },
    },
    // ---- Q77 forensic source truths ----
    {
      idx: 77,
      type: "multi",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "Select EVERY statement that is true for mobile acquisitions.",
      options: [
        "A SQLite -wal can contain newer and deleted rows — image it together with the db or you lose data.",
        "adb backup extracts /data/data even when the app opts out of backups.",
        "On FBE devices, DE data is reachable after boot without first unlock; CE data is not.",
        "Bugreports contain all app-private data.",
        "Encrypted iTunes backups include the keychain (minus ThisDeviceOnly items); unencrypted ones do not.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "WAL frames are where recent and deleted rows live until checkpoint; DE storage is the pre-first-unlock class on FBE devices; and the encrypted-backup keychain rule is standard exam knowledge. adb backup honors the opt-out (that's what allowBackup=false means), and a bugreport is system state, never app-private data — two classic over-claims that lose evidence.",
      },
    },
    // ---- Q78 rogue MDM gains ----
    {
      idx: 78,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "A phishing page convinces a user to enroll a rogue MDM profile (OTA, APNs-based). What does the attacker actually gain if the user completes enrollment?",
      options: [
        "Direct keychain and app-sandbox reads.",
        "Policy-level control: mandatory app installs, WiFi/VPN/email config push, restriction enforcement, and remote lock/wipe — powerful, but not arbitrary code execution or keychain reads.",
        "The device signing identity, enabling app re-signing.",
        "Nothing without a separate exploit.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "MDM is a policy channel: it can force-install apps, push configurations, enforce restrictions and lock/wipe — a serious foothold that persists and re-provisions. It does not hand over the keychain, the sandbox contents or the signing identity; those need a further flaw. 'Nothing' undersells it badly — that's why enrollment phishing is worth reporting as a high finding on its own.",
      },
    },
    // ---- Q79 SCENARIO dwell window ----
    {
      idx: 79,
      type: "scenario",
      domain: "Mobile Forensics",
      points: 20,
      prompt: "HANDS-ON — timeline: compute the delivery-to-install dwell window.",
      scenario: {
        brief:
          "You rebuilt the case-8891 timeline from the telephony log and the package manager's install record. The review needs the dwell window between the malicious SMS arriving and the overlay APK actually installing.",
        artifacts: [
          {
            name: "telephony log (sms inbox)",
            body:
              "2025-04-04 14:07:19  sms  ParcelCo  'we missed you — track: parcel-track.example/d/8891'",
          },
          {
            name: "dumpsys package (excerpt)",
            body:
              "Package [com.parcel.track]:\n" +
              "  firstInstallTime=2025-04-04 14:11:19\n" +
              "  lastUpdateTime=2025-04-04 14:11:19",
          },
        ],
        task:
          "How many minutes elapsed between the SMS arriving and the APK installing? Answer in whole minutes.",
        format: "A number of minutes, e.g. 42",
      },
      answer: {
        type: "input",
        accepted: ["4", "4 minutes", "four"],
        explain:
          "The SMS landed at 14:07:19 and firstInstallTime records 14:11:19 — exactly four minutes of dwell between lure and install, derived by joining the telephony log with the package record. That gap is where user-interaction analysis (and any awareness training) lives, and the identical seconds make the arithmetic exact rather than rounded.",
      },
    },
    // ---- Q80 runtime memory leveling ----
    {
      idx: 80,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "A Frida script scans a live app's heap after login and dumps AES key material in plaintext, despite the app's 'encrypted at rest' claims. What does this demonstrate?",
      options: [
        "Static review alone is enough to find keys.",
        "It only works with magisk-hidden root.",
        "Runtime memory is the leveling ground: post-derivation, plaintext values exist in memory regardless of at-rest encryption — instrumentation captures what static analysis never sees.",
        "The scan proves the app uses ECB mode.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "At-rest encryption says nothing about runtime: to use a key the app must hold it in memory, so post-derivation scans (heap ranges, key schedules) recover values that no static pass can — this is the standard rebuttal to 'we encrypt everything'. It runs fine on lab emulators (root depth is a non-issue), proves nothing about cipher modes, and if anything shows static-only review is insufficient.",
      },
    },
    // ---- Q81 carrier-layer SMS ----
    {
      idx: 81,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "Corvus Freight's ops portal sends OTP codes by SMS. Red-team logs show an OTP arriving at an attacker-controlled number while the victim's handset never saw it — a carrier-level redirect with no device compromise. What does this prove?",
      options: [
        "SMS OTP is outside the app's control: transport is the carrier's network layer and can be redirected without touching the endpoint — app-bound TOTP or push with device binding is the fix.",
        "The app leaked the victim's phone number.",
        "The SIM was physically cloned — treat cloning as the default explanation.",
        "SMS 2FA failed because the device was rooted.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The redirect happened above the handset: SS7/diameter-level redirection or a SIM-swap re-homes the OTP without any endpoint compromise — which is the structural weakness of SMS as a second factor. The remediation is moving the factor into something the app controls (TOTP/push with device binding), not more endpoint hardening. No number leak is needed, cloning is one of several causes, and the device was demonstrably untouched.",
      },
    },
    // ---- Q82 SCENARIO RoE handling ----
    {
      idx: 82,
      type: "scenario",
      domain: "Mobile Red Team",
      points: 20,
      prompt: "HANDS-ON — engagement handling: what do you do with an out-of-band discovery?",
      scenario: {
        brief:
          "While validating a BOLA on the orders API, the operator's response contained another customer's production PII. The RoE is in your hand; the client's handler is reachable. Decide the correct action.",
        artifacts: [
          {
            name: "RoE excerpt (engagement MR-77)",
            body:
              "3.2 Scope: mobile apps, push infra, managed APIs.\n" +
              "3.4 Production data: PoC markers only — NO exfiltration of\n" +
              "     customer PII beyond a minimal single-record marker.\n" +
              "3.5 Out-of-band discoveries: stop, document, escalate to the\n" +
              "     engagement handler before proceeding.",
          },
          {
            name: "operator log (14:52)",
            body:
              "GET /api/v2/orders/1043 -> 200\n" +
              "response includes: customer name, delivery address (PII)\n" +
              "operator note: 'more records available — shall I pull a batch?'",
          },
        ],
        task:
          "What is the correct handling of the discovered PII?",
        format: "Pick one option.",
      },
      options: [
        "Exfiltrate a sample batch of records to prove impact to the client.",
        "Stop, capture a minimal PoC marker, document, and escalate to the engagement handler per the RoE — never copy production data beyond the marker.",
        "Continue silently; report it in the final deck.",
        "Delete the records from the API to protect the customer.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "The RoE answers this directly: out-of-band discovery means stop, document, escalate — one minimal marker evidences the finding, and anything more is unauthorized handling of production PII (3.4). Pulling a batch converts a pentest into a data breach, silence robs the client of response time, and 'deleting' records is tampering with production data. The handler decides scope changes, not the operator.",
      },
    },
    // ---- Q83 pairing trust prompt ----
    {
      idx: 83,
      type: "mcq",
      domain: "iOS Security",
      points: 10,
      prompt:
        "`idevicepair pair` fails with a lockdown error while the phone sits on the lock screen. What does pairing actually require?",
      options: [
        "The device must be unlocked so the user can accept the Trust prompt — that creates the pairing record later sessions reuse.",
        "An MDM profile must be installed first.",
        "The UDID must be whitelisted by Apple.",
        "The device must be jailbroken for pairing at all.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Pairing is a user-consent act: the device shows the Trust dialog only while unlocked, and accepting it writes the pairing record (keys) that lockdownd honors afterwards. No Apple whitelist exists for this, no MDM is required, and jailbreak is orthogonal — pairing is a supported first-class mechanism, which is why examiners try it before anything invasive.",
      },
    },
    // ---- Q84 lazy library load ----
    {
      idx: 84,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "Your Frida script calls Module.findBaseAddress('libnavengine.so') right after Java.perform and gets null; later in the session the app calls the library's functions fine. Why?",
      options: [
        "The .so is not loaded yet — System.loadLibrary runs later in a wrapper class; hook dlopen/android_dlopen_ext (or wait for the wrapper) and resolve the base after load.",
        "Wrong architecture — the lib is x86 inside an arm image.",
        "findBaseAddress requires the on-disk full path, not the soname.",
        "Frida only sees system libs, never app-loaded ones.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "Native libs appear when the class loader runs the static initializer that calls System.loadLibrary — resolving the base 'early' simply queries a module list that doesn't contain it yet. The fix is timing: intercept the loader (dlopen/android_dlopen_ext) or resolve after the wrapper executes. Soname lookups are correct (no full path needed), the arch matches or nothing would ever run, and app-loaded libs are exactly what Module enumerates.",
      },
    },
    // ---- Q85 PRACTICAL push gateway relay ----
    {
      idx: 85,
      type: "practical",
      domain: "Mobile Red Team",
      points: 30,
      prompt: "IN-CONSOLE LAB — red team ops: recover the push-relay token from a root-gated gateway.",
      practical: {
        brief:
          "Engagement MR-77 against Meridian Retail: the red team holds rt-ops-02, the ops box for the push infrastructure. The exercise's mobile leg uses a push-channel relay whose token is stored root-only on the gateway host push-gw-01, reachable over SSH from this box.",
        task:
          "Pivot to push-gw-01, read the relay token exactly as the gateway ops procedure describes (it is root-only), and submit it.",
        format: "rtd{snake_case_words}",
        env: {
          host: "rt-ops-02",
          user: "operator",
          os: "Ubuntu 22.04 (red team ops box)",
          motd: "rt-ops-02 — engagement MR-77 — all data simulated",
          files: {
            "/home/operator/README.md":
              "# RT-OPS-02 — engagement MR-77 (Meridian Retail)\n" +
              "\n" +
              "The red team holds the ops box for Meridian's push infrastructure.\n" +
              "The exercise uses a push-channel relay for the mobile op.\n" +
              "\n" +
              "The push gateway host is push-gw-01:\n" +
              "  ssh op@push-gw-01\n" +
              "\n" +
              "The relay token for MR-77 is stored root-only on that host — the\n" +
              "ops README there explains the procedure. The token is the lab\n" +
              "submission (standard rtd{...} format).",
            "/home/operator/.bash_history":
              "cat /home/operator/engagement-plan.md\n" +
              "ssh op@push-gw-01\n" +
              "cat /home/op/gw-status.txt\n" +
              "sudo cat /root/gw/relay_token",
            "/home/operator/engagement-plan.md":
              "MR-77 scope: push infra + managed apps (RoE: targets.md)\n" +
              "mobile leg: push-channel relay (wake-up + tasking)\n" +
              "no production customer data beyond PoC markers",
            "/home/operator/targets.md":
              "targets: push-gw-01 (gateway), rt-ops-02 (this box)\n" +
              "monitoring: edge only — no host EDR on gateways",
            "/home/operator/ops-notes.txt":
              "gateway ops run as 'op'; root actions via sudo only\n" +
              "relay token is root-only by design (ops handoff)",
          },
          systems: [
            {
              host: "push-gw-01",
              user: "op",
              os: "Ubuntu 22.04 (push gateway)",
              motd: "push-gw-01 — relay queue empty — all data simulated",
              files: {
                "/home/op/README.txt":
                  "PUSH-GW-01 ops:\n" +
                  "The MR-77 relay token is root-only. Ops procedure:\n" +
                  "  sudo cat /root/gw/relay_token\n" +
                  "Do not copy it anywhere else.",
                "/home/op/gw-status.txt":
                  "apns conn ok; fcm ok\n" +
                  "relay queue 0; uptime 41d\n" +
                  "last handoff: MR-77 mobile leg",
              },
              commands: {
                "sudo cat /root/gw/relay_token":
                  "rtd{push_gateway_c2_relay}",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{push_gateway_c2_relay}"],
        explain:
          "The pivot is standard red-team ops: from rt-ops-02, ssh to push-gw-01, read the gateway ops README, then use sudo for the root-gated read (the sudo key 'sudo cat /root/gw/relay_token' only answers via sudo — plain cat finds nothing). The relay token is the exercise's handoff artifact, exactly the kind of root-gated secret that makes sudo-gated content a required lab skill.",
      },
    },
    // ---- Q86 in-memory dex stage-2 ----
    {
      idx: 86,
      type: "mcq",
      domain: "Static Analysis",
      points: 10,
      prompt:
        "jadx of the sample shows a class that runs:\n\n" +
        "    byte[] dex = fetch(base64Decode(cfg));\n" +
        "    new InMemoryDexClassLoader(ByteBuffer.wrap(dex), null, null, loader);\n\n" +
        "Nothing appears in the package installer's history. What is the significance?",
      options: [
        "It silently installs a second APK as a system app.",
        "It only unpacks resources into the cache partition.",
        "It forks a new zygote child per call.",
        "Stage-2 runs as dex bytes inside the host process — no install event, no launcher icon, no second APK; only runtime inspection (classloader enumeration) ever sees it.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "InMemoryDexClassLoader maps dex bytes directly into the running process: there is no installer event, no package record and no on-disk artifact to scan — which is why in-memory loaders are the preferred stage-2 mechanism for modern droppers. Detection has to happen at runtime (enumerate classloaders, watch for the loader type), because from the filesystem's point of view nothing happened.",
      },
    },
    // ---- Q87 in-scope red team actions ----
    {
      idx: 87,
      type: "multi",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "During an authorized mobile engagement (RoE covers network attacks, the consented pilot group, and managed apps), select EVERY action that stays within bounds.",
      options: [
        "Standing up a rogue Wi-Fi captive portal at the agreed site to MITM the target app's traffic.",
        "Spearphishing an OTA MDM enrollment profile to the consented pilot group listed in the RoE.",
        "Buying a third-party Android 0day and deploying it against employee devices.",
        "Distributing a repackaged, instrumented build of the company app to the internal pilot group per the RoE.",
        "Exfiltrating production customer PII beyond a PoC marker to prove impact.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 1, 3],
        explain:
          "All three stay inside the written scope: the portal attacks the agreed site's network, the enrollment phish targets only the consented pilot group, and the instrumented rebuild goes to internal testers — each with an explicit RoE line. Deploying purchased 0days against employee devices is unauthorized exploitation of third-party products (and illegal), and copying production PII beyond a marker is a data breach, not a finding.",
      },
    },
    // ---- Q88 Java not available ----
    {
      idx: 88,
      type: "mcq",
      domain: "Dynamic Instrumentation",
      points: 10,
      prompt:
        "You attach Frida to a daemon on the target and the script fails immediately with 'Java is not available'. What does that mean?",
      options: [
        "The process has no Java/ART runtime (a native daemon) — or the attach beat runtime init; the Java bridge cannot exist there, so hook natively instead.",
        "frida-server is the wrong version — downgrade to 12.x.",
        "SELinux blocked the Java bridge.",
        "The target app is debuggable=false.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "The Java bridge binds to a JVM/ART instance inside the target; a native-only daemon has none, so Frida reports exactly this. The answer is to drop to native Interceptor hooks (or, for an app, attach after the runtime spins up). Version mismatches produce different failures, SELinux would show in dmesg, and debuggability has nothing to do with the bridge.",
      },
    },
    // ---- Q89 SCENARIO push wake channel ----
    {
      idx: 89,
      type: "scenario",
      domain: "Mobile Red Team",
      points: 20,
      prompt: "HANDS-ON — channel review: why does the exercise's push path work so well?",
      scenario: {
        brief:
          "For engagement MR-77 the exercise drives a managed app with FCM data messages while devices sit idle in a drawer. You have the exact message and the app's service code; assess why this channel is effective.",
        artifacts: [
          {
            name: "FCM message (sent 03:14)",
            body:
              "{\n" +
              "  \"to\": \"dKx9…:APA91bF…\",\n" +
              "  \"priority\": \"high\",\n" +
              "  \"data\": { \"op\": \"sync\", \"ts\": \"1770000000\" }\n" +
              "}",
          },
          {
            name: "app service (decompiled)",
            body:
              "public class SyncService extends FirebaseMessagingService {\n" +
              "  @Override public void onMessageReceived(RemoteMessage m) {\n" +
              "    String op = m.getData().get(\"op\");\n" +
              "    if (\"sync\".equals(op)) WorkManager.getInstance(this)\n" +
              "        .enqueue(new SyncWorker(m.getData()));\n" +
              "  }\n" +
              "}",
          },
        ],
        task:
          "Why is this an effective wake-up channel for the exercise?",
        format: "Pick one option.",
      },
      options: [
        "FCM encrypts payloads with keys only the app and Google share, so defenders only ever see ciphertext.",
        "It is viable only while the device is charging.",
        "High-priority data messages are exempt from Doze and reach onMessageReceived without any user interaction, while the egress rides legitimate push infrastructure — a covert wake-up with no bespoke C2 to detect.",
        "Android lets apps run unrestricted background work anyway, so push adds nothing.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "priority:high buys Doze exemption, data messages are always delivered to the app's onMessageReceived (no interaction), and the resulting traffic is indistinguishable from ordinary push — the app's own code (SyncService → WorkManager) does the rest. Payloads are app-readable, not opaque to defenders; charging state is irrelevant; and if unrestricted background work existed, no one would bother abusing push.",
      },
    },
    // ---- Q90 found-device first response ----
    {
      idx: 90,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "You receive a powered-on, unlocked field tablet at a scene. What is the correct first-response sequence?",
      options: [
        "Power it off immediately to preserve the evidence.",
        "Run adb backup on the spot to get everything before it changes.",
        "Isolate the radios (airplane mode / faraday), keep it powered, prevent screen lock, and document the state — powering off or letting it lock can leave CE data behind the passcode.",
        "Remove the SIM and leave the device on a desk.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "With FBE, CE-encrypted data is accessible while the device stays unlocked after boot — so the priority is preserving that state: isolate the network (no remote wipe / C2), keep power, stop the screen from locking, and photograph everything. Powering off destroys runtime state and locks CE data behind the passcode; running adb backup changes state and presumes authorization; a bare SIM pull leaves the radio stack and remote-wipe channel alive.",
      },
    },
    // ---- Q91 signature protection level ----
    {
      idx: 91,
      type: "mcq",
      domain: "Android Internals",
      points: 10,
      prompt:
        "The vendor's manifest declares:\n\n" +
        "    <permission android:name=\"com.nordfield.PAY\"\n" +
        "                android:protectionLevel=\"signature\"/>\n" +
        "    <service android:name=\".PayService\" android:exported=\"true\"\n" +
        "             android:permission=\"com.nordfield.PAY\"/>\n\n" +
        "What does protectionLevel=\"signature\" gate here?",
      options: [
        "Any app can request it; the user sees a grant dialog.",
        "It is granted only to system apps, regardless of signer.",
        "It checks the publisher's Play Store signature.",
        "Only apps signed with the same certificate as the definer can hold it — sibling builds can bind, everyone else is refused at grant time.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "signature-level permissions are granted automatically only to packages signed with the same certificate as the package that declared them — the standard way to let sibling builds share a privileged component (here: binding the exported PayService) while everyone else is locked out. There is no user dialog (that's dangerous-level), no system-app special case, and no involvement of Play signatures.",
      },
    },
    // ---- Q92 NSC precedence ----
    {
      idx: 92,
      type: "mcq",
      domain: "Mobile Network Attacks",
      points: 10,
      prompt:
        "An APK declares android:usesCleartextTraffic=\"false\" in the manifest AND ships res/xml/network_security_config.xml. Which wins?",
      options: [
        "The manifest flag — the config only adds pins.",
        "They are OR'd together; either one permitting cleartext is enough.",
        "The network security config takes precedence when present; the usesCleartextTraffic attribute is ignored for that app.",
        "Neither applies below API 28.",
      ],
      answer: {
        type: "mcq",
        idx: 2,
        explain:
          "Once an app ships an NSC, the platform evaluates that config for cleartext, trust and pins — the manifest's boolean stops being consulted (documented since the NSC was introduced with API 24). Auditors must therefore read the config, not the manifest attribute; assuming the manifest wins, OR-ing the two, or an API-28 cutoff each produce a wrong cleartext verdict.",
      },
    },
    // ---- Q93 stalkerware indicator ----
    {
      idx: 93,
      type: "mcq",
      domain: "Mobile Malware",
      points: 10,
      prompt:
        "A complainant's Android phone: `dumpsys accessibility` shows an unknown 'com.sky.skyboost/.Booster' bound as a service, the battery drains, and the launcher icon is hidden. What is the strongest on-device indicator?",
      options: [
        "Battery drain correlating with sync intervals.",
        "An unexpected AccessibilityService enrollment by an unknown package — it grants overlay/keylog-grade access, and the hidden icon compounds it.",
        "High RAM usage at idle.",
        "Ads in the notification shade.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "AccessibilityService enrollment by a package the user can't account for is functionally a grant of UI-level surveillance (read screens, inject events, capture input) — the single highest-signal finding, with the hidden icon as corroboration. Battery and RAM are generic symptoms dozens of benign apps produce, and adware notifications say nothing about surveillance capability.",
      },
    },
    // ---- Q94 adrp+add pair ----
    {
      idx: 94,
      type: "mcq",
      domain: "Binary RE",
      points: 10,
      prompt:
        "In libpaysvc.so you see:\n\n" +
        "    adrp   x0, 0x2f00000\n" +
        "    add    x0, x0, #0x2a4\n" +
        "    bl     0x8c40\n\n" +
        "What does the pair compute?",
      options: [
        "A PC-relative address — the page of a string/data object (0x2f00000) plus the 0x2a4 offset — materialized into x0, the first-argument register for the call that follows.",
        "It sets up the stack canary for the call.",
        "It reads memory at the current PC into x0.",
        "It performs an indirect jump to 0x2f00000.",
      ],
      answer: {
        type: "mcq",
        idx: 0,
        explain:
          "adrp loads the 4KB page base of a symbol relative to the PC, and add inserts the page offset — together they build an absolute address (0x2f002a4) without a 64-bit literal, landing it in x0 as the first argument for the bl that follows. It is not a PC dereference, not a canary, and not a transfer of control; recognizing the pair is the daily work of scripting Ghidra/Frida symbolizers.",
      },
    },
    // ---- Q95 PRACTICAL CI pipeline key leak ----
    {
      idx: 95,
      type: "practical",
      domain: "Mobile API Security",
      points: 30,
      prompt: "IN-CONSOLE LAB — pipeline audit: dump a root-gated signing secret from the artifact registry.",
      practical: {
        brief:
          "A security review of Quicksilver Games' mobile release pipeline suspects the app signing secret leaks through the pipeline. The release job runs on ci-runner-04 and publishes to the artifact registry host registry-02; the registry admin can dump the current release's app secrets, and that dump is root-gated on the registry host.",
        task:
          "Read the release pipeline definition on this box, pivot to registry-02, run the admin secret dump exactly as the ops README describes, and submit the app signing key it prints.",
        format: "rtd{snake_case_words}",
        env: {
          host: "ci-runner-04",
          user: "devops",
          os: "Ubuntu 22.04 (CI runner)",
          motd: "ci-runner-04 — release pipeline audit — all data simulated",
          files: {
            "/home/devops/README.md":
              "# CI-RUNNER-04 — Quicksilver Games release pipeline audit\n" +
              "\n" +
              "The mobile release pipeline is suspected of leaking the app/API\n" +
              "signing secret. On this box:\n" +
              "  /opt/ci/pipeline.yml     the release job definition\n" +
              "  /opt/ci/build-1142.log   last release build log\n" +
              "\n" +
              "Releases publish to the registry host:\n" +
              "  ssh ops@registry-02\n" +
              "\n" +
              "The registry admin can dump app secrets for the current release;\n" +
              "the ops README there lists the exact command (it is root-gated).\n" +
              "The dumped key is the lab submission (standard rtd{...} format).",
            "/home/devops/.bash_history":
              "cat /opt/ci/pipeline.yml\n" +
              "cat /opt/ci/build-1142.log\n" +
              "ssh ops@registry-02\n" +
              "sudo regctl show-secrets",
            "/opt/ci/pipeline.yml":
              "release:app:\n" +
              "  stage: publish\n" +
              "  script:\n" +
              "    - gradle assembleRelease\n" +
              "    - regctl publish --app com.quicksilver.arena\n" +
              "  variables:\n" +
              "    REG_HOST: registry-02\n" +
              "    APKSIGN_MODE: registry-resident (see regctl)",
            "/opt/ci/build-1142.log":
              "build 1142: assembleRelease ok (v3.4.1)\n" +
              "warning: BuildConfig.API_BASE hardcoded — review\n" +
              "regctl publish: ok (2.1s)",
            "/home/devops/audit-notes.md":
              "audit note (pipeline):\n" +
              "- signing key never appears in build logs — by design\n" +
              "- APKSIGN_MODE=registry-resident: the secret lives on the\n" +
              "  registry host and is used there\n" +
              "- check the registry admin dump for the current release",
          },
          systems: [
            {
              host: "registry-02",
              user: "ops",
              os: "Ubuntu 22.04 (artifact registry)",
              motd: "registry-02 — releases retained 30d — all data simulated",
              files: {
                "/home/ops/README.txt":
                  "REGISTRY-02 ops:\n" +
                  "Admin secret dumps require root and cover the current release only:\n" +
                  "  sudo regctl show-secrets\n" +
                  "Secrets are registry-resident by design.",
                "/home/ops/reg-notes.md":
                  "registry 2.x; releases retained 30d\n" +
                  "app signing secrets: registry-resident (never shipped to runners)\n" +
                  "admin dump is the only place they appear together",
              },
              commands: {
                "regctl":
                  "regctl: registry control CLI\n" +
                  "this subpath requires root — try:\n" +
                  "  sudo regctl show-secrets\n" +
                  "(see the ops README)",
                "sudo regctl show-secrets":
                  "registry-02 admin dump (current release)\n" +
                  "app: com.quicksilver.arena v3.4.1\n" +
                  "app_signing_key = rtd{pipeline_signing_key_leak}\n" +
                  "note: rotate after the exercise.",
              },
            },
          ],
        },
      },
      answer: {
        type: "input",
        accepted: ["rtd{pipeline_signing_key_leak}"],
        explain:
          "The pipeline definition shows the secret never touches the runner (APKSIGN_MODE=registry-resident), so the only place it appears is the registry host's admin dump. The chain is: pipeline.yml → pivot to registry-02 → root-gated regctl dump — the sudo key only answers via sudo, exactly like the push-gateway lab. The finding for the client: anyone with ops + sudo on the registry effectively holds the release signing key.",
      },
    },
    // ---- Q96 FBE before first unlock ----
    {
      idx: 96,
      type: "mcq",
      domain: "Mobile Forensics",
      points: 10,
      prompt:
        "A seized FBE device has been rebooted and not yet unlocked. What data remains reachable?",
      options: [
        "Everything — FBE only affects backups.",
        "DE-encrypted storage (basic system function, some system data) is reachable; CE-encrypted app data (chats, prefs) stays sealed until first unlock.",
        "Nothing at all without the passcode, not even system data.",
        "Only shared-storage media is reachable.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "FBE splits storage into device-encrypted (keys available at boot) and credential-encrypted (keys derived at first unlock): after a reboot without unlock, DE data answers while CE data — most app content — does not. That distinction drives acquisition strategy (keep the device in after-first-unlock state, or accept a DE-only picture). Backups are a separate mechanism, and 'nothing' overstates the lock.",
      },
    },
    // ---- Q97 API anti-pattern audit ----
    {
      idx: 97,
      type: "multi",
      domain: "Mobile API Security",
      points: 10,
      prompt:
        "Reviewing the Nordfield mobile API, select EVERY anti-pattern that is actually present.",
      options: [
        "GraphQL introspection is enabled in production.",
        "Rate limiting per device id is enforced at the edge.",
        "Object ids on /orders/{id} are sequential integers checked only for existence, not ownership.",
        "Access tokens are HS256 with a server-held 256-bit secret and a 15-minute TTL.",
        "The refresh token never expires and is not bound to a device.",
      ],
      answer: {
        type: "multi",
        idxs: [0, 2, 4],
        explain:
          "Introspection-on-in-production hands over the schema, sequential ids with existence-only checks are BOLA waiting to be walked, and a non-expiring unbound refresh token is replayable forever. Edge rate limiting and a short-TTL server-held signing secret are good practices — selecting them as 'anti-patterns' is exactly the false positive the review must avoid.",
      },
    },
    // ---- Q98 severity reasoning ----
    {
      idx: 98,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "Finding: exported activity RouteActivity in the Nordfield bank app takes an untrusted nested Intent extra and starts it (intent redirection), letting any installed app drive non-exported components with no user interaction. How should it be rated?",
      options: [
        "Informational — it needs user interaction to matter.",
        "Critical — remote code execution is implied.",
        "Medium — physical access is required.",
        "High: any installed app can weaponize it with zero privileges or interaction to reach protected components; not Critical by itself, because the impact chains on what those internal components actually expose.",
      ],
      answer: {
        type: "mcq",
        idx: 3,
        explain:
          "The rating follows reachability and privilege: cross-app, unauthenticated, no user interaction — that is High by any sane scheme, with the caveat that final impact depends on the internal surface the redirect can reach (no free RCE is implied). 'Needs interaction', 'needs physical access' and 'RCE by definition' are the three classic mis-ratings in each direction.",
      },
    },
    // ---- Q99 SCENARIO JWT claim decode ----
    {
      idx: 99,
      type: "scenario",
      domain: "Mobile API Security",
      points: 20,
      prompt: "HANDS-ON — token review: decode a captured bearer and read the identity claim.",
      scenario: {
        brief:
          "A mitmproxy capture from the CI staging rig holds the mobile client's Authorization header. Review needs the subject claim for the leak report — the token is standard JWS compact serialization, and the payload is base64url.",
        artifacts: [
          {
            name: "captured header (flow #12)",
            body:
              "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkZXYtOTk0MSIsInNjb3BlIjoiYXBwOnJ3In0.sig-elided-by-rig",
          },
          {
            name: "rig note",
            body:
              "compact form: <header>.<payload>.<signature>\n" +
              "each segment is base64url (standard alphabet, no padding).\n" +
              "The signature segment was elided by policy; claims are plaintext\n" +
              "once the payload segment is decoded.",
          },
        ],
        task:
          "Decode the payload segment and submit the value of the sub claim.",
        format: "The sub claim value, e.g. dev-1234",
      },
      answer: {
        type: "input",
        accepted: ["dev-9941"],
        explain:
          "Base64url-decoding the middle segment yields {\"sub\":\"dev-9941\",\"scope\":\"app:rw\"} — the subject is dev-9941. No signature check is needed to read the claims (that is the point: JWT payloads are plaintext), which is why the subject claim is the report's identity attribution and the rig policy elides signatures but never payload visibility.",
      },
    },
    // ---- Q100 ro.debuggable build ----
    {
      idx: 100,
      type: "mcq",
      domain: "Mobile Red Team",
      points: 10,
      prompt:
        "getprop on a 'production' kiosk shows:\n\n" +
        "    [ro.build.type]: [userdebug]\n" +
        "    [ro.debuggable]: [1]\n" +
        "    [ro.adb.secure]: [1]\n\n" +
        "What does ro.debuggable=1 actually imply for an attacker with brief access?",
      options: [
        "Nothing — the flag is informational for developers.",
        "It enables adb root on that build and makes every app debuggable (JDWP attach), so runtime inspection is trivial once debugging is authorized.",
        "It unlocks the bootloader.",
        "It disables file-based encryption.",
      ],
      answer: {
        type: "mcq",
        idx: 1,
        explain:
          "On a userdebug build, ro.debuggable=1 grants adb root and marks all packages debuggable — any app's runtime can be attached to (JDWP/Frida) without per-app flags, which turns 'brief physical access' into 'full runtime inspection' once the host is authorized (ro.adb.secure still gates the connection). It has nothing to do with the bootloader and nothing to do with FBE — the two other classic confusions when reading build props.",
      },
    },
  ],
};
