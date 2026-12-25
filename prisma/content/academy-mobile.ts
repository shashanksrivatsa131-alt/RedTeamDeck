import type { CourseSeed } from "./types";

/**
 * Mobile Exploitation curriculum — the academy's eleventh path.
 * All hosts, domains, packages and company names are synthetic lab assets
 * (10.x ranges, *.test / *.example zones, Nordwind Mobility / HalcyonPay).
 * Real-world citations (families, tools, platform rules) are accurate; every
 * lesson answer is DERIVED by applying the taught method to the shipped
 * artifacts and never appears verbatim in task, hints, guidewalk or options.
 */
export const MOB_COURSES: CourseSeed[] = [
  {
    slug: "MOB-501",
    code: "MOB-501",
    title: "Mobile Attack Surface & Android Internals",
    level: "medium",
    summary:
      "The Android platform from an operator's point of view: Zygote, ART, Binder and the per-app sandbox, the manifest as an attack-surface contract, APK anatomy and the signature chain, and ADB-driven mapping of everything a device exposes.",
    hours: 4,
    lessons: [
      {
        id: "MOB-501-L1",
        idx: 1,
        title: "The Android Stack: Zygote, ART, Binder and the Per-App Sandbox",
        brief: "Learn the process model, IPC fabric and per-app identity that every Android attack depends on.",
        theory: [
          {
            type: "p",
            text: "You already move through Linux estates like a local — now learn the mobile fork of that world. Android is a hardened Linux distribution where the framework enforces one rule above all: every app is its own island, with its own Linux identity, its own SELinux domain and exactly one sanctioned way to talk to the system. Understanding how the islands are built, and the single IPC fabric that connects them, is what separates mobile operators from people who merely run app scanners.",
          },
          {
            type: "table",
            head: ["Layer", "What it is", "What offense cares about"],
            rows: [
              ["Linux kernel", "processes, drivers — including the Binder IPC driver and shared-memory handles", "old kernel bugs, Binder driver parsing, syscall filter gaps"],
              ["HAL / vendor", "proprietary interfaces to radio, camera, sensors, trusted OS", "vendor blobs run privileged, are rarely patched, parse attacker-shaped input"],
              ["ART + native runtime", "the Dalvik-substituting runtime executing DEX bytecode beside JNI native libraries", "DEX is the reversing target; native libs hide keys and checks"],
              ["Java framework (system_server)", "the monolithic system process hosting window manager, activity manager, package manager", "every Binder service here is reachable attack surface"],
              ["Apps", "sandboxed processes, one identity per package", "the islands you will spend whole engagements hopping between"],
            ],
          },
          {
            type: "p",
            text: "App processes do not start the way you are used to. A root process called **Zygote** boots early, preloads the entire Java framework and common resources into memory, and then sits waiting. When you tap an icon, the system asks Zygote to **fork** a child; the child inherits the warm framework heap through copy-on-write and only then has the app's own code loaded into it. Every app process on the device is therefore a fork of the same parent — visible in any process listing as an identical PPID — and an entire class of framework preloading assumptions rides along with that.",
          },
          {
            type: "code",
            lang: "text",
            caption: "process listing on a lab phone — apps are all children of zygote",
            code: `$ adb shell ps -A | grep -E 'zygote|system_server|u0_a'
USER      PID  PPID  NAME
root      452     1  zygote64
root      453     1  zygote
system   1284   452  system_server
u0_a133  4471   452  com.example.notes
u0_a217  4612   452  com.nordwind.tools
u0_a9    4702   452  com.example.calc`,
          },
          {
            type: "p",
            text: "The account names in that listing encode the sandbox itself. Each installed app is allocated its own Linux identity at install time: the framework reserves identities from a fixed base for applications, and the u0_aNNN account name maps directly onto that identity — u0_a133 runs as 10133, u0_a217 as 10217, u0_a9 as 10009. When two apps share an identity, they share a sandbox and can read each other's data; when they do not, the kernel itself is the wall between them. This single mapping is the backbone of every inter-app attack you will assess.",
          },
          {
            type: "p",
            text: "**Binder** is the one sanctioned bridge between islands. It is a kernel driver exposing a device node, a binary parcel serialization format, and an object-capability model: you can only call a service you hold a handle to. The system_server process is the great mediator — activity starts, package queries, window operations, location, notifications all ride Binder transactions described by AIDL interfaces. For an attacker the arithmetic is simple: every Binder service your app's identity can reach is attack surface, and most framework vulnerabilities of the last years live exactly there. Vendors add two more instances — hwbinder and vndbinder — for HAL traffic.",
          },
          {
            type: "callout",
            tone: "info",
            title: "One fabric to rule them all",
            text: "Android's security model is not primarily about kernel bugs — it is about who can talk to whom over Binder. Enumerating reachable services with 'service list' and package visibility rules is the mobile equivalent of a port scan.",
          },
          {
            type: "list",
            items: [
              "one Linux identity per app, allocated from the application base identity range at install time",
              "a per-app SELinux domain so even root-of-app confusion cannot silently cross islands",
              "a seccomp-bpf syscall filter applied to every app process, trimming the raw kernel surface",
              "app data directories enforced by DAC and SELinux — no app reads another's files by default",
            ],
          },
          {
            type: "p",
            text: "Finally, the runtime. Apps ship Dalvik Executable (DEX) bytecode, which the **Android Runtime (ART)** executes with a blend of just-in-time and ahead-of-time compilation — dex2oat produces odex and vdex artifacts for installed packages. What this means for you: the reversing target is DEX plus whatever JNI libraries ride in lib/ for each CPU ABI, and tooling that understands smali or DEX is your disassembler for the Java side of the house.",
          },
        ],
        task: {
          prompt: `Field snapshot from a lab phone handed to you mid-engagement:

$ adb shell ps -A | grep -E 'zygote|system_server|nordwind|arcade|halcyonpay'
USER      PID  PPID  NAME
root      452     1  zygote64
root      453     1  zygote
system   1284   452  system_server
u0_a155  5107   452  com.nordwind.rider
u0_a88   6231   452  com.halcyonpay.wallet
u0_a231  7014   453  com.example.arcade
u0_a42   7318   452  com.nordwind.fleet

You are about to write a custom sepolicy note and need the exact sandbox identity the rider app runs under. Apply the platform's account-name mapping taught in this lesson to the rider process and reply its numeric Linux identity.`,
          format: "a plain integer, no decoration.",
          example: "if the account name ended in the digits for forty-two you would reply 10042",
        },
        answer: {
          type: "input",
          accepted: ["10155"],
          explain:
            "The rider process runs under the account u0_a155. Android allocates application identities from the application base of 10000, and the account suffix is the offset: 10000 + 155 gives the sandbox identity the kernel enforces for that app. Every other app in the listing maps the same way, which is how you can spot shared-sandbox installs at a glance.",
        },
        hints: [
          "The USER column is not a random handle: the framework derives each app's Linux identity from a fixed base value.",
          "The rule taught in this lesson: the numeric suffix of the account name is added to the application base identity of 10000.",
          "Read the suffix digits on the rider process row, add them to that base, and reply the sum as an integer.",
        ],
        guidewalk: [
          "Find the rider app's row in the process listing and note the exact account name in the USER column.",
          "Recall how the framework maps installed apps' account names onto Linux identities.",
          "Isolate the numeric suffix of that account name and apply the base-plus-offset rule.",
          "Reply the resulting integer only.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "MOB-501-L2",
        idx: 2,
        title: "Manifest and Permissions: Reading the App's Public Contract",
        brief: "Parse manifests, exported semantics and permission protection levels like an attack-surface map.",
        theory: [
          {
            type: "p",
            text: "Every Android app ships a manifest that doubles as its public contract with the platform: which components exist, which of them the outside world can reach, and which permissions guard the doors. Attack-surface mapping on Android is largely the discipline of reading this contract faster than the developers wrote it. You will pull it with apktool or aapt, but first you need the semantics the platform actually enforces.",
          },
          {
            type: "table",
            head: ["Component", "Role", "Export semantics"],
            rows: [
              ["Activity", "one screen with a lifecycle", "exported automatically when an intent-filter is declared; explicit attribute required for filtered components on modern targets"],
              ["Service", "background work, optionally bound", "same intent-filter rule; bound services often guarded with a system bind permission"],
              ["Broadcast receiver", "reacts to system or app events", "any custom action it registers is reachable by default — custom actions are not protected broadcasts"],
              ["Content provider", "structured data over URIs", "exported historically defaulted to true; must be explicitly closed on modern targets"],
            ],
          },
          {
            type: "p",
            text: "The intent-filter rule is where developers leak doors constantly: declaring a filter implies export, because the system must be able to deliver matching intents from anywhere. An activity with a deep-link filter is reachable by any other app and, if the link is browsable, by a web page. A receiver listening on a custom action string can be triggered by any installed app, because custom actions carry no platform protection — only broadcasts the OS itself declares as protected are restricted to system senders.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "a guarded door in a teaching manifest (FleetOps lab app)",
            code: `<activity android:name=".OpsPanelActivity"
          android:exported="true"
          android:permission="com.nordwind.perm.FLEET_CONTROL">
    <intent-filter>
        <action android:name="android.intent.action.VIEW"/>
        <data android:scheme="fleetops"/>
    </intent-filter>
</activity>`,
          },
          {
            type: "p",
            text: "Permissions come in protection levels, and the level decides who can ever hold a permission. **Normal** level permissions are granted silently to any requester at install time — they gate access to non-sensitive plumbing. **Dangerous** level permissions cover data or behavior the user should control: they produce the consent dialog and can be revoked in Settings. **Signature** level permissions are granted only to packages signed with the same certificate as the package declaring them — they are the platform's way of letting one vendor's apps share privileged glue. A fourth, signatureOrSystem, additionally admits signed platform packages.",
          },
          {
            type: "table",
            head: ["Protection level", "Who can hold it", "Attacker's view"],
            rows: [
              ["normal", "every requester, silently at install", "a door with no lock — holding it is a formality"],
              ["dangerous", "any app, after user consent, revocable", "a door with a human lock — phishable, askable"],
              ["signature", "only packages signed with the declaring key", "a real wall unless you can sign with the vendor key"],
              ["signatureOrSystem", "vendor-signed or platform packages", "out of reach for ordinary apps"],
            ],
          },
          {
            type: "list",
            items: [
              "an exported component with no permission attribute is a public door for every installed app",
              "an exported component guarded only by a normal-level custom permission is still public — any app silently obtains the guard",
              "signature-level guards hold only as long as the signing key stays private",
              "sharedUserId (deprecated but still shipped) merges two apps into one sandbox and one identity",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The custom-permission trap",
            text: "Teams declare a custom permission to 'protect' an exported component and forget to set its level. The default protection level is normal — which means the guard is granted to any app that asks, silently. Always read the level, not the intent.",
          },
        ],
        task: {
          prompt: `Audit notes from the Nordwind Rider package, three custom permissions pulled from its manifest. For each, the install-time behavior was verified on the lab device:

1. com.nordwind.perm.FLEET_CONTROL — a requesting package receives it at install time only if it was signed with the very same certificate as the package that declared it; every other requester is refused outright with no dialog at all.

2. com.nordwind.perm.RIDE_LOCATION — the first time a requesting app actually needs the capability, the user sees the standard consent dialog and can later revoke the grant from the Settings application screen.

3. com.nordwind.perm.TELEMETRY_UPLOAD — every app that lists it in its manifest is granted it silently during install; there is no dialog, and no path to revoke it later.

Classify each permission by its protection level. Reply the three level keywords for these permissions in the order listed above, lowercase, joined by hyphens.`,
          format: "three lowercase level keywords joined by single hyphens, in the order the permissions are listed.",
          example: "for a differently-behaved trio you might reply normal-signature-dangerous",
        },
        answer: {
          type: "input",
          accepted: ["signature-dangerous-normal"],
          explain:
            "Same-certificate-only grants are the signature level: the platform compares signing certificates instead of asking anyone. The consent dialog plus Settings revocation is the classic dangerous level, as used for location and camera. A silent install-time grant with no revocation is the normal level — plumbing permissions that guard nothing the user would recognize. Joined in the listed order that is signature, then dangerous, then normal.",
        },
        hints: [
          "Classify each permission by how the platform decides who may hold it, not by what resource it names.",
          "Same-certificate-only grants, user consent dialogs, and silent install-time grants are the three behaviors to match against the taught levels.",
          "Write one level keyword per behavior in the order the permissions are listed, then join the three keywords with hyphens.",
        ],
        guidewalk: [
          "For each of the three permissions, extract the decision-maker: the signing certificate, the user, or nobody.",
          "Map each decision-maker to its taught protection level keyword.",
          "Keep the order exactly as the permissions are numbered in the audit note.",
          "Join the three lowercase keywords with hyphens and reply.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "MOB-501-L3",
        idx: 3,
        title: "APK Anatomy and the Signature Chain",
        brief: "Dissect an APK's ZIP layout and reason about v1, v2 and v3 signing schemes.",
        theory: [
          {
            type: "p",
            text: "An APK is a ZIP archive with a contract. Everything the platform needs to run and trust an app lives inside it: compiled code, resources, the binary-encoded manifest, native libraries, and the cryptographic evidence that ties the whole package to a developer identity. You will take APKs apart on every engagement — for analysis, for repackaging proof-of-concepts, and for spotting tampered builds — so the layout and the signature schemes deserve a permanent slot in your head.",
          },
          {
            type: "code",
            lang: "text",
            caption: "the anatomy at a glance",
            code: `$ unzip -l rider-release.apk
Archive:  rider-release.apk
  Length      Name
---------      ----
     9472  AndroidManifest.xml          <- binary XML, decoded by apktool/aapt
   406328  classes.dex                  <- DEX bytecode (multidex adds classes2.dex ...)
   126774  res/...                      <- compiled resources
    18240  resources.arsc               <- the resource table itself
   218112  lib/arm64-v8a/libnordwind.so <- per-ABI native libraries
     4136  assets/cfg.bin               <- raw files shipped as-is
     1204  META-INF/MANIFEST.MF         <- v1 JAR signature: per-entry digests
      984  META-INF/CERT.SF
     1208  META-INF/CERT.RSA            <- the signing certificate and signature`,
          },
          {
            type: "table",
            head: ["Entry", "Purpose", "Operator note"],
            rows: [
              ["classes*.dex", "app logic in DEX form", "jadx/apktool territory; secrets hide in constants"],
              ["resources.arsc + res/", "the compiled resource universe", "strings.xml decodes here — favorite secret stash"],
              ["AndroidManifest.xml", "binary XML contract", "always decode it first; it is the attack-surface map"],
              ["lib/<abi>/*.so", "JNI libraries", "ELF land: run strings, Ghidra, radare"],
              ["assets/", "opaque payload files", "configs, models, second-stage blobs, fonts that are not fonts"],
            ],
          },
          {
            type: "p",
            text: "Signing is a chain of three generations. The **v1 JAR scheme** signs per ZIP entry: MANIFEST.MF lists digests of every file, CERT.SF re-digests the manifest, and CERT.RSA carries the signature over it — so v1 never protects the ZIP container itself, and it breaks the moment files are added or modified. The **v2 scheme** fixes that by signing the entire file: an APK Signing Block is inserted between the entries and the central directory, hashing everything in one pass. The **v3 scheme** keeps the v2 structure but adds a proof-of-rotation lineage, letting a developer change keys while proving the new key descends from the old. A v4 companion scheme exists purely for incremental installs over ADB.",
          },
          {
            type: "p",
            text: "The platform rule that matters operationally: apps **targeting API level 30 or higher must be signed with the v2 scheme or newer** — a v1-only build targeting 30+ is refused at install time on Android 11 and above. Below that target, a v1-only build still installs and verifies. This is why old malware gets re-signed with v2, and why you check the scheme matrix before pushing a repackaged proof-of-concept to a modern farm device.",
          },
          {
            type: "code",
            lang: "text",
            caption: "reading the signature posture of a build",
            code: `$ apksigner verify --verbose rider-release.apk
Verifies
Verified using v1 scheme: true
Verified using v2 scheme: true
Verified using v3 scheme: true
Verified using v4 scheme: false
Signer #1 certificate SHA-256 digest: 9a1f...`,
          },
          {
            type: "list",
            items: [
              "aapt dump badging app.apk — package id, version, targetSdk, permissions in one screen",
              "apksigner verify --print-certs app.apk — signer certificate digests for clone detection",
              "keytool -printcert -jarfile app.apk — the v1 certificate details when present",
              "zipalign must run before v2+ signing, or use apksigner which preserves alignment",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Same package, different key",
            text: "Two APKs with the same package name but different signer digests cannot coexist — and an update signed with a different key is refused. When you find a 'cloned' banking app on a device, comparing signer digests is the fastest verdict you can hand the client.",
          },
        ],
        task: {
          prompt: `Staging drop from the Nordwind build farm — five rider builds with their signature posture verified, headed for the Android 14 lab devices (API level 34):

| Build         | targetSdk | v1 (JAR) | v2 (whole-file) | v3 (rotation) |
|---------------|-----------|----------|-----------------|---------------|
| rider-release | 34        | yes      | yes             | yes           |
| rider-qa      | 33        | yes      | no              | no            |
| rider-legacy  | 28        | yes      | no              | no            |
| rider-beta    | 34        | no       | yes             | no            |
| rider-pilot   | 30        | yes      | no              | no            |

Apply the platform's install-time signature gate taught in this lesson. For each build decide whether a stock Android 14 device installs it or refuses it. Reply the count of builds that install, then the count of builds that are refused, as two integers joined by a single hyphen.`,
          format: "two integers joined by a hyphen — installs first, then refusals.",
          example: "if two builds installed and one was refused you would reply 2-1",
        },
        answer: {
          type: "input",
          accepted: ["3-2"],
          explain:
            "The gate applies to builds targeting API 30 and above: they must carry v2 or newer, because v1 alone no longer satisfies verification there. rider-release (v2 present) and rider-beta (v2 present) pass; rider-qa, targeting 33 with v1 only, is refused; rider-pilot, targeting 30 with v1 only, is refused the same way. rider-legacy targets 28, below the gate, so its v1-only posture still installs. That is three installs and two refusals.",
        },
        hints: [
          "The platform gate taught in this lesson applies only to builds at or above a specific target API level — find that threshold first.",
          "A gated build passes when it carries at least one whole-file signature scheme, regardless of whether the older JAR scheme is also present.",
          "Count the survivors among the five rows first, then the refusals, and join the two totals with a hyphen.",
        ],
        guidewalk: [
          "Mark each row with the target API level and whether a whole-file scheme is present.",
          "Apply the install gate: whole-file scheme required for rows at or above the modern target threshold.",
          "Separate rows into installs and refusals, remembering the legacy row is below the threshold.",
          "Reply the two counts, installs first, joined by a hyphen.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "MOB-501-L4",
        idx: 4,
        title: "Capstone: Mapping a Device's Attack Surface with ADB",
        brief: "Chain device state, manifest and permission data into one entry-path count for a lab phone.",
        theory: [
          {
            type: "p",
            text: "The capstone move of internals work is turning three kinds of evidence — device state, a decoded manifest, and permission grants — into a single defensible statement about exposure. ADB is the instrument: it gives you the shell, the package manager and the package dumper that make a phone legible. This lesson's engagement walks a rooted lab phone end to end and produces the number a client actually understands: how many doors does an ordinary third-party app have into the target.",
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact A — device state and third-party packages with identities",
            code: `$ adb devices -l
 List of devices attached
 HT9WK0Q7 device product:labpixel model:labpixel device:labpixel transport:usb

$ adb shell getprop ro.build.version.sdk
34
$ adb shell getprop ro.build.version.release
14
$ adb shell getprop ro.debuggable
1

$ adb shell pm list packages -3 -U
package:com.nordwind.rider uid:10155
package:com.nordwind.fleet uid:10110
package:com.halcyonpay.wallet uid:10102
package:com.example.arcade uid:10064
package:com.example.solitaire uid:10087
package:com.example.puzzles uid:10092`,
          },
          {
            type: "code",
            lang: "xml",
            caption: "artifact B — rider manifest, decoded (twelve components declared)",
            code: `<manifest package="com.nordwind.rider">
  <permission android:name="com.nordwind.perm.RIDE_INBOX" android:protectionLevel="normal"/>
  <permission android:name="com.nordwind.perm.PAY_CTRL" android:protectionLevel="signature"/>
  <application android:label="Nordwind Rider" android:versionCode="4180">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
      </intent-filter>
    </activity>
    <activity android:name=".DeepLinkActivity" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.VIEW"/>
        <data android:scheme="nwd"/>
        <category android:name="android.intent.category.BROWSABLE"/>
      </intent-filter>
    </activity>
    <activity android:name=".SupportChatActivity" android:exported="true"/>
    <activity android:name=".RideShareActivity" android:exported="true"/>
    <activity android:name=".DebugPrefsActivity" android:exported="true"/>
    <service android:name=".TelemetryCollectorService" android:exported="true">
      <intent-filter>
        <action android:name="com.nordwind.rider.TELEMETRY"/>
      </intent-filter>
    </service>
    <service android:name=".FleetHandoffService" android:exported="true"/>
    <receiver android:name=".CommandReceiver" android:exported="true">
      <intent-filter>
        <action android:name="com.nordwind.rider.COMMAND"/>
      </intent-filter>
    </receiver>
    <provider android:name=".RideShareProvider"
              android:authorities="com.nordwind.rider.share"
              android:exported="true"/>
    <activity android:name=".PaymentResultActivity" android:exported="false"/>
    <service android:name=".AdminBridgeService" android:exported="true"
             android:permission="com.nordwind.perm.PAY_CTRL"/>
    <provider android:name=".FleetDataContentProvider"
              android:authorities="com.nordwind.rider.data"
              android:exported="false"/>
  </application>
</manifest>`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact C — who holds the rider's custom inbox permission",
            code: `$ adb shell dumpsys package com.nordwind.perm.RIDE_INBOX
Permission [com.nordwind.perm.RIDE_INBOX]
  protectionLevel: normal
  Packages holding this permission:
    com.example.arcade
    com.example.solitaire
    com.example.puzzles`,
          },
          {
            type: "table",
            head: ["Mapping step", "Command", "What it proves"],
            rows: [
              ["enumerate third-party apps", "pm list packages -3 -U", "the islands present, with their sandbox identities"],
              ["pull the target's contract", "apktool d or aapt dump xmltree", "every component and its exported state"],
              ["read permission grants", "dumpsys package <perm>", "which apps already hold which guards"],
              ["check device posture", "getprop ro.debuggable, adb devices", "debug builds and authorized hosts change everything"],
            ],
          },
          {
            type: "list",
            items: [
              "door class one — components exported with no permission guard: launchable, bindable, triggerable by any app",
              "door class two — external packages holding a normal-level custom permission of the target: they walk through a guard that was never a guard",
              "components behind signature-level permissions or closed with exported=false are not doors for ordinary apps",
              "record both the count and each door's name — the debrief needs the evidence trail, not just the total",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Lab phones only",
            text: "Mapping a device means enumerating what real people use. Keep engagement devices in the lab profile, never signed into personal accounts, and remember that every 'always allow this computer' ADB authorization leaves a key on the device you handed back.",
          },
          {
            type: "p",
            text: "The final number composes from both door classes: count the components in artifact B that any installed app can reach without holding any permission, then count the external holders of the inbox permission in artifact C. A component guarded by the signature-level permission, or explicitly closed, does not count. When you write the debrief, each counted door gets its own line with the artifact reference — that is what makes the number auditable rather than asserted.",
          },
        ],
        task: {
          prompt: `Using the three artifacts in this lesson's theory, quantify the rider app's inter-app exposure on the lab device. Count every entry path available to an ordinary third-party app already installed on the phone: the components in artifact B that are exported and carry no permission guard, plus the external packages in artifact C that hold the rider's custom inbox permission. Reply the total number of entry paths.`,
          format: "a single integer.",
          example: "if the artifacts together showed seven doors you would reply 7",
        },
        answer: {
          type: "input",
          accepted: ["12"],
          explain:
            "Artifact B holds nine unguarded exported components: the launcher activity, the deep-link activity, the support chat activity, the ride share activity, the debug prefs activity, the telemetry service, the fleet handoff service, the command receiver, and the share provider. The payment result activity and the data provider are closed with exported=false, and the admin bridge service sits behind a signature-level permission, so none of those count. Artifact C adds three external packages holding the normal-level inbox permission — a guard any app obtains silently. Nine components plus three permission holders gives the total.",
        },
        hints: [
          "Work the two door classes separately: manifest components first, permission holders second, then add.",
          "A component counts only when it is exported and no permission, signature guard or system bind requirement protects it.",
          "The inbox permission's protection level in artifact C tells you whether its holders earned anything — count every external holder named there.",
        ],
        guidewalk: [
          "Walk artifact B component by component, marking exported state and any permission guard.",
          "Set aside components that are closed or protected; keep a tally of the genuinely open ones.",
          "Read artifact C, note the protection level of the inbox permission, and count its external holders.",
          "Add both tallies and reply the total as a single integer.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "MOB-501 Certification Check",
      questions: [
        {
          q: "Which process is the direct parent of every forked Android application process?",
          options: ["init", "zygote", "system_server", "servicemanager"],
        },
        {
          q: "Two apps on a lab phone run under the same Linux identity. Which manifest attribute explains it?",
          options: ["android:process", "android:sharedUserId", "android:taskAffinity", "android:allowBackup"],
        },
        {
          q: "What does APK Signature Scheme v3 add over v2?",
          options: [
            "Per-entry JAR digests in META-INF",
            "Key rotation with a proof-of-rotation lineage",
            "Compression hints for zipalign",
            "Incremental install support over ADB",
          ],
        },
        {
          q: "An activity declares an intent-filter but no android:exported attribute, and the app targets API 33. What does the build tooling do?",
          options: [
            "Silently defaults the component to not exported",
            "Rejects the build — the attribute is mandatory for filtered components on modern targets",
            "Strips the intent-filter from the merged manifest",
            "Defaults the component to exported without warning",
          ],
        },
        {
          q: "pm list packages -U prints uid:10064 for a third-party app. The 10000 base marks…",
          options: [
            "the first of the per-app application identities",
            "the system server identity",
            "the SDK level the app targets",
            "the number of packages installed for that user",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Zygote preloads the framework and forks each app process; that shared parent is why app processes boot fast and share warm pages." },
        { idx: 1, why: "sharedUserId merges two packages into one sandbox and one identity — deprecated, but still present in legacy apps and a real finding." },
        { idx: 1, why: "v3 keeps the v2 whole-file structure and adds the rotation lineage; per-entry digests are v1 and incremental installs belong to v4." },
        { idx: 1, why: "Since apps target API 31, components with intent-filters must state android:exported explicitly or the manifest merger fails the build." },
        { idx: 0, why: "Application identities are allocated from a fixed base — the first application identity — with the package's appId as the offset." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "MOB-502",
    code: "MOB-502",
    title: "Android App Analysis: Static to Dynamic",
    level: "hard",
    summary:
      "The full app-analysis workflow on Android: apktool/jadx static triage, hunting hardcoded secrets in smali and resources, attacking exported components, then Frida and objection runtime hooks and SSL-pinning bypass to finish the kill chain.",
    hours: 5,
    lessons: [
      {
        id: "MOB-502-L1",
        idx: 1,
        title: "Static Triage: apktool, jadx and Reading Smali",
        brief: "Tear an APK apart with apktool and jadx and pull obfuscated secrets out of code and resources.",
        theory: [
          {
            type: "p",
            text: "Static triage is where every app engagement starts: before you install anything, you make the APK confess. The workflow is two tools deep — one that decodes the package back into resources and smali, one that lifts the DEX into readable Java — plus the habit of treating every string, byte array and resource entry as a potential secret. Developers ship API keys, staging endpoints and QA tokens into production builds with remarkable consistency, and obfuscation is usually a speed bump rather than a wall.",
          },
          {
            type: "code",
            lang: "text",
            caption: "the triage loop",
            code: `$ apktool d rider-qa.apk -o rider-qa
I: Using Apktool 2.9 on rider-qa.apk
I: Loading resource table...
I: Baksmaling classes.dex...
I: Copying assets and libs...
I: Copying unknown files...

$ jadx rider-qa.apk -d rider-jadx --deobf-min 3
INFO  - loading ...
INFO  - processing ...
INFO  - done, running with warnings: some code was decompiled incorrectly`,
          },
          {
            type: "p",
            text: "apktool gives you ground truth: the decoded **AndroidManifest.xml**, the full **res/** tree with strings.xml and friends materialized, **assets/** dumped verbatim, and **smali/** — the assembly of the DEX world. Smali is worth reading natively: registers v0 through vN with p-aliases for parameters, const-string and const/16 for immediates, and invoke-virtual, invoke-static, invoke-direct for the three call flavors you will see in every routine. jadx trades some fidelity for readability — its Java output is approximate in the corners but perfect for following logic and quoting findings.",
          },
          {
            type: "table",
            head: ["Secret stash", "Where it lives", "Triage move"],
            rows: [
              ["Build-time constants", "BuildConfig fields baked into the DEX", "grep -r 'BuildConfig' in jadx output, read FLAVOR/BUILD_TYPE fields"],
              ["Resource strings", "res/values/strings.xml and friends", "grep -riE 'key|token|secret|endpoint' res/"],
              ["Raw assets", "assets/ shipped verbatim", "file + strings + xxd every file, not just configs"],
              ["Native libraries", "lib/<abi>/*.so", "strings -a, then Ghidra for the deobfuscation routine"],
              ["Code-level obfuscation", "byte arrays XORed with a mask, then assembled", "read the transform, replay it offline"],
            ],
          },
          {
            type: "code",
            lang: "java",
            caption: "the classic obfuscation idiom, straight out of a jadx dump",
            code: `public final class Beacon {
    private static final int MASK = 0x5A;
    public static String host() {
        byte[] enc = { (byte)0x39, (byte)0x2A, (byte)0x3B, (byte)0x3B,
                       (byte)0x36, (byte)0x7C, (byte)0x31, (byte)0x3B };
        StringBuilder sb = new StringBuilder();
        for (byte b : enc) sb.append((char) (b ^ MASK));
        return sb.toString();
    }
}`,
          },
          {
            type: "p",
            text: "That idiom is defeated with a script or CyberChef in under a minute: the mask is a named constant, the byte array is right there, and the transform is a single fixed XOR applied per byte. When you find one of these, decode it and immediately check whether the recovered value still resolves — QA staging hosts and forgotten API gates outlive the teams that built them. Obfuscation like this fails not because XOR is weak in principle, but because the key ships in the same function as the ciphertext.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "An APK is a public archive",
            text: "Anything compiled into the client — keys, salts, endpoints, feature flags — must be assumed world-readable. Secrets that matter must live behind the backend's identity checks, never inside a package that anyone can download and baksmali.",
          },
          {
            type: "list",
            items: [
              "decode first, read the manifest, then grep resources before touching smali",
              "chase every named constant — masks, salts and IVs sit next to their data",
              "mirror the transform offline instead of reversing it in your head; the code is the spec",
              "screenshot both the obfuscated routine and the decoded value for the report",
            ],
          },
        ],
        task: {
          prompt: `From the static review of the Nordwind rider QA build — the staging tag assembler, exactly as jadx renders it:

public final class Staging {
    private static final int MASK = 0xEF;

    public static String tag() {
        byte[] enc = { (byte)0x81, (byte)0x98, (byte)0x8B, (byte)0xC2,
                       (byte)0x9C, (byte)0x9B, (byte)0x88, (byte)0xC2,
                       (byte)0xD7, (byte)0xD7 };
        StringBuilder sb = new StringBuilder();
        for (byte b : enc) sb.append((char) (b ^ MASK));
        return sb.toString();
    }
}

The build pipeline stamps this tag on every QA request, and the staging gate trusts it. Replay the transform offline and reply the exact tag string the routine assembles.`,
          format: "the literal decoded string, exactly as the routine builds it.",
          example: "if the byte array decoded to a differently-shaped tag you might reply qta-9931",
        },
        answer: {
          type: "input",
          accepted: ["nwd-stg-88"],
          explain:
            "The routine is a fixed-mask XOR: every byte of the array is combined with the constant 0xEF before being printed as a character. Applying the mask to each byte in order yields the ASCII characters that spell the staging tag. This is the exact reason the obfuscation is only cosmetic — the mask and the ciphertext ship in the same method.",
        },
        hints: [
          "The routine is a fixed-mask transform: every byte of the array is combined with the same constant before printing.",
          "Take the mask constant from the class and apply it to each byte of the array, one byte at a time, in order.",
          "Any scripting language or CyberChef's XOR operation with that hex mask recovers the text — reply it verbatim.",
        ],
        guidewalk: [
          "Copy the byte array and the mask constant out of the decompiled routine.",
          "Replay the per-byte transform offline with a script or CyberChef.",
          "Assemble the resulting characters into the tag string.",
          "Reply the literal string with no decoration.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "MOB-502-L2",
        idx: 2,
        title: "Exported Components: The Inter-App Attack Surface",
        brief: "Audit exported activities, services, receivers and providers for reachable attacks.",
        theory: [
          {
            type: "p",
            text: "Exported components are the doors between the islands you mapped in MOB-501. A second app on the same device needs no exploit to use them — start an activity, bind a service, fire a broadcast, query a provider — it only needs an intent. The attacker's app is fully controlled code, so every exported component is effectively a network-facing endpoint running with the victim app's identity. Your job is to enumerate them, then feed each one inputs its developer never imagined.",
          },
          {
            type: "table",
            head: ["Component", "If unguarded and exported, an attacker app can…"],
            rows: [
              ["Activity", "launch it directly with crafted extras, phish over its UI, or hijack its result flow"],
              ["Service", "start or bind it repeatedly, abusing its logic and draining its permissions"],
              ["Receiver", "fire its custom action with a forged intent and poison whatever it parses"],
              ["Provider", "query, insert or read its URIs — including traversal into private storage"],
            ],
          },
          {
            type: "p",
            text: "Providers deserve special cruelty because they deal in file paths. The classic bug: openFile() builds a File from a base directory plus the URI's path segments without canonicalizing. Java's File parent-plus-child constructor does not sanitize parent-hop segments — the operating system resolves them at syscall time. If the base sits two levels deep inside the app's data directory, a path that climbs out twice lands the caller anywhere in that directory tree, and openFile hands back a readable descriptor.",
          },
          {
            type: "code",
            lang: "java",
            caption: "teaching example — a cache provider that trusts its callers",
            code: `public class CacheProvider extends ContentProvider {
    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) {
        String rel = uri.getPath().replaceFirst("/", "");
        File root = new File(getContext().getCacheDir(), "exports");
        return ParcelFileDescriptor.open(
            new File(root, rel), ParcelFileDescriptor.MODE_READ_ONLY);
    }
}`,
          },
          {
            type: "p",
            text: "Count the hops precisely and the bug writes its own exploit. The cache root is cache/exports — two levels below the data directory root. A caller supplying two parent-hop segments followed by a path under the data directory escapes the export sandbox entirely: the provider will happily open the app's private preferences XML or databases. On the reporting side, this is a straightforward CWE-22 finding — the severity comes from what the app keeps in that tree.",
          },
          {
            type: "list",
            items: [
              "intent redirection — an exported activity pulls a nested intent extra and blindly starts it, hopping into private components",
              "implicit pending intents created without FLAG_IMMUTABLE — on older builds, any app fills in the missing fields",
              "taskAffinity manipulation — a rogue activity joins the victim's task and sits on top of its login screen",
              "grantUriPermissions plus clipData — URI grants leaking beyond the one component the developer meant to expose",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Enumerate before you exploit",
            text: "drozer automates exactly this sweep: list the exported surface, launch activities with arbitrary extras, query providers with crafted URIs. The manifest gives you the map; drozer and a repackaged test app are your feet on the ground.",
          },
        ],
        task: {
          prompt: `The fleet app ships an exported provider with no read permission. From its jadx dump:

public class FleetProvider extends ContentProvider {
    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode)
            throws FileNotFoundException {
        String rel = uri.getPath().replaceFirst("/", "");
        File root = new File(getContext().getFilesDir(), "shared");
        File target = new File(root, rel);
        return ParcelFileDescriptor.open(
            target, ParcelFileDescriptor.MODE_READ_ONLY);
    }
}

The fleet app's data directory is /data/data/com.nordwind.fleet, and its ride history database is the file rides.db stored inside the standard SQLite storage subdirectory that every Android app uses under its data directory. Reply the exact relative path value — the string the provider computes after stripping the URI's single leading slash — that makes openFile return a read handle to that database.`,
          format: "one relative path exactly as the provider computes it, parent-hop segments first.",
          example: "for a provider rooted at files/exports you might reply ../files/exports/dump.csv",
        },
        answer: {
          type: "input",
          accepted: ["../../databases/rides.db", "/../../databases/rides.db"],
          explain:
            "The provider's root is files/shared — two directory levels below the app's data directory, since the files directory itself is one level down. Climbing out with two parent-hop segments lands the path on the data directory, and the standard SQLite storage subdirectory plus the database filename completes the escape. The File constructor never rejects the hops; the kernel resolves them, so the exported provider hands out a descriptor to private data.",
        },
        hints: [
          "Work out exactly where the provider's root sits inside the app's data directory tree before counting any hops.",
          "Each parent-hop segment cancels exactly one directory level of the root path — count the levels from the root up to the data directory.",
          "From the root you climb out of two levels, then descend into the app's standard SQLite storage folder and name the database file.",
        ],
        guidewalk: [
          "Locate the provider's root: the files directory plus the shared subdirectory.",
          "Count directory levels from that root up to the app's data directory.",
          "Write the parent-hop segments that cancel those levels, then append the storage subdirectory and database filename.",
          "Reply the path exactly as the provider computes it after stripping one leading slash.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-502-L3",
        idx: 3,
        title: "Dynamic Analysis: Frida, objection and Pinning Bypass",
        brief: "Hook the running app with Frida and objection, and defeat SSL pinning with stack traces and mappings.",
        theory: [
          {
            type: "p",
            text: "Static analysis tells you what the code says; dynamic analysis tells you what the process does. The industry-standard instrument is **Frida**: a frida-server running on a rooted device exposes a debug protocol over USB, the CLI injects an agent into the target process, and the agent runs your JavaScript inside the app's own runtime. You spawn the target suspended, attach hooks, resume, and watch. Objection wraps the same machinery in a prebuilt command set so common post-exploitation moves are one-liners.",
          },
          {
            type: "code",
            lang: "text",
            caption: "a spawn-and-hook session",
            code: `$ frida -U -f com.nordwind.rider -l hooks.js
Spawning com.nordwind.rider...
Spawned com.nordwind.rider. Resuming main thread.
[USB::nordwind lab]-> Java.perform(function () {
    var Gate = Java.use("com.nordwind.net.Gate");
    Gate.isAllowed.implementation = function (host) {
        console.log("[+] isAllowed(" + host + ") -> forcing true");
        return true;
    };
});
[+] isAllowed(api.nordwind.test) -> forcing true`,
          },
          {
            type: "p",
            text: "The core primitives: **Java.use** grabs a class wrapper, replacing a method's **implementation** swaps its body at runtime, **Interceptor.attach** drops a native hook on any instruction address, and enumeration helpers walk loaded classes and modules. That covers runtime manipulation end to end — flip a license check's return value, dump a decryptor's inputs and outputs, or force a permission callback to grant. The one thing hooks cannot fix for you is not knowing what to hook: for that you need the crash logs and the mapping files.",
          },
          {
            type: "table",
            head: ["objection move", "Command", "What it gets you"],
            rows: [
              ["persistent instrumentation", "objection patchapk -s rider.apk", "a repackaged APK with the Frida gadget embedded — no root needed"],
              ["live exploration", "objection -g com.nordwind.rider explore", "an interactive session over the running app"],
              ["method watching", "android hooking watch class_method com.nordwind.net.Gate.isAllowed --dump-args --dump-return", "arguments and return values for every call"],
              ["pinning kill", "android sslpinning disable", "hooks the common pinning and trust paths so TLS flows through your proxy"],
            ],
          },
          {
            type: "p",
            text: "SSL pinning is the recurring obstacle, and modern builds pin in several places at once: OkHttp's CertificatePinner, a custom X509TrustManager, and sometimes a native library doing its own verification. The universal approach is to find the single check that throws and neutralize it — which is exactly what a crash gives you. When the app dies with SSLPeerUnverifiedException, the topmost application frame in the stack is your hook target; you just have to translate it back from release obfuscation.",
          },
          {
            type: "p",
            text: "That translation is what R8 and ProGuard **mapping files** are for. A release build ships obfuscated names — classes collapse to short tokens and methods merge — but the build system also emits mapping.txt, pairing every original name with its obfuscated replacement. The format is strict: a class line like com.real.Name -> com.x.y:, followed by indented method lines mapping full original signatures to their shortened forms. With the mapping and a raw stack trace, symbolication is a mechanical two-line lookup per frame — and the reason you always ask clients for their mapping files before you ever read a release crash log.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Crash logs are gift-wrapped reconnaissance",
            text: "An app that crashes on your proxy CA has just told you which class performs pinning — obfuscated, yes, but paired with the client's mapping file it resolves in seconds. The error is the roadmap.",
          },
        ],
        task: {
          prompt: `Mid-engagement, you point the rider app's QA build at your proxy and it dies before the login screen. The Frida session and the CI artifact mapping follow.

$ frida -U -f com.nordwind.rider -l pin.js
Spawned com.nordwind.rider. Resuming main thread.
[USB::nordwind lab]-> %resume
Process crashed: javax.net.ssl.SSLPeerUnverifiedException: Certificate pinning failure
  Peer certificate mismatch for api.nordwind.test
  at okhttp3.CertificatePinner.check(CertificatePinner.kt:118)
  at com.nordwind.net.d.a(Unknown Source:47)
  at com.nordwind.net.d.b(Unknown Source:31)
  at com.nordwind.net.c.a(Transport.java:96)

# compiler: R8 — mapping.txt from the build artifacts
com.nordwind.net.Transport -> com.nordwind.net.c:
    void connect() -> a
com.nordwind.net.PinGate -> com.nordwind.net.d:
    boolean verify(java.lang.String, java.security.cert.X509Certificate) -> a
    void relax() -> b

Identify the fully-qualified original class and method for the topmost application frame in the crash — the first frame that belongs to the rider app itself, not the okhttp library — because that is what your hook must replace. Reply it as class dot method.`,
          format: "fully-qualified class name, a dot, then the method name.",
          example: "for a different target app you might reply com.acme.pay.Lock.check",
        },
        answer: {
          type: "input",
          accepted: ["com.nordwind.net.PinGate.verify"],
          explain:
            "The topmost application frame is com.nordwind.net.d.a — the first frame below the library call. The mapping file shows the class com.nordwind.net.d is the release name of the pin gate class, and inside that class section the method line maps the verify method with its String and certificate signature to the short name a. Joining the left-hand sides of those two lines gives the original, fully-qualified method your Frida hook must target.",
        },
        hints: [
          "Ignore the library frames entirely — the first frame whose package belongs to the target app is your starting point.",
          "The mapping file needs two joined lines: the class line's left-hand name, and the method line whose right-hand short name matches the frame.",
          "Resolve the frame's obfuscated class to its class section, then resolve the frame's method letter inside that section, and reply original class dot original method.",
        ],
        guidewalk: [
          "Scan the trace top-down and stop at the first frame in the target app's package.",
          "Take that frame's obfuscated class and find its class line in the mapping file.",
          "Inside that class section, find the method line whose right-hand side matches the frame's method letter.",
          "Reply the class line's original name, a dot, and the method line's original name.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-502-L4",
        idx: 4,
        title: "Capstone: Static Secret to Runtime Trigger",
        brief: "Chain an exported receiver, a hardcoded key and a captured broadcast into the debug grant.",
        theory: [
          {
            type: "p",
            text: "This is the moment the whole course has built toward: a finding that only exists as a chain, where static analysis supplies the door and the key, and dynamic evidence supplies the proof. The pattern is everywhere in real engagements — an exported component that accepts encrypted instructions, a cipher key compiled into the client, and a QA harness whose traffic was captured once and lives forever in a log file. Chain the three and you demonstrate impact no single artifact justifies.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "artifact A — the door, from the decoded manifest",
            code: `<receiver android:name=".CommandReceiver" android:exported="true">
    <intent-filter>
        <action android:name="com.nordwind.rider.COMMAND"/>
    </intent-filter>
</receiver>`,
          },
          {
            type: "code",
            lang: "java",
            caption: "artifact B — the key and the cipher, from jadx",
            code: `public class CommandReceiver extends BroadcastReceiver {
    private static final String KEY = "rider-static-k3y";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String blob = intent.getStringExtra("blob");
        try {
            Cipher c = Cipher.getInstance("AES/ECB/PKCS5Padding");
            c.init(Cipher.DECRYPT_MODE,
                new SecretKeySpec(KEY.getBytes(StandardCharsets.US_ASCII), "AES"));
            JSONObject o = new JSONObject(new String(c.doFinal(Base64.decode(blob, 0))));
            if ("grant_debug".equals(o.getString("cmd"))) {
                DebugGate.open(o.getString("pin"));
            }
        } catch (Exception e) { /* swallowed */ }
    }
}`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact C — the captured QA broadcast, from logcat",
            code: `01-16 09:44:18.310  5107  5107 D CommandReceiver: dispatching command blob (len 64)
01-16 09:44:18.312  5107  5107 I CommandReceiver: base64 blob follows
    TRCNIhrTc5vzmMNP0cJIT5bmuUB6/TDOzlhLk+bjfAPkmGBPiGCav5zLN/SVh9C4
01-16 09:44:18.402  5107  5107 D DebugGate: pin accepted, debug surface enabled`,
          },
          {
            type: "table",
            head: ["Chain link", "Artifact", "What it contributes"],
            rows: [
              ["the door", "manifest receiver", "any app on the device can send the action — no permission, no signature"],
              ["the key", "jadx routine", "a static AES key and the exact cipher mode the receiver expects"],
              ["the proof", "logcat capture", "a real broadcast blob the production build actually accepted"],
              ["the impact", "DebugGate.open", "a debug surface enabled by anyone who can rebuild the blob"],
            ],
          },
          {
            type: "list",
            items: [
              "exported receiver plus embedded key means any installed app can forge valid commands",
              "ECB with a static key is deterministic — replay works forever until the build changes",
              "the swallowed catch block hides malformed probes from the developer's own telemetry",
              "report the chain with all three artifacts or the client will fix only the receiver",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "QA backdoors are production findings",
            text: "Harnessed commands left in release builds are one of the most common real-world mobile findings. When you demonstrate one, use the client's own captured blob as the template — proving their own tooling arms the backdoor lands harder than any payload you invent.",
          },
          {
            type: "p",
            text: "The chain composes mechanically. Artifact A proves reachability: the receiver answers a permissionless custom action, so your malicious app sends it without any privilege. Artifact B supplies the algorithm: standard AES in ECB mode under a PKCS5-style padding, with a key you can copy straight out of the decompilation. Artifact C is the ground truth you verify against — decrypt the captured blob with the key and the routine's own configuration, and the JSON inside shows exactly what the QA harness was permitted to do. If you can rebuild that blob with your own command, the finding is complete.",
          },
        ],
        task: {
          prompt: `Complete the chain on the three artifacts in this lesson's theory. Using the key and cipher configuration from the receiver's routine and the captured broadcast blob from the logcat artifact, decrypt the QA harness's command and reply the exact value of the pin field it carries.`,
          format: "six digits, exactly as decrypted.",
          example: "if the plaintext JSON carried a different pin value you might reply 552104",
        },
        answer: {
          type: "input",
          accepted: ["884219"],
          explain:
            "The receiver decrypts the base64 blob with AES in ECB mode under PKCS5-style padding, using the sixteen-byte static key compiled into the class. Decoding the captured blob yields a JSON object whose cmd field is the debug grant — and whose pin field carries the six-digit value the DebugGate accepted. The chain means any installed app could have sent that blob: the key is public, the mode is deterministic, and the receiver is exported.",
        },
        hints: [
          "Pull the key constant from the receiver's helper and note the exact cipher transformation string it names.",
          "The blob in the log line is standard base64; CyberChef or openssl can run the same cipher with that key material.",
          "Decode the JSON in the recovered plaintext and read the value of the pin member.",
        ],
        guidewalk: [
          "Copy the key constant and the cipher transformation string from the decompiled routine.",
          "Take the base64 blob from the captured broadcast line in the logcat artifact.",
          "Run the cipher offline — base64 decode, then AES decrypt with the extracted key and mode.",
          "Read the JSON and reply the pin member's value.",
        ],
        xp: 140,
        minutes: 40,
      },
    ],
    assessment: {
      title: "MOB-502 Certification Check",
      questions: [
        {
          q: "What does apktool give you that jadx's Java view does not?",
          options: [
            "Decoded resources plus the exact smali the platform executes",
            "Live method hooks on the running process",
            "An automatically repackaged and re-signed APK",
            "Captured network traffic with decrypted bodies",
          ],
        },
        {
          q: "Which invocation spawns a target app under the Frida agent on a USB-attached device?",
          options: [
            "frida -U -l hook.js com.nordwind.rider",
            "frida -U -f com.nordwind.rider -l hook.js",
            "frida-ps -Uai",
            "frida-trace --decorate -i open",
          ],
        },
        {
          q: "Why is new File(root, unvalidatedUriPath) in an exported provider dangerous?",
          options: [
            "Parent-hop segments in the path resolve at the syscall level, escaping the provider's intended root",
            "It silently disables TLS verification for the provider",
            "It leaks the APK signing key into error logs",
            "It forces all returned files to world-readable mode",
          ],
        },
        {
          q: "In an R8 mapping.txt, a line like com.a.Original -> com.q.r: tells you…",
          options: [
            "the original name behind a runtime-obfuscated class",
            "a SHA-256 digest of the APK contents",
            "the ProGuard version used for the build",
            "the keystore alias that signed the release",
          ],
        },
        {
          q: "objection's android sslpinning disable works by…",
          options: [
            "installing a new CA certificate into the system store",
            "hooking the pinning and trust checks at runtime so they accept your proxy",
            "re-signing the APK with a debug key",
            "rooting the device and flashing a patched boot image",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "apktool baksmalis to ground truth and decodes resources; jadx gives approximate but readable Java for following logic." },
        { idx: 1, why: "-f spawns the package under the agent; without it you must attach to an already-running process by name." },
        { idx: 0, why: "The File constructor does not sanitize dot-dot segments; the kernel resolves them, so crafted URIs read outside the shared root — a textbook path traversal." },
        { idx: 0, why: "Class lines pair original names with obfuscated ones; with indented method lines beneath, they symbolicate release stack traces." },
        { idx: 1, why: "It is runtime hooking of the certificate pinner and trust manager paths — the same mechanism as a hand-written Frida unpinning script." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "MOB-503",
    code: "MOB-503",
    title: "iOS Internals & App Security",
    level: "hard",
    summary:
      "iOS from the inside: XNU, containers and mandatory code signing, the .ipa and provisioning chain, Keychain protection classes, Objective-C and Swift reversing, jailbreak detection wars, and URL-scheme abuse against real apps.",
    hours: 5,
    lessons: [
      {
        id: "MOB-503-L1",
        idx: 1,
        title: "Darwin, XNU and the iOS App Model",
        brief: "Reason about XNU, containers, code signing and the provisioning chain like a native.",
        theory: [
          {
            type: "p",
            text: "iOS presents a sealed front, and the seal is the curriculum. On this platform almost every question that matters — will this binary run, where does its data live, what can touch it — is answered by the operating system's own trust machinery rather than by an app's code. You will read that machinery here: the kernel, the container model, the code-signing enforcement that gates every executable page, and the provisioning chain that decides whether a build you sideload onto a test device is allowed to start at all.",
          },
          {
            type: "table",
            head: ["XNU constituent", "What it provides", "What offense cares about"],
            rows: [
              ["Mach", "tasks, threads, ports and message-passing IPC", "the privilege boundary beneath every process; port-based capabilities"],
              ["BSD", "POSIX processes, VFS, users, audit and sandbox policy", "sandbox ('seatbelt') profiles compiled per app from entitlements"],
              ["IOKit", "the driver framework binding hardware to userland", "driver attack surface reachable from the app sandbox"],
              ["AMFI + trust cache", "mandatory code signing and entitlement enforcement", "the wall every jailbreak has to defeat"],
            ],
          },
          {
            type: "p",
            text: "Third-party apps live in **containers**. The bundle container holds the signed app; the data container holds everything the app writes — both under generated UUID paths beneath /private/var/mobile/Containers/. The sandbox policy is compiled from the app's entitlements at install time and enforced in the kernel: an app sees its own container, a slice of shared media if the user permits, and essentially nothing else. When you hear that iOS apps cannot read each other's data, this mechanism is the sentence being paraphrased.",
          },
          {
            type: "code",
            lang: "text",
            caption: "inside an .ipa — it is a ZIP with exactly one meaningful root",
            code: `$ unzip -l HalcyonPay.ipa
Archive:  HalcyonPay.ipa
  Length      Name
---------      ----
        0  Payload/
        0  Payload/HalcyonPay.app/
   142336  Payload/HalcyonPay.app/Info.plist      <- the app contract
  8499200  Payload/HalcyonPay.app/HalcyonPay      <- the Mach-O binary
    32768  Payload/HalcyonPay.app/Assets.car      <- compiled asset catalog
     8192  Payload/HalcyonPay.app/embedded.mobileprovision
     4136  Payload/HalcyonPay.app/_CodeSignature/CodeResources
        0  Payload/HalcyonPay.app/Frameworks/     <- embedded dynamic libraries
        0  Payload/HalcyonPay.app/PlugIns/        <- app extensions`,
          },
          {
            type: "p",
            text: "Code signing on iOS is **mandatory and universal**: the kernel refuses to map executable pages that lack a valid signature, and AMFI — the AppleMobileFileIntegrity policy module — checks signatures and entitlements at every exec and page-in, backed by a trust cache of pre-approved platform hashes. An app cannot execute downloaded code, cannot inject libraries into other processes, and cannot escalate entitlements it did not sign for. Everything distinctive about iOS offense follows from this single design decision.",
          },
          {
            type: "p",
            text: "The **provisioning chain** is how Apple lets developers run the same sealed system during development. A provisioning profile — the CMS-signed embedded.mobileprovision — bundles a developer certificate, an App ID, a set of entitlements, and a list of devices (development and ad-hoc profiles) or the enterprise all-devices flag (in-house distribution). At launch, the system checks the gates in order: the code signature must verify, the profile must be present and unexpired, the binary's entitlements must fit within the profile's, and the device must be in the list — unless the profile carries the enterprise flag that waives device membership.",
          },
          {
            type: "list",
            items: [
              "gate one — the binary's signature is valid and its entitlements match the profile",
              "gate two — the profile itself is signed by a certificate the device trusts",
              "gate three — the profile has not passed its expiration date",
              "gate four — the device is listed, or the profile waives the list for in-house distribution",
              "App Store builds skip profiles entirely — Apple signs them and they run anywhere",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "What a jailbreak actually is",
            text: "Modern jailbreaks do not 'remove' signing — they subvert the boot or trust-evaluation path so AMFI accepts what it should reject. That is why jailbroken test benches can load unsigned tools and dump decrypted binaries, and why detection on stock devices is mostly theater while detection on a bench is a chess game.",
          },
        ],
        task: {
          prompt: `Three staged builds are headed to a stock, non-jailbroken lab iPhone (device date 2025-01-15). For each build, the provisioning profile and signature evidence from your analysis bench:

BUILD A — rider-qa.ipa
  "TeamIdentifier"         => ["NW26L9QKZX"]
  "ExpirationDate"         => 2025-06-30T22:19:38Z
  "ProvisionedDevices"     => ["00008110-000A1B2C3D4E5", "00008101-0A2B3C4D5E6F7"]
  "application-identifier" => "NW26L9QKZX.com.nordwind.rider.qa"
  codesign: valid on disk, satisfies its Designated Requirement
  binary entitlements: application-identifier = NW26L9QKZX.com.nordwind.rider.qa
  lab device UDID: 00008110-000A1B2C3D4E5

BUILD B — rider-adhoc-old.ipa
  "TeamIdentifier"         => ["NW26L9QKZX"]
  "ExpirationDate"         => 2024-11-02T21:00:00Z
  "ProvisionedDevices"     => ["00008110-000A1B2C3D4E5"]
  codesign: valid on disk, satisfies its Designated Requirement
  binary entitlements match the profile

BUILD C — rider-enterprise.ipa
  "TeamIdentifier"         => ["NW26L9QKZX"]
  "ExpirationDate"         => 2025-12-31T10:00:00Z
  "ProvisionsAllDevices"   => true
  codesign: valid on disk, satisfies its Designated Requirement
  the lab device already trusts this organization's enterprise certificate in Settings

Run the launch gates for each build in order. Reply three verdicts — launch or refuse, lowercase, one per build in the order A, B, C — joined by hyphens.`,
          format: "three lowercase verdict words joined by hyphens, in build order.",
          example: "for a different trio of builds you might reply refuse-launch-refuse",
        },
        answer: {
          type: "input",
          accepted: ["launch-refuse-launch"],
          explain:
            "Build A clears every gate: signature valid, entitlements match the profile, the device is in the list, and the profile is unexpired. Build B fails the expiry gate — its profile lapsed in November 2024, and the platform refuses to launch a development or ad-hoc build whose profile has expired no matter how valid the signature is. Build C carries the enterprise all-devices flag, which waives the device list, and the device already trusts the organization's certificate, so it runs.",
        },
        hints: [
          "Run the four launch gates per build in the taught order: signature, entitlement fit, expiry, then device membership.",
          "One build's profile date has already passed at the stated device date — that gate alone dooms it regardless of signature validity.",
          "The third build carries the in-house flag that removes the device-list requirement entirely, and the device already trusts that certificate.",
        ],
        guidewalk: [
          "For each build, check the profile's expiration date against the device date first.",
          "Then verify the device-membership gate, remembering which profile flag waives it.",
          "Confirm signature and entitlement evidence — none of the three fails those gates.",
          "Reply one verdict per build in order, joined by hyphens.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "MOB-503-L2",
        idx: 2,
        title: "Keychain, Data Protection and Secret Storage",
        brief: "Audit Keychain items and file protection classes for secrets that survive the wrong hands.",
        theory: [
          {
            type: "p",
            text: "Every iOS app ends up storing something that must not be public: session tokens, payment identifiers, device attestations. The Keychain is the platform's answer — a credential store backed by SQLite and encrypted with keys held in the Secure Enclave's reach — but it is only as strong as the attributes the developer chose. Mobile review work on iOS is largely the discipline of reading those attributes and asking the only question that matters: under which physical possession of the phone does this secret become readable?",
          },
          {
            type: "p",
            text: "The Keychain API is item-based: SecItemAdd, SecItemCopyMatching, SecItemUpdate, SecItemDelete, all driven by attribute dictionaries. The kSecClass key selects the item type — generic password, internet password, certificate, key — and apps are partitioned from each other by **access groups**, conventionally the team identifier plus a shared group name, which is how an app and its extensions legitimately share credentials. On a jailbroken bench, tooling can dump the whole store; on a stock device, the attributes are the whole game.",
          },
          {
            type: "table",
            head: ["Accessibility attribute", "Readable when", "Restores to a new device?"],
            rows: [
              ["kSecAttrAccessibleAlways", "at any time, locked or not", "yes"],
              ["kSecAttrAccessibleAfterFirstUnlock", "after the first unlock since boot", "yes"],
              ["kSecAttrAccessibleWhenUnlocked", "only while the device is unlocked", "yes"],
              ["kSecAttrAccessibleWhenUnlockedThisDeviceOnly", "only while unlocked", "no — never migrates"],
              ["kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly", "after first unlock since boot", "no — never migrates"],
              ["kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly", "only with a passcode set, while unlocked", "no, and it vanishes if the passcode is removed"],
            ],
          },
          {
            type: "code",
            lang: "swift",
            caption: "how items get their attributes — the pattern under review",
            code: `let add: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccount as String: "rider.payment_token",
    kSecValueData as String: tokenData,
    kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlock
]
SecItemAdd(add as CFDictionary, nil)`,
          },
          {
            type: "p",
            text: "Two attribute families encode the two questions you must always ask separately. The **when** family decides lock-state readability: an always-readable item is readable by any code running with the app's identity while the screen is locked — which includes background fetches and message-service extensions. The **migration** family is the suffix: without the suffix, the item rides device migrations and backups to whatever phone restores them; with the suffix, the item is cryptographically pinned to this physical device. There is also the synchronization flag, which additionally pushes the item through iCloud Keychain — almost never what a payment credential wants.",
          },
          {
            type: "list",
            items: [
              "NSFileProtectionComplete — file readable only while unlocked, the right default for anything sensitive",
              "NSFileProtectionCompleteUntilFirstUserAuthentication — readable after first unlock until reboot, the de facto default",
              "NSFileProtectionNone — plaintext on disk at all times; a finding wherever credentials or personal data live",
              "check the protection class of SQLite databases too — the keychain is not the only place secrets land",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Always plus sync equals cloud",
            text: "A payment token stored with the always-readable attribute and the synchronization flag enabled will sync through iCloud Keychain and be readable while the phone is locked. Two attributes, one catastrophic combination — read them together, never separately.",
          },
        ],
        task: {
          prompt: `Keychain audit for the HalcyonPay wallet. Your analyst tool dumped the app's items:

class    account                accessible                        migrates
genpw    wallet.session         AfterFirstUnlock                  yes
genpw    wallet.analytics_id    Always                            yes
genpw    wallet.map_cache       WhenUnlocked                      yes
genpw    wallet.pay_token       Always                            yes      <- under review
genpw    wallet.device_attest   AfterFirstUnlockThisDeviceOnly    no

The creation code under review:

let add: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrAccount as String: "wallet.pay_token",
    kSecValueData as String: tokenData,
    kSecAttrAccessible as String: kSecAttrAccessibleAlways
]
SecItemAdd(add as CFDictionary, nil)

The client requires two properties for the pay token: it must be unreadable while the device is locked, and it must never migrate to a different phone via backup or device-to-device migration. Reply the exact accessibility attribute constant that satisfies both requirements.`,
          format: "the exact API constant name, exactly as written in code.",
          example: "for a weaker single requirement you might reply kSecAttrAccessibleAfterFirstUnlock",
        },
        answer: {
          type: "input",
          accepted: ["kSecAttrAccessibleWhenUnlockedThisDeviceOnly"],
          explain:
            "The locked-device requirement eliminates every value that permits reads before unlock — the always-readable and after-first-unlock families. The no-migration requirement demands the device-pinning suffix, which cryptographically ties the item to this hardware and excludes it from backups and migrations. Only the unlocked-reading value carrying the device-pinning suffix satisfies both constraints at once, which is precisely why it is the recommended default for payment-grade credentials.",
        },
        hints: [
          "Treat the requirements as two independent filters: when the item may be read, and whether it may ever leave this physical device.",
          "The first filter excludes every attribute whose readable-when column includes locked states; the second demands the suffix that pins items to hardware.",
          "Combine the unlocked-only reading rule with the migration-blocking suffix into a single constant name.",
        ],
        guidewalk: [
          "From the taught attribute table, eliminate every value that allows reads while the device is locked.",
          "Eliminate every remaining value that would restore onto a different device.",
          "Exactly one constant survives both filters — the unlocked reading rule plus the device-pinning suffix.",
          "Reply that constant name exactly as the API spells it.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-503-L3",
        idx: 3,
        title: "Reversing iOS Binaries: Objective-C, Swift and Jailbreak Wars",
        brief: "Demangle Swift symbols, read ObjC metadata, and defeat jailbreak detection on a test bench.",
        theory: [
          {
            type: "p",
            text: "iOS binaries are a tale of two languages. Objective-C code drags its entire class metadata along at runtime — selectors, method signatures, instance variables — which makes a dumped binary read like a header file and makes tools like class-dump and Frida's ObjC bridge devastatingly effective. Swift compiles to leaner symbols, but its mangled names are self-describing: with the mangling rules in hand, any crash log or hook trace tells you exactly which module, class and method you are looking at.",
          },
          {
            type: "p",
            text: "A Swift mangled name is a length-prefixed breadcrumb trail. After the marker prefix, you read a decimal character count followed by that many characters of the module name, then a count plus the class name, with a capital marker confirming a class context, then a count plus the method name, and finally the mangled type signature. The pattern: $s9fleetmaps9RouterKitC5routeyyF demangles to fleetmaps.RouterKit.route — a module of nine characters, a class of nine characters, a method of five, and the trailing yyF is the signature for a function taking nothing and returning nothing. The swift demangle tool on a Mac, or the rules alone, resolves every frame you will meet.",
          },
          {
            type: "p",
            text: "On the instrumentation side, Frida's iOS story mirrors Android's: frida-server on the device — SSH it over once your jailbreak of choice is in — spawn or attach, then walk live objects through the ObjC bridge, hook methods by replacing implementations, and intercept native calls the same way. The extra iOS wrinkle is **FairPlay encryption**: App Store binaries ship with an encrypted text segment, and the classic first move on a jailbroken bench is dumping the decrypted pages from process memory so static tools can read them — the cryptid flag in the Mach-O load commands tells you whether you need to.",
          },
          {
            type: "code",
            lang: "text",
            caption: "a watchdog report with mangled frames — read it before touching a disassembler",
            code: `HalcyonPay 4.2.1 (build 881) — watchdog report
Exception Type: EXC_BAD_ACCESS (SIGSEGV)
Terminating frame:
  0  $s8nordwind12SessionStoreC5clearyyF
Earlier frames:
  1  $s8nordwind9ToastUtilC4showyyF
  2  $s8nordwind12PinValidatorC6verifyyyF`,
          },
          {
            type: "table",
            head: ["Jailbreak detection probe", "What it checks", "Standard bypass"],
            rows: [
              ["file existence", "/Applications/Cydia.app, /bin/bash, /private/var/lib/apt", "hook the file-stat calls to return not-found"],
              ["URL scheme", "canOpenURL for the legacy store scheme", "hook the canOpenURL result"],
              ["sandbox probe", "reading paths outside the container that only exist on jailbroken builds", "hook the open to fail cleanly"],
              ["fork test", "fork succeeds only where the sandbox was weakened", "force the return to the failure value"],
              ["sysctl tracer flag", "the tracer flag is set when a debugger or Frida is attached", "scrub the returned struct"],
            ],
          },
          {
            type: "p",
            text: "Banking apps ship these probes in layers, and the arms race is well mapped: probes in Objective-C are swizzlable in seconds, probes in Swift need symbol resolution, and the serious ones sit in a native library calling sysctl and csops directly to detect debugging and library injection. Anti-debugging via the deny-attach ptrace request and the sysctl tracer flag are the two you will counter most — both are one-line Frida hooks once you find the call site, which is where the demangling skills above pay for themselves.",
          },
          {
            type: "list",
            items: [
              "dump class metadata first — ObjC gives you the whole API surface for free",
              "demangle every Swift frame before opening a disassembler; the name is the map",
              "check the cryptid flag before static work on App Store builds — decrypt from memory if it is set",
              "expect detection in native code, not just the app layer; instrument the syscalls, not the wrappers",
            ],
          },
        ],
        task: {
          prompt: `A second watchdog report lands from the same HalcyonPay build, this time crashing inside the flow you need to instrument:

HalcyonPay 4.2.1 (build 881) — watchdog report
Exception Type: EXC_BAD_ACCESS (SIGSEGV)
Terminating frame:
  0  $s8nordwind12PinValidatorC6verifyyyF
Earlier frames:
  1  $s8nordwind9ToastUtilC4showyyF
  2  $s8nordwind12SessionStoreC5clearyyF

Your Frida hook needs the human-readable identity of the terminating frame. Decode it with the mangling rules from this lesson and reply the module, class and method of frame zero as a single dotted identifier: module dot class dot method.`,
          format: "module name, dot, class name, dot, method name — no parentheses.",
          example: "for a different module you might reply fleetops.MapPanel.render",
        },
        answer: {
          type: "input",
          accepted: ["nordwind.PinValidator.verify"],
          explain:
            "Reading the length prefixes left to right: the marker prefix is followed by an eight-character module token, then a twelve-character class token confirmed as a class by the capital marker, then a six-character method token, and the trailing signature marks a function taking nothing and returning nothing. Joining the three decoded identifiers with dots gives the fully-resolved method your hook must target — the frame the crash terminated in.",
        },
        hints: [
          "Mangled names are self-describing: every identifier token is preceded by its own decimal character count.",
          "Decode the module token first, then the class token — the capital marker after it confirms class context — then the method token before the signature tail.",
          "Take the three decoded identifiers of the terminating frame in order and join them with dots, ignoring the signature.",
        ],
        guidewalk: [
          "Isolate frame zero's mangled symbol from the watchdog report.",
          "Strip the marker prefix and read the length-prefixed identifiers one by one: module, then class, then method.",
          "Confirm the class marker and the function-signature tail so you know you decoded cleanly.",
          "Reply the three identifiers joined with single dots.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-503-L4",
        idx: 4,
        title: "Capstone: URL Schemes, WebViews and the Wallet's Deep Link",
        brief: "Chain a registered URL scheme, an unvalidated WebView handler and a JS bridge into one payload.",
        theory: [
          {
            type: "p",
            text: "iOS inter-app attack surface is thinner than Android's — no exported receivers, no content providers — but what remains punches above its weight: custom URL schemes, app groups, and the WebViews that deep links feed. A registered scheme is an unauthenticated entry point any other app (and any web page) can invoke; combine it with a handler that trusts its parameters and a WebView that exposes a script bridge, and you have the classic three-link chain that ends with a phishing page running inside the wallet's own UI.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "artifact A — the wallet's registered scheme, from Info.plist",
            code: `<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLName</key>
    <string>com.halcyonpay.wallet</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>halcyonpay</string>
    </array>
  </dict>
</array>`,
          },
          {
            type: "code",
            lang: "swift",
            caption: "artifact B — the scene's open-URL handler",
            code: `func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    guard let url = URLContexts.first?.url, url.host == "pay" else { return }
    guard let raw = URLComponents(url: url, resolvingAgainstBaseURL: false)?
            .queryItems?.first(where: { $0.name == "next" })?.value else { return }
    guard let data = Data(base64Encoded: raw),
          let target = String(data: data, encoding: .utf8),
          let dest = URL(string: target) else { return }
    webView.load(URLRequest(url: dest))
}`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact C — what any loaded page can call",
            code: `// WKUserContentController script message handler, registered in the wallet scene:
//   window.halcyonpay.postMessage({ op: "readToken" })
// didReceive replies with the active wallet session token.
// No origin validation: every page the WebView loads may invoke it.`,
          },
          {
            type: "table",
            head: ["Chain link", "Artifact", "Why it fails"],
            rows: [
              ["entry", "the registered scheme", "schemes are unauthenticated; iOS silently picks a handler with no user chooser"],
              ["navigation", "the open-URL handler", "the next parameter is decoded and loaded with zero validation of the destination"],
              ["impact", "the script bridge", "any loaded page — attacker-chosen — may call the token-reading bridge"],
            ],
          },
          {
            type: "list",
            items: [
              "custom schemes carry no caller identity — the wallet cannot tell a link from its own UI from anyone else's",
              "when two apps register one scheme, iOS opens one of them, typically the most recently installed, with no chooser",
              "universal links with associated domains bind a scheme-like surface to a verified https origin — the standard fix here",
              "the base64 decode is not a control; encoding is not validation, and the report should say so in exactly those words",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Encoding is not validation",
            text: "Developers reach for base64 in handlers constantly and call it a day. Decoding an attacker-controlled value and loading it is the same as loading the attacker's value directly — the encoding step adds zero trust, and the chain you are about to demonstrate proves it end to end.",
          },
        ],
        task: {
          prompt: `Complete the chain across the three artifacts in this lesson's theory. A phishing operator wants the wallet's own in-app WebView — the one with the token-reading script bridge — to load the page at https://phish.test/login. Craft the value of the next query parameter for a wallet deep-link URL that accomplishes exactly that, and reply only that parameter value, exactly as the handler's decoder expects to receive it.`,
          format: "standard base64 with padding, nothing else.",
          example: "for a target of https://demo.test/x you would reply aHR0cHM6Ly9kZW1vLnRlc3QveA==",
        },
        answer: {
          type: "input",
          accepted: ["aHR0cHM6Ly9waGlzaC50ZXN0L2xvZ2lu"],
          explain:
            "The handler base64-decodes the next parameter, treats the result as a URL string, and loads it into the WebView without any validation of scheme or host. Encoding the target URL with standard base64 — exactly what the handler's own decoder inverts — therefore produces the parameter that steers the WebView to the attacker's page, where the unauthenticated script bridge answers token requests. The scheme registration makes the whole trip reachable from any web page or installed app.",
        },
        hints: [
          "The handler performs no validation on the parameter — whatever its decoder yields becomes the WebView destination.",
          "The value is simply the standard encoding of the full target URL, scheme and host included, using the default alphabet and padding.",
          "Encode the given URL exactly as the handler's own decoder expects and reply just the encoded string.",
        ],
        guidewalk: [
          "Read the handler to confirm what transformation the next parameter undergoes before loading.",
          "Take the full target URL exactly as given, including scheme and path.",
          "Apply the inverse of the handler's decode step to the URL.",
          "Reply the resulting parameter value with its padding characters intact.",
        ],
        xp: 140,
        minutes: 40,
      },
    ],
    assessment: {
      title: "MOB-503 Certification Check",
      questions: [
        {
          q: "Inside an .ipa archive, where does the app's executable bundle live?",
          options: [
            "Under Payload/AppName.app",
            "In an Apps/ directory at the archive root",
            "Alongside a Linux-style /data partition",
            "In Frameworks/ with its dependencies",
          ],
        },
        {
          q: "What does AMFI enforce when a process attempts to launch?",
          options: [
            "A valid code signature with permitted entitlements before execution proceeds",
            "App Store receipt validation for paid apps only",
            "Sandbox network egress rules per app",
            "Keychain encryption at rest",
          ],
        },
        {
          q: "A keychain item stored with kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly can be read…",
          options: [
            "only before the first unlock, on any device",
            "after the first unlock since boot, and never on a different device",
            "at any time, including on restored devices",
            "only from inside app extensions",
          ],
        },
        {
          q: "A crash frame reads $s7fleetop9PinKeeperC5checkyyF. The '9' immediately before PinKeeper encodes…",
          options: [
            "the character length of the class name",
            "the module's build number",
            "the method's argument count",
            "the Swift ABI version",
          ],
        },
        {
          q: "Two iOS apps both register the same custom URL scheme. What happens when something tries to open it?",
          options: [
            "iOS presents a user chooser dialog every time",
            "The system opens one registered handler — typically the most recently installed — with no chooser",
            "Both apps open in a split view",
            "The scheme is disabled until one app is removed",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "An .ipa is a ZIP whose only meaningful root is Payload/, containing the .app bundle with the binary, Info.plist, signature and profile." },
        { idx: 0, why: "AMFI — with the kernel's trust cache — refuses unsigned or improperly entitled code; it is the machinery behind mandatory code signing." },
        { idx: 1, why: "AfterFirstUnlock waits for the first unlock since boot; the device-only suffix pins the item to the hardware so it never migrates with backups." },
        { idx: 0, why: "Swift mangling length-prefixes every identifier — the decimal number before a token is its character count, which is what makes names self-describing." },
        { idx: 1, why: "iOS resolves duplicate custom schemes silently, usually to the last-installed handler — there is no chooser, which is why schemes are unauthenticated surface." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "MOB-504",
    code: "MOB-504",
    title: "Mobile Backend & API Attacks",
    level: "hard",
    summary:
      "The mobile backend as the real target: capturing app traffic through mitmproxy and Burp, breaking OAuth flows and JWT device binding, quantifying IDOR at API scale, and abusing push and GraphQL surfaces.",
    hours: 5,
    lessons: [
      {
        id: "MOB-504-L1",
        idx: 1,
        title: "Capturing Mobile Traffic: Proxies, CAs and Trust",
        brief: "Stand up interception with mitmproxy or Burp and reason about which apps will trust your CA.",
        theory: [
          {
            type: "p",
            text: "The app on the phone is rarely the crown jewel — it is the ticket to the backend. Interception is how you take the ticket: route the device's traffic through your proxy, install your CA so TLS opens up, and read the API the way the app reads it. The craft is in knowing exactly which builds will trust you, because the platform vendors have spent a decade making that question interesting.",
          },
          {
            type: "code",
            lang: "text",
            caption: "standing up the capture point",
            code: `$ mitmproxy --listen-port 8080
# or Burp Suite: Proxy > Options > add a listener on 0.0.0.0:8080
# on the device: wifi > proxy > manual > <lab-host>:8080
# install the CA:
#   Android: Settings > Security > Install CA cert (lands in the user store)
#   iOS: surf to mitm.it, install the profile, then trust it in Settings`,
          },
          {
            type: "p",
            text: "Android 7.0 changed the game: apps **targeting API 24 or higher no longer trust user-installed CAs by default**. The platform split the certificate stores — system CAs ride the OS image, user CAs live in a separate store — and the app's own target level decides which stores its TLS stack consults. An app can opt back in by declaring a network security configuration with user anchors; a rooted lab device can instead push your CA into the system store, where every build trusts it regardless of target.",
          },
          {
            type: "table",
            head: ["Build posture", "User-store CA trusted?", "Operator response"],
            rows: [
              ["targets below the trust split", "yes — legacy behavior consults both stores", "plain proxy works out of the box"],
              ["targets at or above the split, no config", "no — system store only", "root and install into the system store, or repackage"],
              ["modern target, config with user anchors", "yes — explicit opt-in", "plain proxy works; note the misconfiguration as a finding"],
              ["any posture with certificate pinning", "no — pins bypass the store question", "unpin via the MOB-502 and MOB-503 techniques"],
            ],
          },
          {
            type: "p",
            text: "iOS makes the same task simpler and harsher at once: manually installed root profiles are trusted for essentially all app traffic, with no target-level split — but the moment an app pins, the store question is moot and you are back to hooking. Expect the rest of the friction to come from apps that detect the proxy directly (a proxy selector that refuses configured proxies), from QUIC traffic that bypasses classic HTTP proxies entirely (block UDP 443 on the bench network to force fallback), and from hardened targets that react to certificate transparency observers.",
          },
          {
            type: "list",
            items: [
              "capture on the bench network, never the client's production Wi-Fi — coordinate the ranges in the rules of engagement",
              "prefer a rooted Android lab profile with your CA in the system store for opaque builds",
              "when an app detects the proxy, hook the selector rather than fighting the network",
              "pair every capture with a device build fingerprint note — the same app name, different target level, different trust",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The CA is a skeleton key",
            text: "Your interception certificate, once installed on a phone, decrypts that phone. It belongs on lab devices only, generated per engagement, and revoked when the engagement closes. A proxy CA that leaks onto an employee's personal device is an incident you caused.",
          },
        ],
        task: {
          prompt: `Four apps on your Android 14 lab unit, with your lab proxy's CA installed in the device's user credential store. Your job: decide, per app, whether plain TLS interception will work — whether the app's connections will trust your user-store CA.

| App            | targetSdk | network security configuration          |
|----------------|-----------|------------------------------------------|
| Nordwind Rider | 23        | none declared                            |
| HalcyonPay     | 34        | none declared                            |
| Fleet Ops      | 33        | base-config trust anchors: system + user |
| Arcade demo    | 30        | base-config trust anchors: system only   |

None of the four pins certificates. Apply the platform's certificate-store trust rules. Reply four verdicts in table order — trusted if your proxy CA is accepted, blocked if it is rejected — lowercase, joined by hyphens.`,
          format: "four lowercase verdict words joined by hyphens, in table order.",
          example: "for a different app set you might reply blocked-trusted-blocked-trusted",
        },
        answer: {
          type: "input",
          accepted: ["trusted-blocked-trusted-blocked"],
          explain:
            "The deciding factor is each app's target level and its declared configuration. The rider app targets a level below the platform's trust split, so it still consults the user store and trusts your CA. The wallet targets a modern level with no configuration, which means system store only — your user CA is rejected. The fleet app targets a modern level but its configuration explicitly anchors the user store, so it trusts you. The arcade demo anchors the system store only, so it rejects you.",
        },
        hints: [
          "The device's Android version is not the gate — each app's own target level decides whether the user store counts.",
          "Only one row in the table predates the platform's trust split; the rest ride entirely on what their declared configuration permits.",
          "Two rows end up accepting your certificate: the legacy-target row and the row whose configuration explicitly anchors the user store.",
        ],
        guidewalk: [
          "For each row, first check the target level against the platform's trust-split threshold.",
          "For rows at or above the threshold, read the declared configuration for which anchors it permits.",
          "Mark each row accepted or rejected against a user-store certificate.",
          "Reply the four verdicts in table order, joined by hyphens.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "MOB-504-L2",
        idx: 2,
        title: "Mobile OAuth: PKCE, Tokens and Device Binding",
        brief: "Break mobile OAuth flows and audit JWT storage, lifetimes and binding claims.",
        theory: [
          {
            type: "p",
            text: "Mobile authentication is web OAuth wearing native clothes, and the fit is where everything breaks. RFC 8252 states the correct shape for native apps: they are **public clients** — no client secrets, because anything compiled into an app is public — so the authorization code grant with PKCE is the only acceptable flow, launched in a system browser component rather than an embedded webview, with the redirect handled through a claimed scheme or claimed https link.",
          },
          {
            type: "table",
            head: ["Flow", "Mobile fit", "Why"],
            rows: [
              ["authorization code + PKCE", "the standard", "secretless proof against code interception, system-browser UX"],
              ["implicit", "deprecated and broken", "tokens in the front channel, no refresh story, replay-prone"],
              ["resource owner password credentials", "never for apps", "the app holds raw credentials and becomes a phishing surface"],
              ["client credentials", "server-side only", "an embedded 'secret' is not a secret in a public client"],
            ],
          },
          {
            type: "p",
            text: "The redirect step is the classic kill zone. A custom-scheme redirect can be registered by a malicious app that then captures authorization codes — PKCE bounds the damage, but only if the code verifier is actually unguessable and the backend enforces it. The state parameter is your CSRF guard; its absence in a mobile flow is a reportable finding. Token storage is the second kill zone: access and refresh tokens belong in hardware-backed storage — Keystore-encrypted preferences on Android, Keychain items with device-only attributes on iOS — because a token in plaintext preferences is a token in every backup and every forensic dump.",
          },
          {
            type: "p",
            text: "JWTs carry the claims that decide what a stolen token is worth. The payload is base64url-encoded, not encrypted — anyone holding the token reads it: issuer, subject, scope, issue time, expiry, device identifier. The operator habit is to decode before trusting, on every capture. And the signing configuration is a finding in itself: a symmetric algorithm whose key is embedded in the client lets anyone who extracts it mint arbitrary tokens, and a device-binding claim that the backend never actually validates is decoration, not a control.",
          },
          {
            type: "code",
            lang: "text",
            caption: "decoding a captured bearer token with the platform's own toolbox",
            code: `$ TOKEN='eyJhbGciOiJIUzI1NiJ9.eyJzY29wZSI6InJpZGVzOnJlYWQifQ.SIG'
$ echo "$TOKEN" | cut -d'.' -f2 | tr '_-' '/+' | base64 -d 2>/dev/null
{"scope":"rides:read"}
# the middle segment is claims, not ciphertext — read everything you capture`,
          },
          {
            type: "list",
            items: [
              "decode every captured token's header and payload before deciding what it is worth",
              "compare the access token's lifetime against the backend's stated policy — generous windows are findings",
              "check refresh rotation: a refresh token that never rotates is a permanent skeleton key",
              "verify the device claim is actually enforced server-side, not just asserted in the payload",
              "attempt forgery and confusion attacks only with explicit client authorization in the scope of work",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The embedded HS256 secret",
            text: "A JWT signed with a symmetric key that lives in the app binary is a forgery license: extract the key with MOB-502 techniques, sign a token with any scope you like, and the backend will honor it. This is among the most common critical findings in mobile backend reviews.",
          },
        ],
        task: {
          prompt: `Captured from the rider app's QA session on the lab proxy:

POST /api/v2/session/refresh HTTP/1.1
Host: api.nordwind.test
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6Im53LTIwMjUtcTEifQ.eyJpc3MiOiJodHRwczovL2lkLm5vcmR3aW5kLnRlc3QiLCJzdWIiOiJkcnYtODgyMyIsInNjb3BlIjoicmlkZXM6cmVhZCByaWRlczp3cml0ZSIsImlhdCI6MTczNTc3OTMwMCwiZXhwIjoxNzM1NzgwMjAwLCJqdGkiOiJhMTdmIn0.kQ9vXz7mP2wR5eT8uY3sL1nB6cD4fG0hJ5kM7qZ2xA
Content-Type: application/json

The engagement notes record that the refresh token is opaque and expires after seven days.

Decode the captured access token and reply its validity window — how many seconds elapse between when it was issued and when it expires.`,
          format: "a plain integer number of seconds.",
          example: "for a different captured token you might reply 600",
        },
        answer: {
          type: "input",
          accepted: ["900", "900.0", ".900"],
          explain:
            "The middle segment is base64url-encoded claims, readable without any key: the issued-at claim and the expiry claim are both present, and the window is their difference — fifteen minutes for this build. The seven-day refresh lifetime is a different token's property and a deliberate distractor; conflating access and refresh lifetimes is exactly the arithmetic mistake the debrief should call out.",
        },
        hints: [
          "Split the bearer value on its dot separators; the middle segment carries the claims.",
          "Base64url-decode that segment — restore the padding the encoding omits — and read the two timestamp claims.",
          "The answer is the difference between the expiry and issued-at claims; the refresh token note describes a different credential entirely.",
        ],
        guidewalk: [
          "Extract the bearer token from the captured header.",
          "Split it into its three segments and decode the middle one as base64url.",
          "Read the issued-at and expiry claims and subtract one from the other.",
          "Reply the difference in seconds as a plain integer.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-504-L3",
        idx: 3,
        title: "IDOR, Push and GraphQL on Mobile Backends",
        brief: "Quantify IDOR blast radius, abuse push tokens, and probe GraphQL surfaces behind apps.",
        theory: [
          {
            type: "p",
            text: "Mobile backends trust the client too much in the places the UI never shows. The dominant class is broken object-level authorization — the API fetches whatever record the identifier names, and the identifier arrives from the client. Mobile apps make this worse, not better: their object identifiers are often small, sequential, and generated per quarter or per month, which turns a single leaked token into a census of other tenants' records.",
          },
          {
            type: "p",
            text: "The methodology is boundary inference. Own two test tenants, take the identifiers one API response hands you, and probe with the other tenant's credentials. Once a mismatch returns another tenant's data, bracket the exposure: probe below the block and above it until the status codes flip, and count the records inside the accessible window — an inclusive count, because every identifier in the block is a record a stranger can read. A quantified window is what turns a bug report into a prioritized ticket.",
          },
          {
            type: "table",
            head: ["Backend surface", "Signature failure", "Operator's probe"],
            rows: [
              ["REST object endpoints", "record fetched without an ownership check", "swap identifiers between two test tenants, bracket the window"],
              ["REST mass assignment", "client-supplied fields bound into privileged columns", "append role and status fields to a profile update"],
              ["GraphQL queries", "field-level authorization missing off the happy path", "introspect, then request sibling fields the UI never renders"],
              ["GraphQL batching", "no complexity or depth limits", "stack hundreds of selections into one request"],
              ["push delivery", "push payloads treated as trusted instructions by handlers", "deliver a crafted push and watch client-side logic execute"],
            ],
          },
          {
            type: "p",
            text: "Push infrastructure deserves its own line on the threat model. A device token plus sender credentials lets you deliver messages through the legitimate push service — the transport looks immaculate to any network monitor — and the damage happens in the app's handler: too many apps treat push payloads as trusted instructions, auto-navigating to screens or auto-accepting actions described in the message. On the GraphQL side, leave introspection on in production and you have handed over your schema; the next question is which fields skip authorization checks because the UI never called them with hostile input.",
          },
          {
            type: "list",
            items: [
              "always run IDOR probes from two controlled tenants, never production accounts",
              "count the window inclusively and name the identifier range in the report",
              "check mutation and batch endpoints, not just reads — the same missing check usually spans verbs",
              "for push abuse, demonstrate with the client's own QA project before asking for scope on production",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Counts move tickets",
            text: "A vague broken-access report gets filed as medium severity. The same finding with a counted window of other-tenant records and the probe evidence gets a war-room. The number is not decoration — it is the blast radius, and you derived it with four probes.",
          },
        ],
        task: {
          prompt: `Probing the rider staging backend's ride-history endpoint with a QA driver token (GET /api/v2/rides/{ride_id}), you confirm the body returns other tenants' ride records. Ride identifiers are sequential strings of the form RD-1200 and upward. The lab records the exposure as a contiguous block of ride identifiers, and your probe log brackets it:

| Probe    | HTTP status |
|----------|-------------|
| RD-1199  | 403         |
| RD-1200  | 200         |
| RD-1250  | 200         |
| RD-1304  | 200         |
| RD-1305  | 403         |
| RD-1400  | 403         |

Infer the exact boundaries of the accessible window from the probes and reply the number of ride records inside it.`,
          format: "a single integer count of records.",
          example: "if the window spanned forty records you would reply 40",
        },
        answer: {
          type: "input",
          accepted: ["105"],
          explain:
            "The lower boundary is pinned by the adjacent pair of the failure at 1199 and the success at 1200, and the upper boundary by the success at 1304 against the failure at 1305. Identifiers are sequential integers, so the accessible block runs from the lower success through the upper success inclusive. Counting inclusively gives the record count of the exposure window — the number that belongs in the report's impact line.",
        },
        hints: [
          "Bracket the block with the two adjacent probe pairs: the last failure before the block and the first failure after it.",
          "Both edges are pinned exactly — the probes flanking each boundary are exactly one identifier apart.",
          "The count is inclusive: subtract the lower successful identifier from the upper successful identifier and add one.",
        ],
        guidewalk: [
          "Identify the two adjacent probe pairs that flank the accessible block on each side.",
          "Take the lowest and highest successful identifiers inside the block.",
          "Count the identifiers from lowest to highest success, inclusive.",
          "Reply that count as a single integer.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "MOB-504-L4",
        idx: 4,
        title: "Capstone: From Captured Token to Quantified Exposure",
        brief: "Chain a captured service token, its scope claims and two probe logs into one exposure number.",
        theory: [
          {
            type: "p",
            text: "Client closing briefings want one number: how many customer records does this chain expose? Deriving it is a three-artifact exercise — the token you captured, the claims inside it, and the probe logs you ran under it — and each link gates the next. The token's scope list decides which endpoints are even in play; the probe logs then bound each endpoint's exposure window; the sum is the board-ready figure. Skip a link and the number is fiction.",
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact A — the captured QA traffic, from the mitmproxy flow",
            code: `GET /api/v2/fleet/config HTTP/1.1
Host: api.halcyonpay.test

--- mitmproxy note ---
The wallet's QA build refreshes a service credential at session start
and sends it on every fleet call. The captured value:

Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImhwYXktc3ZjLTAxIn0.eyJpc3MiOiJodHRwczovL2lkLmhhbGN5b25wYXkudGVzdCIsInN1YiI6InN2Yy1mbGVldC1zeW5jIiwic2NvcGUiOiJpbnZvaWNlczpyZWFkIHJlY2VpcHRzOnJlYWQiLCJpYXQiOjE3MzcwMTgwMDAsImV4cCI6MTczNzEwNDQwMCwiZGlkIjoiSENZLVNWQy0wMSJ9.s9Kw2xQ7vR4tY6uI8oP1aS3dF5gH7jL9zM4nB2vC`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact B — invoice endpoint probes under the captured token",
            code: `probes: GET /api/v2/invoices/{id} — invoice ids are sequential from INV-5000 each quarter

  INV-4999   403
  INV-5000   200   response body: tenant mismatch confirmed (fleet-sync service
                    reading a customer-tenant invoice)
  INV-5249   200   tenant mismatch confirmed
  INV-5250   403
  INV-6000   403`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact C — receipt endpoint probes under the same token",
            code: `probes: GET /api/v2/receipts/{id} — receipt ids are sequential from RCPT-3000 each month

  RCPT-2999   403
  RCPT-3000   200   response body: tenant mismatch confirmed
  RCPT-3126   200   tenant mismatch confirmed
  RCPT-3127   403
  RCPT-4000   403`,
          },
          {
            type: "table",
            head: ["Chain link", "Artifact", "Question it answers"],
            rows: [
              ["decode the credential", "captured bearer value", "which read scopes does the service token actually carry?"],
              ["scope gate", "the claims", "which of the two probed endpoints are reachable under it?"],
              ["window inference", "both probe logs", "how many records does each reachable endpoint expose?"],
              ["impact roll-up", "both windows", "what single number goes on the briefing slide?"],
            ],
          },
          {
            type: "list",
            items: [
              "the scope claim is the gate — an endpoint without a matching scope is not part of the exposure",
              "each window is bounded by its adjacent success and failure probe pairs, counted inclusively",
              "the briefing number is the sum across every endpoint the scope gate admits",
              "attach the tenant-mismatch evidence lines so the number survives client pushback",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Probe politely, close cleanly",
            text: "Boundary probing against shared staging still touches other tenants' data, even in QA. Agree the probe budget and rate with the client up front, record every request you send, and hand the log over with the report — the exposure count must be reproducible from your own evidence.",
          },
        ],
        task: {
          prompt: `Close the chain across the three artifacts in this lesson's theory. Decode the captured service credential's claims to learn which read scopes it carries, determine which of the two probed endpoints those scopes admit, infer each reachable endpoint's exposure window from its probe log, and reply the total number of other-tenant records the chain exposes across both endpoints.`,
          format: "a single integer total.",
          example: "if the two windows held 300 records combined you would reply 300",
        },
        answer: {
          type: "input",
          accepted: ["377"],
          explain:
            "The captured credential's claims carry both read scopes, so both probed endpoints are in play. The invoice window runs from the first sequential identifier through the last successful probe, bracketed exactly by the adjacent failure — two hundred fifty records. The receipt window brackets the same way — one hundred twenty-seven records. Summed, the chain exposes three hundred seventy-seven other-tenant records under a single captured service credential, which is the number the briefing slide carries.",
        },
        hints: [
          "Decode the captured credential's claims first — the scope list decides which of the two endpoints are in play at all.",
          "Both endpoints are admitted here; bracket each window from its adjacent success and failure probes and count inclusively.",
          "Sum the two window sizes for the single exposure figure.",
        ],
        guidewalk: [
          "Decode the middle segment of the captured credential and read its scope claim.",
          "Confirm both probed endpoints are covered by those scopes.",
          "Bracket each endpoint's window from its probe log, counting identifiers inclusively.",
          "Add the two window sizes and reply the total.",
        ],
        xp: 150,
        minutes: 45,
      },
    ],
    assessment: {
      title: "MOB-504 Certification Check",
      questions: [
        {
          q: "Since Android 7.0, an app targeting API 24 or higher trusts which certificate store by default for TLS?",
          options: [
            "The system store only",
            "The user store only",
            "Both system and user stores",
            "Neither — certificate pinning is mandatory",
          ],
        },
        {
          q: "Per RFC 8252, which OAuth flow should a native mobile app use?",
          options: [
            "Authorization code with PKCE in a system browser",
            "Implicit flow inside an embedded webview",
            "Resource owner password credentials",
            "Client credentials with an embedded secret",
          ],
        },
        {
          q: "A mobile backend verifies JWTs with HS256 using a key embedded in the app binary. The core problem is…",
          options: [
            "Anyone who extracts the client can mint validly signed tokens",
            "HS256 is computationally slower on phones",
            "Symmetric JWTs cannot carry scope claims",
            "Refresh tokens become unreadable to the backend",
          ],
        },
        {
          q: "GraphQL introspection left enabled on a production mobile backend lets an attacker…",
          options: [
            "Map the complete schema, including fields the app UI never renders",
            "Execute arbitrary SQL against the primary database",
            "Bypass TLS on the device",
            "Steal the vendor push sender credentials",
          ],
        },
        {
          q: "A leaked FCM device token plus sender access lets an attacker…",
          options: [
            "Deliver push messages to that device through the legitimate push service",
            "Remotely unlock the phone",
            "Read the iOS keychain",
            "Re-sign the app with the vendor key",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "The trust split means modern targets consult system CAs only, unless a network security configuration opts back into the user store." },
        { idx: 0, why: "RFC 8252 treats native apps as public clients: authorization code with PKCE, launched in a system browser, with no embedded secrets." },
        { idx: 0, why: "A symmetric key inside a public binary is not a secret — extract it with static analysis and forge tokens carrying any claims the backend honors." },
        { idx: 0, why: "Introspection returns the full type graph, revealing sibling fields and mutations the UI never exercises — the map for authorization probing." },
        { idx: 0, why: "The device token with sender access is a delivery capability through legitimate infrastructure; the damage lands in the app's push handler logic." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "MOB-505",
    code: "MOB-505",
    title: "Mobile Malware & Supply Chain",
    level: "insane",
    summary:
      "How hostile code actually reaches pockets: Joker, Anatsa, FluBot and Triada read as architectures — dropper staging and Play review evasion, accessibility-service takeover, off-store rails from smishing to poisoned SDKs and stolen signing identities, capped by quantifying a dropper campaign across an enterprise fleet.",
    hours: 5,
    lessons: [
      {
        id: "MOB-505-L1",
        idx: 1,
        title: "Droppers and Stageware: Joker, Anatsa and Review-Time Evasion",
        brief: "Dissect dropper architecture and the staging tricks that keep the real payload out of the review queue.",
        theory: [
          {
            type: "p",
            text: "You have spent four courses treating the phone as a target. This course flips the chair: think like the operator shipping hostile code to it. Mobile malware rarely arrives finished — it arrives as a law-abiding carrier, a PDF reader or a wallpaper pack that passes store review clean and only turns hostile on the device, after a gate opens. That shape is the dropper, and it dominates the modern Android landscape: Joker hid billing fraud behind trivial utilities, Anatsa's droppers posed as file managers and fitness trackers before pulling down a banking trojan, FluBot skipped the store entirely and rode smishing, and Triada skipped the user entirely by arriving preinstalled in firmware. The difference between those four is the rail they ride, and you cannot triage what you cannot classify.",
          },
          {
            type: "code",
            lang: "text",
            caption: "the dropper's life on a device — the two-stage game",
            code: `t0     victim installs the carrier from the store — reviewers saw a clean DEX, no payload
t0+    carrier phones home for remote config: stage flag plus kill switch
t1     gate closed — install age too low, geofence wrong, flag off — the app behaves
t2     gate opens — fetch or decrypt stage two (DEX asset, packer blob, C2 download)
t3     stage two loads inside the carrier's process via DexClassLoader or
       InMemoryDexClassLoader — same uid, every carrier permission inherited,
       zero new prompts`,
          },
          {
            type: "p",
            text: "The entire trick is making the app the reviewer tests and the app the victim runs behave differently. Geofences exclude reviewer territories and lab regions. Activation delays outlast the review and telemetry window. Remote config acts as a live kill switch: if the campaign smells analysis, every carrier goes quiet at the next check-in. And the second stage is not code but data until the moment it executes — a DEX shipped as an encrypted asset, a packer blob, or a download from an innocuous CDN. Upload-time scanning and Play Protect evaluate the carrier; the payload is a decision the carrier makes later, which is why dropper sightings from the store are a timing problem, not a scanner problem.",
          },
          {
            type: "table",
            head: ["Family", "Rail", "First stage", "Payload and monetization"],
            rows: [
              ["Joker", "Play Store utilities", "minimal app with permissions far beyond its story", "runtime-fetched stage runs WAP and premium-subscription billing fraud"],
              ["Anatsa", "Play Store droppers — file managers, fitness apps", "clean shell that waits out review, then pulls the trojan", "banking trojan; accessibility-driven on-device transfers"],
              ["FluBot", "smishing with parcel-delivery lures", "sideloaded APK the victim installs from the lure page", "overlays and SMS harvesting; self-spreads through the contact list"],
              ["Triada", "preinstalled firmware", "system-level foothold before first boot", "Zygote injection hooks every app process; modular ad fraud"],
            ],
          },
          {
            type: "code",
            lang: "java",
            caption: "the staging gate, recovered from the campaign's carrier build",
            code: `// com.boreal.stage.Gate — decompiled from the seized carrier build
boolean open(Device d, BuildCfg b, RemoteCfg cfg) {
    return d.installAgeHours() >= b.delayHours          // wait out review
        && !b.killCountries.contains(d.simCountry())    // geofence reviewers away
        && cfg.stageTwoEnabled;                         // remote kill switch
}`,
          },
          {
            type: "p",
            text: "The campaign's carrier builds came off the seized C2 panel in a staging table, and that table is the exhibit your triage runs against. Six builds, each with its own delay, geofence and flag posture — every one of them reviewed clean, every one of them a decision waiting for the right handset. The analyst handset that kicked off this case contributes the other half of the evidence: the device-side snapshot the gate consumes.",
          },
          {
            type: "table",
            head: ["build", "versionCode", "delay (hours)", "geofence kill list", "stage-two flag"],
            rows: [
              ["B-01", "5141", "48", "US, CA", "on"],
              ["B-02", "5166", "120", "US", "on"],
              ["B-03", "5172", "24", "DE, AT", "on"],
              ["B-04", "5180", "72", "US", "off"],
              ["B-05", "5190", "96", "US, CA, GB", "on"],
              ["B-06", "5203", "12", "JP, DE", "on"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "the analyst handset's triage snapshot",
            code: `analyst handset — telemetry snapshot, pulled at triage time
  sim country:       DE
  install age:       96 hours
  remote config:     fetched 4 hours ago — stage-two flag enabled`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "Review-time behavior is a costume",
            text: "A store-bought sample that does nothing in your sandbox has tripped over the gate, not proven its innocence. Satisfy the delay, fake the geofence, flip the config through your proxy — ride past the gate before you write 'no malicious behavior observed' in any report.",
          },
        ],
        task: {
          prompt: `The campaign's staging table and the analyst handset snapshot are in this lesson's theory. Apply the recovered gate to every build on that handset and decide which staging gates open. Reply the versionCode of the highest-numbered build whose gate opens on the analyst handset.`,
          format: "a plain integer, no decoration.",
          example: "if the highest surviving build carried versionCode 5210 you would reply 5210",
        },
        answer: {
          type: "input",
          accepted: ["5190"],
          explain:
            "Build B-01 opens on the handset — its 48-hour delay is met, Germany sits outside the US/CA kill list, and the flag is on. Build B-05 opens with it, because its 96-hour delay lands exactly on the handset's install age and Germany is outside the US/CA/GB list. B-02's delay is not yet reached, B-03 geofences Germany off, B-04's remote flag is off, and B-06 kills DE. Between the two open builds, the higher versionCode is the reply.",
        },
        hints: [
          "The gate has exactly three conditions; test every build row against the handset snapshot before you start ranking anything.",
          "Mind the boundary case — a delay that exactly equals the install age still satisfies the wait-out-review condition.",
          "More than one build opens on this handset; the reply wants the higher version number among the survivors, not the fastest opener.",
        ],
        guidewalk: [
          "Read the handset snapshot first: country, install age and the fetched stage flag are the gate's inputs.",
          "Walk the build table row by row and discard every build that fails the delay, the geofence or the flag.",
          "Among the builds whose gate opens, locate the largest versionCode in that column.",
          "Reply that integer only.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "MOB-505-L2",
        idx: 2,
        title: "Accessibility Abuse: Overlay Ops to On-Device Transfers",
        brief: "Trace how accessibility services turn a banking app's own UI into the malware's hands.",
        theory: [
          {
            type: "p",
            text: "Overlay attacks taught mobile malware to draw its own login screens; accessibility abuse removed the need to draw anything. An accessibility service is the platform's assistive API — screen readers, switch access — and granting one means handing an app the right to read everything on screen and to act as the user's fingers: window-state and window-content events for chosen packages, node-tree queries by view id, ACTION_CLICK and ACTION_SET_TEXT, and since Android Nougat full gesture synthesis. Anatsa's engine works exactly this way: the dropper waits out review, pulls the trojan, and the trojan's accessibility service completes bank transfers on-device — the industry calls it an automated transfer system because no overlay and no second device is needed. The bank's own app, the victim's own session and the victim's own permissions do the work.",
          },
          {
            type: "code",
            lang: "xml",
            caption: "the service configuration recovered from the stage-two APK",
            code: `<!-- res/xml/accessibility_service_config.xml — stage two -->
<accessibility-service
    android:accessibilityEventTypes="typeWindowStateChanged|typeWindowContentChanged"
    android:packageNames="com.borealisbank.mobile,com.halcyonpay.wallet,com.nordwind.rider"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault|flagIncludeNotImportantViews|flagReportViewIds"
    android:canRetrieveWindowContent="true"
    android:canPerformGestures="true"
    android:notificationTimeout="100"/>`,
          },
          {
            type: "p",
            text: "The engine is a small state machine driven by the event stream. Each step waits for a trigger — a window-state change on a named activity, or a content change surfacing a node with a known resource id — then acts: fill the source account, fill the amount, click continue, wait for the OTP field, feed it from the SMS listener, click confirm. Because every gesture lands inside the victim's authenticated session, device binding, step-up prompts and app-based confirmations all execute against the malware's clicks. The only actor harder to impersonate than the user is the user.",
          },
          {
            type: "code",
            lang: "text",
            caption: "the engine's transfer script, targets abbreviated",
            code: `step 1   wait TYPE_WINDOW_STATE_CHANGED   <pkg>/TransferActivity
step 2   wait node  <pkg>:id/src_account_field   ACTION_SET_TEXT  "DE00KR00998877665544"
step 3   wait node  <pkg>:id/amount_field         ACTION_SET_TEXT  "250.00"
step 4   wait node  <pkg>:id/continue_button      ACTION_CLICK
step 5   wait node  <pkg>:id/otp_field            ACTION_SET_TEXT  <sms code>
step 6   wait node  <pkg>:id/confirm_button       ACTION_CLICK
done     wait node  <pkg>:id/transfer_done        log success, wipe traces`,
          },
          {
            type: "code",
            lang: "text",
            caption: "honeypot capture — the service's own event log, time-sorted",
            code: `12:01:04  WINDOW_STATE_CHANGED    com.halcyonpay.wallet     LoginActivity        id/username_field
12:02:11  WINDOW_STATE_CHANGED    com.halcyonpay.wallet     MainActivity         id/balance_label
12:04:02  WINDOW_CONTENT_CHANGED  com.halcyonpay.wallet     MainActivity         id/recent_tx_list
12:05:30  WINDOW_STATE_CHANGED    com.nordwind.rider        RideHistoryActivity  id/ride_card
12:07:44  WINDOW_STATE_CHANGED    com.borealisbank.mobile   TransferActivity     id/src_account_field
12:07:52  WINDOW_CONTENT_CHANGED  com.borealisbank.mobile   TransferActivity     id/amount_field
12:08:01  WINDOW_STATE_CHANGED    com.borealisbank.mobile   TransferActivity     id/continue_button
12:08:19  WINDOW_CONTENT_CHANGED  com.borealisbank.mobile   TransferActivity     id/otp_field
12:08:40  WINDOW_STATE_CHANGED    com.borealisbank.mobile   TransferActivity     id/confirm_button
12:08:52  WINDOW_STATE_CHANGED    com.borealisbank.mobile   TransferDoneActivity  id/transfer_done
12:09:15  WINDOW_STATE_CHANGED    com.nordwind.rider        DriverChatActivity   id/chat_input
12:10:02  WINDOW_STATE_CHANGED    com.halcyonpay.wallet     SendMoneyActivity    id/amount_field`,
          },
          {
            type: "table",
            head: ["Defense layer", "What it assumes", "How the campaign defeats it"],
            rows: [
              ["Play review", "the submitted DEX is the whole program", "the dropper pulls the engine after the gate opens"],
              ["Android 13 restricted settings", "sideloaded apps cannot silently become accessibility services", "social engineering walks the victim through the confirm-allow path"],
              ["bank device binding", "the transfer runs on the enrolled device", "it does — the engine clicks inside the victim's own session"],
              ["SMS one-time codes", "the code stays on the phone", "an SMS listener pipes it straight into the OTP field"],
            ],
          },
          {
            type: "list",
            items: [
              "an accessibility config naming finance packages while the host app is a flashlight or a cleaner",
              "canPerformGestures paired with canRetrieveWindowContent and flagReportViewIds in one service",
              "event subscriptions to typeWindowStateChanged on banking activities",
              "an SMS listener and an accessibility service requesting each other's company in one manifest",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Never point this at production banking",
            text: "Accessibility emulation belongs on lab builds with synthetic accounts and the client's own staging app. Enabling an engine like this against a real banking session crosses from research into fraud the moment the first click lands — keep it in the lab profile, full stop.",
          },
        ],
        task: {
          prompt: `The recovered engine script and the honeypot capture are in this lesson's theory. Walk the script step by step against the captured event stream and reply the package name of the one target app whose logged sequence carries the engine from the first wait to the completion marker without a single missed trigger.`,
          format: "the exact package name as the capture prints it.",
          example: "if the finishing target were the rider app you would reply com.nordwind.rider",
        },
        answer: {
          type: "input",
          accepted: ["com.borealisbank.mobile"],
          explain:
            "The engine's first wait demands a window-state change on the target's transfer activity, and in the capture only the banking target ever enters that screen. It then surfaces every resource id the script touches, in order — source account, amount, continue, OTP, confirm — and closes with the done marker. The wallet shows an amount field on a send screen but never the transfer activity, and the rider app never surfaces a scripted id at all, so neither package can climb the ladder.",
        },
        hints: [
          "The engine cannot skip ahead: each step's trigger must appear in the stream before the next step can run.",
          "Match the logged activity names and resource ids against the script's waits; exactly one package satisfies the whole ladder in order.",
          "The wallet surfaces an amount field on a send screen and the rider app surfaces none of the scripted ids — neither survives the first wait.",
        ],
        guidewalk: [
          "Start from the script's first wait and mark every captured event that could satisfy it.",
          "For each candidate package, climb the ladder and record the first missed trigger.",
          "The package whose sequence reaches the done marker with no miss is the reply.",
          "Reply that package name exactly as the capture prints it.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "MOB-505-L3",
        idx: 3,
        title: "Off-Store Rails: Sideloading, Poisoned SDKs and MDM Takeover",
        brief: "Map the off-store rails: sideload lures, poisoned SDK revisions, signing identities and the MDM trap.",
        theory: [
          {
            type: "p",
            text: "Not every campaign needs the store. FluBot built its rail out of smishing: a parcel-delivery text, a look-alike tracking page, a sideloaded APK — and once resident it harvested SMS, overlaid banking apps and mailed the same lure to every contact, which is why it grew like a worm until Europol disrupted it in June 2022. Sideload rails still pass through prompts — the per-app unknown-sources grant, the Play Protect warning — but the lure beats the prompt more often than vendors like to publish. Third-party stores widen the gap further: in 2021 the APKPure store client itself was trojanized and shipped adware to its own users through its own trusted update channel.",
          },
          {
            type: "p",
            text: "The deeper cut poisons a dependency instead of a distribution. In 2024 Kaspersky documented Necro: a loader hidden inside an advertising SDK embedded in popular Play-listed apps, camera and browser apps among them — the apps were legitimate, reviewed and signed correctly, and the malice arrived later through what the SDK downloaded. Nine years earlier XcodeGhost did it one level higher, infecting the compiler so that developers shipped hostile behavior inside properly signed, honestly developed binaries. The unit of review is the app; the unit of attack is the dependency graph.",
          },
          {
            type: "p",
            text: "The strongest cut of all steals the identity the platform already trusts. The 2023 Google and Mandiant disclosure described malware signed with leaked vendor platform certificates — Android's platform key — which places the payload inside the system trust domain: the shared platform uid, system privileges, and a signature no store check will ever flag, because it is the right signature. On a triage table that is the row whose signer fingerprint should be impossible for a third-party package to hold. Signing identity is not an attribute of the app; it is an attribute of the vendor, and vendors get breached too.",
          },
          {
            type: "table",
            head: ["Injection point", "Documented case", "Defender signal"],
            rows: [
              ["build host or toolchain", "XcodeGhost, 2015 — compiled apps carried hostile code under valid signatures", "artifact hash drift between build stages"],
              ["SDK dependency", "Necro, 2024 — an ad SDK turned popular Play apps into loaders", "diff of embedded SDK versions against upstream releases"],
              ["signing identity", "platform-certificate malware, 2023 — payloads run with system privileges", "third-party packages bearing platform or vendor key fingerprints"],
              ["store client", "APKPure client trojanization, 2021 — updates delivered adware from the trusted channel", "signer change between successive versions of the same package"],
              ["management rail", "MDM enrollment phishing — devices enrolled into attacker-controlled profiles", "enrollment events arriving from outside the corporate egress"],
            ],
          },
          {
            type: "code",
            lang: "text",
            caption: "fleet triage — third-party packages on the Nordwind Mobility tablets",
            code: `package                      signer prefix        installer                     embedded ad SDK
com.nordwind.rider           4f:2a:91:bd:0e:33   com.android.vending           nwd-stats 3.2.1
com.nordwind.fleet           4f:2a:91:bd:0e:33   com.android.vending           nwd-stats 3.2.1
com.kestrel.photoeditor      9c:e1:77:02:aa:5d   com.android.vending           kestrel-ads 7.4.0
com.kestrel.solitaire        9c:e1:77:02:aa:5d   com.android.vending           kestrel-ads 7.3.9
com.kestrel.photoeditor.pro  2e:8b:44:c0:71:19   com.android.packageinstaller  kestrel-ads 7.4.0
com.argus.mdm.agent          1b:60:2c:8f:12:47   com.android.vending           none
com.borealisbank.mobile      7a:d4:19:cc:63:90   com.android.vending           none
com.fastclean.booster        27:63:a0:d1:5e:08   preloaded on the OEM image    none — platform-signed`,
          },
          {
            type: "code",
            lang: "text",
            caption: "campaign evidence pack — the threat-intel handoff",
            code: `trojanized revision : kestrel-ads 7.4.0 — stage-two loader, verified on the payload host
vendor release key  : Kestrel Labs publishes the SHA-256 prefix 9c:e1:77:02:aa:5d
clean predecessor   : kestrel-ads 7.3.9 predates the compromise window
repack note         : the .pro build is a pirated forum repack — different signer,
                      sideloaded, same SDK revision; a separate incident, not the
                      supply-chain cut`,
          },
          {
            type: "list",
            items: [
              "enrollment phishing: a look-alike MDM enrollment page or QR code pushes the device onto an attacker-controlled server",
              "device-owner power: silent installs, permission grants and kiosk lockdown are native MDM capabilities, not exploits",
              "legacy rails: the deprecated device admin API still runs on old fleets; modern Android concentrates on device owner and profile owner",
              "the enrollment is the persistence: a management profile survives reboots, app reinstalls and user-initiated resets",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "MDM emulation is a written-authorization exercise",
            text: "Enrolling a device into a management profile you control is total, persistent compromise of that handset. Emulate the enrollment phish against lab devices only, keep the profile server inside the lab range, and strip every enrolled device before the engagement window closes.",
          },
        ],
        task: {
          prompt: `Using the fleet triage table and the campaign evidence pack in this lesson's theory, reply the package name of the single fleet app that is the true supply-chain victim: it embeds the trojanized SDK revision and carries it under the vendor's own release signing identity — not the pirated repack, not the clean predecessor.`,
          format: "the exact package name as the triage table prints it.",
          example: "if the victim row were the fleet app you would reply com.nordwind.fleet",
        },
        answer: {
          type: "input",
          accepted: ["com.kestrel.photoeditor"],
          explain:
            "Two rows embed kestrel-ads 7.4.0, the trojanized revision, but only one of them is signed with the vendor's published release-key prefix and installed from the store: the photo editor. The .pro build carries the same revision under a different signer and a sideload installer — the pirated repack the evidence pack flags as a separate incident — while the solitaire game is vendor-signed but still on the clean 7.3.9 line. The intersection of revision and vendor signature isolates exactly one row.",
        },
        hints: [
          "Cross two facts separately: which rows carry the trojanized revision, and which rows carry the vendor's published key prefix.",
          "The evidence pack rules two look-alikes out of scope — the revision that predates the compromise and the repack signed by somebody else.",
          "Take the intersection of the revision match and the vendor-signature match; only one package satisfies both.",
        ],
        guidewalk: [
          "Mark every table row that embeds the trojanized revision named in the evidence pack.",
          "Mark every row signed with the vendor's published release-key prefix.",
          "Intersect the two marks and set aside the repack the evidence pack already explains.",
          "Reply the surviving package name exactly as the table prints it.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "MOB-505-L4",
        idx: 4,
        title: "Capstone: Quantifying a Dropper Campaign in the Fleet",
        brief: "Chain the seized gate, the fleet snapshot and the carrier report into one monetization number.",
        theory: [
          {
            type: "p",
            text: "Nordwind Mobility's fleet tablets started billing premium SMS in the same week, which is how the incident opened. By takedown you hold three exhibits: the dropper's stage gate from the seized C2 panel, the fleet snapshot at takedown, and the carrier's billing report for the campaign window. Management asks the only question management asks — what did this cost us — and your reply is a number with an evidence trail: the subscriptions the dropper rail placed on tablets the gate analysis proves the dropper activated. Two campaigns ran against this fleet in the same window; only one of them is yours to report.",
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact A — the stage gate, recovered from the seized C2 panel",
            code: `dropper rail — stage gate
  min_install_age_h : 120           // wait out review and the enterprise staging roll
  kill_countries    : [US]          // geofence: reviewer and lab territories
  remote_stage_flag : must be true at the handset's next check-in
  stage two         : accessibility billing module — premium-SMS subscriptions`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact B — fleet snapshot at takedown, nine tablets",
            code: `tablet  sim country  install age (h)  stage flag fetched  C2 beacon seen
FL-T01  US           300              true                 yes
FL-T02  DE           200              true                 yes
FL-T03  DE           90               true                 no
FL-T04  PL           130              true                 yes
FL-T05  PL           130              false                no
FL-T06  MX           400              true                 yes
FL-T07  US           400              true                 no
FL-T08  BR           200              false                yes
FL-T09  DE           120              true                 yes`,
          },
          {
            type: "code",
            lang: "text",
            caption: "artifact C — carrier premium-SMS report, fleet tenant, campaign window",
            code: `tablet  rail       subscriptions billed
FL-T01  smishing   0
FL-T02  dropper    4
FL-T03  none       0
FL-T04  dropper    3
FL-T05  none       0
FL-T06  dropper    5
FL-T07  none       0
FL-T08  smishing   2
FL-T09  dropper    4`,
          },
          {
            type: "p",
            text: "The chain runs gate to snapshot to report. Artifact A's three conditions decide which tablets the dropper could have activated: install age at or past the minimum, a country outside the kill list, and a fetched stage flag that reads true. Artifact C then prices each activated tablet — but the carrier attributes rail by rail, and the smishing campaign's rows belong to a different incident number. Your number counts only dropper-rail subscriptions on gate-activated tablets, which is the overlap of all three exhibits and nothing else.",
          },
          {
            type: "table",
            head: ["Exhibit", "What it proves", "Report line it answers"],
            rows: [
              ["A — the seized gate", "the activation conditions: age, geofence, remote flag", "which tablets were reachable at all"],
              ["B — the fleet snapshot", "each tablet's state at takedown against those conditions", "which tablets the dropper activated"],
              ["C — the carrier report", "billed subscriptions, attributed per rail", "the financial impact of this campaign only"],
            ],
          },
          {
            type: "list",
            items: [
              "every counted tablet is cited with its three rows — snapshot, gate verdict, billed count",
              "rows the report attributes to the other rail are excluded with that attribution quoted",
              "the boundary case — an install age exactly at the gate minimum — is documented in the methodology note",
              "the total is a sum of attributed rows, never a subtraction from the report's grand total",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Incident etiquette is part of the craft",
            text: "The tablets are employee devices with real data on them. Coordinate with the carrier before anyone touches a premium number, work from the seized copies rather than the live panel, and pseudonymize the per-tablet evidence in the debrief — the number is the deliverable, not the victims' identities.",
          },
        ],
        task: {
          prompt: `Close the chain across the three exhibits in this lesson's theory. Decide which tablets the dropper's gate actually activated, then total the premium-SMS subscriptions the carrier report attributes to the dropper rail on exactly those tablets, excluding every row that belongs to the smishing campaign. Reply the single integer total.`,
          format: "a single integer.",
          example: "if the correct total were twenty you would reply 20",
        },
        answer: {
          type: "input",
          accepted: ["16"],
          explain:
            "The gate opens on FL-T02, FL-T04, FL-T06 and FL-T09 — FL-T09's install age sits exactly on the minimum, which still satisfies the condition. FL-T03 is too young, FL-T05 and FL-T08 fetched the stage flag as false, and the two US tablets are geofenced off. Summing the dropper-rail rows for the four activated tablets gives four plus three plus five plus four; the two billed subscriptions on FL-T08 belong to the smishing rail and never enter the sum.",
        },
        hints: [
          "Run the gate over every tablet before you trust any number in the carrier report — age, geofence and fetched flag must all pass.",
          "One tablet shows subscriptions in the report that the dropper never earned: the rail column and the fetched flag disagree, and the gate verdict settles which campaign they belong to.",
          "Exactly four tablets pass the gate; sum the dropper-rail rows for those four and reply the total.",
        ],
        guidewalk: [
          "Apply the artifact A gate to each tablet row in artifact B and record the verdict.",
          "Open artifact C and keep only the rows the carrier attributes to the dropper rail.",
          "Intersect the two: billed dropper-rail rows on gate-activated tablets — mind the boundary case at the age minimum.",
          "Sum the surviving rows and reply the integer.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "MOB-505 Certification Check",
      questions: [
        {
          q: "What defines the Joker family's operation?",
          options: [
            "Play-distributed trivial apps that pull a second stage at runtime and silently subscribe victims to premium services",
            "Preinstalled firmware trojans that inject into Zygote before first boot",
            "Smishing lures that sideload an overlay trojan harvesting SMS messages",
            "Zero-click spyware chains aimed at individually selected targets",
          ],
        },
        {
          q: "Anatsa's on-device transfer flow works without overlays or a second device because the trojan…",
          options: [
            "replaces the bank's app with an attacker-signed repack",
            "runs an accessibility service that reads the screen and performs gestures as the user",
            "exploits a remote-support feature in the bank's backend",
            "fakes the device fingerprint during enrollment",
          ],
        },
        {
          q: "FluBot's worm-like growth came from…",
          options: [
            "paid installs routed through the Play Store",
            "mailing the same parcel lure to every contact on each infected phone",
            "preloading onto budget handsets at the factory",
            "hijacking an MDM profile to push itself fleet-wide",
          ],
        },
        {
          q: "Malware signed with a leaked vendor platform certificate, as disclosed in 2023, runs with…",
          options: [
            "normal app privileges but a Play Protect exemption",
            "no network access until the user unlocks the device",
            "system-level privileges through the shared platform uid",
            "the same powers as a work-profile owner",
          ],
        },
        {
          q: "Android 13's restricted settings changed the accessibility play by…",
          options: [
            "banning accessibility services inside banking apps entirely",
            "requiring sideloaded apps to pass an explicit confirm-allow step before accessibility or notification-listener access is granted",
            "moving accessibility grants behind a biometric prompt",
            "forcing every accessibility service to declare its target packages",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "Joker's signature is the store-borne carrier whose runtime-fetched stage performs WAP and premium-subscription billing fraud — preinstalled injection is Triada's lane and smishing is FluBot's." },
        { idx: 1, why: "Accessibility grants node-tree reads and gesture synthesis inside the victim's own session, which is what makes the automated transfer system work even against device-bound apps." },
        { idx: 1, why: "Contact-list self-propagation drove FluBot's spread: each infected phone mailed the parcel lure onward until the Europol disruption in 2022." },
        { idx: 2, why: "The platform signature places the payload in the system trust domain via the shared platform uid — that is exactly why a leaked platform key is a supply-chain crown jewel." },
        { idx: 1, why: "Restricted settings block silent enablement for sideloaded packages, so campaigns social-engineer the victim through the confirm-allow flow instead of bypassing it technically." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "MOB-506",
    code: "MOB-506",
    title: "Mobile Red Team Capstone",
    level: "insane",
    summary:
      "The full mobile engagement from paper to debrief: threat-modeling the app's assets and trust boundaries, driving an emulator farm with scripted ADB, chaining an app-embedded secret into backend impact, and the OPSEC and reporting discipline that makes the headline number defensible.",
    hours: 6,
    lessons: [
      {
        id: "MOB-506-L1",
        idx: 1,
        title: "Threat Modeling the Mobile App: Assets, Boundaries and Abuse Cases",
        brief: "Build the model that steers the engagement: assets, trust boundaries, abuse cases and a scoring rubric.",
        theory: [
          {
            type: "p",
            text: "The tooling is behind you; the engagement starts on paper. A mobile threat model is the artifact that decides what you test, what you skip and what you can claim afterwards, and it spans more surfaces than the app: the sandbox the app lives in, the backend it talks to, the push path that wakes it, the MDM that manages it and the SDKs it embeds. Every one of those is a trust boundary, and every boundary is where a finding will live. Start by naming what the business would actually lose — the assets — then rank how reachable each one is, and let that ranking drive the farm you build in the next lesson.",
          },
          {
            type: "code",
            lang: "text",
            caption: "attack tree — the abuse case the client fears most",
            code: `goal: spend someone else's money through the rider platform
|-- steal a live session
|   |-- extract the token from the app's storage
|   |   |-- backup extraction — allowBackup with no keystore-wrapped store
|   |   |-- co-installed app reads an exported provider        [sandbox boundary]
|   |   '-- cleartext token in logcat
|   '-- replay it from any device                               [backend boundary]
|-- harvest the saved-card cache
|   '-- payment data in an internal file reachable via backup or co-install
|-- forge the device
|   '-- rebuild the device-proof scheme from the binary         [app-to-backend boundary]
'-- abuse the push path
    '-- leaked sender rights deliver to any device token        [push boundary]`,
          },
          {
            type: "table",
            head: ["Boundary", "What crosses it", "Bug classes that live there"],
            rows: [
              ["app to app (sandbox)", "intents, providers, shared storage", "exported components, path traversal, world-readable files"],
              ["app to OS", "permissions, backup, accessibility, MDM policy", "overbroad manifests, allowBackup, restricted-settings phish"],
              ["app to network", "every API call, SDK telemetry", "cleartext traffic, weak pinning, proxy-blind SDKs"],
              ["app to backend", "tokens, device proofs, API payloads", "weak device binding, IDOR, replayed auth, scope confusion"],
              ["app to SDK", "analytics, crash, ads, payments", "third-party data flows, embedded secrets, silent SDK updates"],
            ],
          },
          {
            type: "p",
            text: "Ranking needs a number, and the number needs to survive an argument. The lab's rubric scores every asset on two axes and one penalty: impact, one to five, for what losing the asset costs the business; exposure, one to five, for how many independent paths reach it; and a two-point penalty per precondition the attacker must arrange first. Score equals impact times exposure minus twice the preconditions. The rubric is crude on purpose — it drags every assumption about reachability into the open, and the argument it starts is the actual threat model.",
          },
          {
            type: "table",
            head: ["id", "asset", "where it lives", "impact", "exposure", "preconditions"],
            rows: [
              ["AST-01", "OAuth refresh token", "keystore-wrapped preferences", "5", "2", "1"],
              ["AST-02", "session cookie", "plain shared preferences", "4", "4", "1"],
              ["AST-03", "driver profile cache", "sqlite database", "3", "4", "0"],
              ["AST-04", "ride history export", "external storage JSON", "3", "5", "0"],
              ["AST-05", "device proof seed", "Android Keystore", "5", "1", "2"],
              ["AST-06", "push token", "plain shared preferences", "3", "4", "0"],
              ["AST-07", "cached card PAN", "internal cache file", "5", "4", "1"],
              ["AST-08", "staging API key", "native library string", "4", "3", "1"],
            ],
          },
          {
            type: "list",
            items: [
              "the malicious co-install — a zero-permission neighbor on the same device",
              "the curious or victimized user — sideloading, backup extraction, lost-device scenarios",
              "the hostile network — interception, pinning downgrades, proxy-blind SDKs",
              "the rogue management layer — enrollment phish and abused device-owner power",
              "the repack — the app resigned with someone else's key on a third-party store",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The threat model is your rules of engagement",
            text: "Write the out-of-scope lines into the model before the first device boots: synthetic rider data only, staging backend only, and any MDM emulation behind written sign-off. When a finding tempts you across a line mid-engagement, the model decides, not adrenaline.",
          },
          {
            type: "p",
            text: "Every finding you file needs a home in this model: an asset it damages and an abuse case it advances. That mapping is what turns an exported provider leaking rows into a zero-permission co-install harvesting driver profiles, and it lets the debrief trace every exploit line back to something the business said it cared about. Keep the scored inventory next to the farm plan from the next lesson — the two documents grow into each other.",
          },
        ],
        task: {
          prompt: `Apply the lab's scoring rubric to the asset inventory in this lesson's theory. Compute each asset's score and reply the identifier of the single highest-scoring asset.`,
          format: "the row identifier exactly as the inventory prints it.",
          example: "if the top row were the session cookie you would reply AST-02",
        },
        answer: {
          type: "input",
          accepted: ["AST-07"],
          explain:
            "The cached card PAN scores five impact by four exposure minus two for its single precondition, which is the highest score on the board. The ride history export reaches five exposure but only three impact, the session cookie lands at four by four with the same penalty, and the keystore-bound assets score low because hardware-backed stores cut exposure to almost nothing. The rubric does exactly what it is crude enough to do: it pushes the saved-card cache to the top of the test plan.",
        },
        hints: [
          "Compute before you rank: the rubric is impact times exposure minus two points per precondition, applied row by row.",
          "Two rows tie for the highest impact rating; exposure and the precondition penalty separate them.",
          "The winner sits in an internal cache file — full impact, near-full exposure, and only one precondition against it.",
        ],
        guidewalk: [
          "Write the rubric out and score every inventory row.",
          "Check the boundary rows: the external-storage export with no preconditions and the keystore entries with heavy penalties.",
          "Sort the scores and identify the single top row.",
          "Reply that row's identifier.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "MOB-506-L2",
        idx: 2,
        title: "The Device Farm: Emulator Fleets and ADB at Scale",
        brief: "Drive an emulator fleet with ADB and let a script, not a person, pick the next profile.",
        theory: [
          {
            type: "p",
            text: "A finding that reproduces on one handset is an anecdote; the client ships to a matrix of API levels, architectures and vendor skins, and the debrief needs breadth. That is what the farm is for: a rack of emulator profiles and lab devices driven by ADB, where the same script runs the same attack against every profile overnight. ADB is the control plane — one server process on your host, one transport per device or emulator, and the -s flag choosing which. Breadth is a scripting problem, not a patience problem.",
          },
          {
            type: "code",
            lang: "text",
            caption: "standing up a farm profile",
            code: `$ sdkmanager "system-images;android-34;google_apis;x86_64" "platform-tools"
$ avdmanager create avd -n Pixel8_API34_GA -k "system-images;android-34;google_apis;x86_64" -d pixel_8
$ emulator -avd Pixel8_API34_GA -no-window -gpu swiftshader_indirect -writable-system &
$ adb devices -l
emulator-5554   device   product:sdk_gphone64_x86_64   model:sdk_gphone64_x86_64   transport:adb
$ adb -s emulator-5554 shell getprop ro.build.version.sdk
34`,
          },
          {
            type: "p",
            text: "The image family decides what you can do. google_apis_playstore images ship the store and refuse adb root — they exist to test store-shaped reality, not to host instrumentation. google_apis images carry Play services without the store and allow adb root and -writable-system, which makes them the red-team default. AOSP default images have no Play services at all, and half the client stack crashes without them. On x86 hosts, ARM-only apps run through binary translation — fine for analysis, occasionally fatal for timing-sensitive work; on Apple-silicon hosts the arm64 images are native and faster than anything emulated. Choose per run and record the choice, because a 'reproduced on' claim is only as good as the image column behind it.",
          },
          {
            type: "code",
            lang: "text",
            caption: "fleet-inventory — the farm's live profile table, pipe-separated",
            code: `emu-01|Pixel7a_API33_GA|33|phone|google_apis|offline
emu-02|Pixel7a_API34_PS|34|phone|google_apis_playstore|booted
emu-03|Pixel8_API34_GA|34|phone|google_apis|offline
emu-04|Pixel8Pro_API35_GA|35|phone|google_apis|error
emu-05|Wear_API34_GA|34|wear|google_apis|offline
emu-06|Pixel8_API32_GA|32|phone|google_apis|offline
labpixel|(physical)|34|phone|(google_apis)|device`,
          },
          {
            type: "code",
            lang: "bash",
            caption: "fleet-run.sh — the runner's profile picker",
            code: `#!/usr/bin/env bash
# pick the next profile for a root-required hook run
fleet-inventory \\
  | awk -F'|' '$4=="phone" && $5=="google_apis" && $6=="offline" {print $3"|"$2}' \\
  | sort -t'|' -k1,1rn \\
  | head -n 1 \\
  | cut -d'|' -f2`,
          },
          {
            type: "list",
            items: [
              "snapshot every profile before hooks land and revert between runs — the farm must be a clean slate by default",
              "keep the farm on the isolated lab segment with egress pinned to the engagement VPN, never the analyst's home network",
              "no personal accounts on farm devices, ever — emulator telemetry is still telemetry",
              "label every artifact with the serial it came from; unlabeled evidence is decoration",
              "rent real-device breadth when the matrix outruns the rack — DeviceFarmer STF in-house, or Firebase Test Lab and AWS Device Farm",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Farms fingerprint loudly",
            text: "Emulators leak themselves — ro.kernel.qemu, generic build fingerprints, silent sensors. That is fine when the claim is 'reproduced on', and wrong the moment a story depends on not being detected. Route the farm's egress through the engagement exit and label its traffic, or the client's blue team meets your provider's address ranges before they meet your report.",
          },
        ],
        task: {
          prompt: `Run the runner's selection logic by hand against the fleet inventory in this lesson's theory. Apply every filter in the script, honor its sort, and reply the exact AVD profile name it would print as the next boot target.`,
          format: "the profile name exactly as the inventory prints it.",
          example: "if the winner were the API 33 profile you would reply Pixel7a_API33_GA",
        },
        answer: {
          type: "input",
          accepted: ["Pixel8_API34_GA"],
          explain:
            "The script keeps phone-form profiles only, which drops the wear profile, requires the google_apis image family, which drops the playstore profile, and requires the offline state, which drops the booted profile and the error-state one. That leaves the API 33, API 34 and API 32 google_apis phone profiles standing, and the numeric sort on the API column takes the highest. The physical device never had the right image column to qualify at all.",
        },
        hints: [
          "Translate each awk condition into a filter over the columns — form factor, image family, state — then sort by the API column.",
          "Two profiles share the highest surviving API level; only one of them has the form factor the script accepts.",
          "The playstore image and the error-state profile both look tempting and both fail the filter; the winner is a plain google_apis phone profile.",
        ],
        guidewalk: [
          "Walk the inventory rows against the script's three conditions and discard every non-matching row.",
          "Among the survivors, sort by the API column and take the top.",
          "Break any tie using the form-factor condition before deciding.",
          "Reply the winning AVD name exactly as printed.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "MOB-506-L3",
        idx: 3,
        title: "Chaining App and Backend: The Forged Device Proof",
        brief: "Turn an app-embedded integrity scheme into a header the backend honors.",
        theory: [
          {
            type: "p",
            text: "Single findings get tickets; chains get budgets. The strongest mobile narrative is almost always a chain: something extracted from the app binary turns into something the backend honors, and the impact lands on the server where the compliance team lives. This lesson builds that chain against the rider platform's staging backend: the app defends its API with a home-grown device proof — a header computed from the device identifier and a per-request nonce — and the recipe for that computation ships inside the APK. Home-grown integrity schemes share one unforgiving property: anything the app can compute on a victim's phone, you can compute on yours.",
          },
          {
            type: "code",
            lang: "java",
            caption: "jadx view of the proof builder",
            code: `// com.nordwind.integrity.DeviceProof — rider 4.2, QA build
public final class DeviceProof {
    public static String build(String deviceId, long nonce) {
        int sum = 0;
        for (int i = 0; i < deviceId.length(); i++) {
            char c = deviceId.charAt(i);
            if (c >= '0' && c <= '9') sum += (c - '0');   // digits only
        }
        String head = deviceId + "-" + sum + "-" + (nonce & 0x7F);
        String tail = Long.toHexString(((long) sum << 4) ^ nonce);
        return head + "-" + tail;
    }
}`,
          },
          {
            type: "code",
            lang: "text",
            caption: "captured exchange — the handshake as the proxy saw it",
            code: `GET /fleet/v2/ping HTTP/1.1
Host: stg.api.nordwind-mobility.test
X-Device-Id: NW-FLEET-772
X-Device-Nonce: 3021
X-Device-Proof: NW-FLEET-772-16-77-acd

HTTP/1.1 200 OK
X-Device-Nonce: 3021        // echoed; a fresh nonce arrives with each challenge
{"ok":true,"ctx":"device"}`,
          },
          {
            type: "p",
            text: "Read the captured proof the way the backend does. The device id NW-FLEET-772 carries digits seven, seven and two, so the digit sum is sixteen; the nonce 3021 masks against 0x7F to seventy-seven, so the head is the id, the sum and the masked nonce joined by dashes. The tail pushes the sum left by four bits — sixteen becomes 0x100 — and XORs the nonce into it: 0x100 XOR 0xBCD is 0xACD, printed lowercase. The server recomputes that same string from the id, the nonce it issued and the seed it believes only the app knows. Once you can run that arithmetic yourself, the endpoint stops being device-bound and becomes a scanner.",
          },
          {
            type: "table",
            head: ["Chain stage", "Evidence", "Report section"],
            rows: [
              ["static: recover the scheme", "jadx view of the proof builder", "finding one — secret logic in the binary"],
              ["dynamic: confirm the handshake", "captured exchange with the nonce echo", "finding two — proof is replayable"],
              ["impact: scale the forged context", "throttled enumeration against staging", "impact — quantified exposure ceiling"],
              ["remediation: break the chain", "server-issued HMAC over the nonce, hardware-bound key", "fix — per-layer remediation"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Forge on staging, prove on staging",
            text: "A forged device context works identically against production, which is exactly why it must never be pointed there. The authorization line for this chain is the staging tenant, synthetic device ids, and a bounded request budget agreed in advance with the client — chain work is where mobile engagements accidentally become incidents.",
          },
          {
            type: "list",
            items: [
              "every hop of the chain is reproduced twice and captured once, end to end",
              "the forged context is used to count, not to collect — totals and ceilings, not row dumps",
              "requests are paced under the throttle and stopped at the agreed budget",
              "the report walks the chain hop by hop, each hop citing its evidence artifact",
            ],
          },
        ],
        task: {
          prompt: `The proof builder and a captured exchange are in this lesson's theory. The staging backend has just issued nonce 4660 to device NW-FLEET-881. Build the proof for that device and nonce exactly the way the app's routine does, and reply the complete header value the forged request must carry.`,
          format: "the full header value — id, digit sum and masked nonce joined by dashes, then the lowercase hex tail, no padding.",
          example: "a proof for a device whose id ends in 772 at nonce 3021 would read NW-FLEET-772-16-77-acd",
        },
        answer: {
          type: "input",
          accepted: ["NW-FLEET-881-17-52-1324"],
          explain:
            "The device id's digits sum to seventeen, and the nonce 4660 — hexadecimal 0x1234 — masks against 0x7F to fifty-two, so the head carries those two numbers after the id. The tail shifts the sum left four bits to 0x110 and XORs the nonce in: 0x110 XOR 0x1234 is 0x1324, printed lowercase without padding. The backend recomputes exactly this string from the id and the nonce it issued, which is why the forged context is indistinguishable from a genuine device.",
        },
        hints: [
          "The proof has three moving parts: the id's digit sum, the nonce masked to its lowest seven bits, and a tail built from the shifted sum XOR the nonce.",
          "The mask is not a low-byte mask — seven bits, not eight — so work out what the issued nonce leaves under that narrower mask before writing the head.",
          "Shift the digit sum four bits left, XOR the full nonce in, and print the tail lowercase with no padding, exactly as the routine's hex helper does.",
        ],
        guidewalk: [
          "Extract the digits from the device id and sum them.",
          "Mask the issued nonce to its lowest seven bits for the head's third field.",
          "Compute the tail: sum shifted left four bits, XOR the nonce, lowercase hex.",
          "Assemble id, sum, masked nonce and tail with dashes and reply the full value.",
        ],
        xp: 140,
        minutes: 35,
      },
      {
        id: "MOB-506-L4",
        idx: 4,
        title: "Capstone: One Engagement, Three Exhibits",
        brief: "Assemble the model, the farm run and the chained exploit into one headline metric for the debrief.",
        theory: [
          {
            type: "p",
            text: "The engagement closes the way it opened: with a model, a number and a story that survives review. Nordwind Mobility's rider platform 4.2 went through the full arc — threat model on paper, device farm for breadth, chained exploit for depth — and the debrief carries three exhibits, one from each stage. Your job in this capstone is the headline metric management actually reads: a single composite that says how much the platform loses per compromised device per hour, proven across the farm. Build it from the exhibits, chain them, and keep the OPSEC and evidence discipline that makes the number defensible.",
          },
          {
            type: "code",
            lang: "text",
            caption: "exhibit A — rider 4.2 asset inventory, threat-model excerpt",
            code: `id    asset                        exposure class   criticality
A-01  OAuth refresh token          none              critical
A-02  session cookie               backup            critical
A-03  driver profile cache         backup            critical
A-04  ride receipts                co-install        critical
A-05  push token                   backup            medium
A-06  device proof seed            reversing         critical
A-07  payment card cache           backup            critical
A-08  exported telemetry provider  co-install        high
A-09  driver license images        co-install        critical
A-10  deep-link admin state        backup            medium
A-11  keystore key alias           none              high
A-12  saved route payloads         co-install        critical`,
          },
          {
            type: "code",
            lang: "text",
            caption: "exhibit B — farm run 04, the chained exploit across eleven profiles",
            code: `profile               api  image                  root   chain reproduced
Pixel7a_API33_GA      33   google_apis            yes    yes
Pixel7a_API34_PS      34   google_apis_playstore  no     yes (gadget sideload)
Pixel8_API34_GA       34   google_apis            yes    yes
Pixel8Pro_API35_GA    35   google_apis            yes    no (vendor blob crash)
Wear_API34_GA         34   google_apis            yes    no (form factor)
Pixel8_API32_GA       32   google_apis            yes    yes
Pixel6_API30_GA       30   google_apis            yes    yes
Pixel6_API29_GA       29   google_apis            yes    no (art module mismatch)
Pixel4_API28_GA       28   google_apis            yes    yes
Nexus9_API27_GA       27   google_apis            yes    yes
Pixel8_API34_GA_ATD   34   google_apis (atd)      no     yes (gadget sideload)`,
          },
          {
            type: "code",
            lang: "text",
            caption: "exhibit C — staging enumeration under the forged device context",
            code: `$ seq 1 65 | while read i; do
    curl -s -o /dev/null -w "%{http_code}\\n" \\
      -H "X-Device-Id: NW-FLEET-881" \\
      -H "X-Device-Proof: <forged per lesson three>" \\
      "https://stg.api.nordwind-mobility.test/fleet/v2/telemetry?page=$i&size=40"
  done | uniq -c
     60 200
      5 429
# every 200 page carried 40 telemetry rows across mixed tenants
# the 429 body: {"error":"throttled","window":"hour","limit":60}`,
          },
          {
            type: "p",
            text: "The composite reads straight off the exhibits. The model exhibit counts the critical assets whose exposure class is device-local — co-install or backup — because those are the ones a single compromised handset or a single malicious neighbor reaches. The farm exhibit counts the profiles where the full chain reproduced, whatever image family carried it, because breadth is the claim the client tests. The backend exhibit prices the chain: forty rows per honored request, sixty requests per hour under the throttle, which is the per-device extraction ceiling. Three numbers, three exhibits, one headline.",
          },
          {
            type: "table",
            head: ["Exhibit", "Number it contributes", "Report line"],
            rows: [
              ["A — asset inventory", "critical assets in device-local exposure classes", "how much a single phone surrenders"],
              ["B — farm run", "profiles where the chain reproduced", "how broadly the chain holds across the matrix"],
              ["C — staging enumeration", "rows per request times requests per hour", "the per-device, per-hour extraction ceiling"],
            ],
          },
          {
            type: "list",
            items: [
              "one engagement identity: lab egress pinned to the engagement VPN at 10.20.30.0/24, no personal anything on farm devices",
              "staging-only impact work: forged contexts run against the staging tenant with synthetic device ids and an agreed request budget",
              "evidence discipline: every exhibit carries profile serials, timestamps and command lines; nothing is summarized without its raw line",
              "teardown: farm snapshots reverted, enrolled profiles stripped, forged device contexts invalidated with the client before the debrief",
            ],
          },
          {
            type: "callout",
            tone: "opsec",
            title: "The report is an OPSEC artifact too",
            text: "The debrief travels: screenshots carry status bars with real clocks, logcat carries other tenants' identifiers, and the composite metric carries the ceiling the client must now defend. Redact before you export, and hand the report over through the same channel the engagement used — never through a personal mail account that outlives it.",
          },
        ],
        task: {
          prompt: `Build the debrief's headline metric from the three exhibits in this lesson's theory: the number of critical assets whose exposure class is device-local (co-install or backup), the number of farm profiles where the full chain reproduced, and the per-device hourly extraction ceiling the staging backend allowed. Reply all three as one composite in the deck's brace format.`,
          format: "flag{a-b-c} — three plain integers, in exhibit order, joined by single dashes, lowercase, no spaces.",
          example: "flag{4-6-1200} (shape only — a different engagement's composite)",
        },
        answer: {
          type: "flag",
          accepted: ["flag{6-8-2400}"],
          explain:
            "Exhibit A holds six critical rows in the two device-local exposure classes: the session cookie, the driver profile cache, the ride receipts, the payment card cache, the license images and the saved route payloads. Exhibit B reproduces the chain on eight of its eleven profiles once the gadget-sideload wins are counted with the rooted ones. Exhibit C prices the ceiling at forty rows per honored request across sixty requests an hour. Joined in exhibit order, that is the composite the debrief leads with.",
        },
        hints: [
          "Compute the three numbers independently — one per exhibit — before composing anything.",
          "For the first number, keep only the critical rows and only the two exposure classes that a co-installed app or a backup extraction can touch.",
          "The ceiling is a multiplication: rows per page from the log's own comment, requests per hour from the throttle's own error body. Join the three results in the order the exhibits appear.",
        ],
        guidewalk: [
          "Filter exhibit A to critical rows with device-local exposure classes and count them.",
          "Walk exhibit B profile by profile and count every reproduced row, including the gadget sideloads.",
          "Multiply exhibit C's rows per request by its hourly request limit.",
          "Join the three integers with dashes inside the deck's brace format and reply it.",
        ],
        xp: 160,
        minutes: 45,
      },
    ],
    assessment: {
      title: "MOB-506 Certification Check",
      questions: [
        {
          q: "A run needs adb root on an emulator that still ships Google Play services. Which system image family fits?",
          options: [
            "google_apis_playstore — full store plus root",
            "google_apis — Play services without the store, root allowed",
            "AOSP default — root and Play services both included",
            "Any image at all, once -writable-system is passed at boot",
          ],
        },
        {
          q: "In the lab's scoring rubric, an asset's preconditions act as…",
          options: [
            "a multiplier on the exposure axis",
            "a two-point penalty per precondition subtracted from the score",
            "a cap on the impact axis",
            "a tiebreaker used only between equal scores",
          ],
        },
        {
          q: "Why does the forged device proof work against the backend?",
          options: [
            "The backend never validates the header at all",
            "The proof's recipe ships inside the app, so the operator can compute every value the app computes",
            "The nonce echo lets the operator replay captured proofs unchanged",
            "The backend accepts any proof whose tail happens to be valid hex",
          ],
        },
        {
          q: "Which practice belongs in a mobile engagement's OPSEC ledger?",
          options: [
            "Running the farm on the analyst's home network for realism",
            "Pinning farm egress to the engagement VPN and keeping personal accounts off lab devices",
            "Collecting full row dumps to make the impact section richer",
            "Reusing emulator snapshots across clients to save setup time",
          ],
        },
        {
          q: "In the capstone, the per-device hourly extraction ceiling was computed by multiplying…",
          options: [
            "profiles on the farm by rows per request",
            "rows returned per honored request by requests the throttle allows per hour",
            "critical assets by the reproduction rate",
            "requests sent by responses that returned status 200",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Playstore images refuse adb root and AOSP default images lack Play services — the google_apis family keeps services while allowing root, which is why it is the red-team default." },
        { idx: 1, why: "Score equals impact times exposure minus two per precondition: reachability that demands setup is reachability the rubric discounts." },
        { idx: 1, why: "Home-grown integrity schemes trust a secret embedded in a public binary — extract the routine, run it with your own inputs, and the forged context is indistinguishable from a real device." },
        { idx: 1, why: "Farm egress is your footprint and farm devices are evidence: isolated segments, engagement identities, bounded collection and clean teardown are the ledger entries." },
        { idx: 1, why: "Forty rows per page and sixty honored requests per hour give the ceiling the report defends — the throttle is part of the impact model, not an obstacle to it." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
