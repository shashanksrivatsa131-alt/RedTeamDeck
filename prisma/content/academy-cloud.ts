import type { CourseSeed } from "./types";

/**
 * Cloud & Container path — seed content (CLD-401 .. CLD-404).
 * Imported ONLY by prisma/seed.ts (server-side seeding).
 * These files must NEVER be imported by app code — that would leak answers into the client bundle.
 */
export const CLOUD_COURSES: CourseSeed[] = [
  {
    slug: "CLD-401",
    code: "CLD-401",
    title: "Cloud Attacks: AWS & Azure",
    level: "medium",
    summary:
      "How cloud identities actually break: the IAM model on AWS and Azure, where credentials leak, and which over-granted verbs chain into account takeover — read like an attacker, fixed like a defender.",
    hours: 5,
    lessons: [
      {
        id: "CLD-401-L1",
        idx: 1,
        title: "Principals, Policies, and Trust",
        brief: "Classify cloud principals by credential model and trust relationships.",
        theory: [
          {
            type: "p",
            text: "Every authorization decision a cloud provider makes compresses into one sentence: **may this principal take this action on that resource under these conditions?** Authentication answers *who are you* — a credential problem. Authorization answers *what may you do* — a policy-document problem. In every major cloud the identity plane is the crown jewel: whoever controls it can read every bucket, spin up every workload, and rewrite every audit trail. Offense against a cloud estate is therefore IAM work first and workload work second.",
          },
          {
            type: "p",
            text: "In AWS the primitives are **users**, **groups**, **roles** and **policies**. A user is a static identity with permanent material — a console password, long-lived access keys — that survives until a human rotates it. A role is an *assumable* identity that holds no permanent credential at all: an actor that satisfies the role's **trust policy** calls the Security Token Service, receives a time-boxed credential set, and works as the role until it expires. Identity-based policies attach to principals; resource-based policies attach to the resource itself (an S3 bucket policy is the classic example) and name the principals they trust.",
          },
          {
            type: "p",
            text: "Azure's translation layer maps almost one-to-one. Microsoft Entra ID **users** authenticate with passwords and MFA; **service principals** are application identities holding client secrets or certificates; **managed identities** are Entra identities welded to a resource — a VM's system-assigned identity fetches short-lived tokens over the instance metadata endpoint with no secret stored anywhere. Azure RBAC then assigns **role definitions** at nested scopes — management group, subscription, resource group, resource — so privilege is a function of *where* the assignment lives, not just *what* it says.",
          },
          {
            type: "table",
            head: ["AWS construct", "Azure counterpart", "Credential model"],
            rows: [
              ["IAM user with access keys", "Service principal with client secret", "Long-lived, static until rotated"],
              ["IAM role + trust policy", "Managed identity", "Short-lived, provider-issued tokens"],
              ["STS AssumeRole call", "MSAL token acquisition", "Time-boxed session"],
              ["Identity policy JSON", "Role assignment at a scope", "What you may do"],
              ["Access key (AKIA-style)", "Client secret value", "Steal once, reuse until rotated"],
            ],
          },
          {
            type: "code",
            lang: "json",
            caption: "A trust policy — the part of a role that decides who may become it",
            code: `{
  "Version": "2012-10-17",
  "Statement": {
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::222233334444:root" },
    "Action": "sts:AssumeRole",
    "Condition": { "Bool": { "aws:MultiFactorAuthPresent": "true" } }
  }
}`,
          },
          {
            type: "p",
            text: "Policy evaluation has a strict order that no amount of Allow can bend: an explicit **Deny** in any applicable statement wins, then any matching Allow, then the implicit default deny. Wildcards (`*`) and their negative forms (`NotAction`, `NotResource`) make accidental breadth easy — a `NotAction` covering everything-except-one-verb is how six-month audit remediations start. Conditions narrow grants (MFA present, source IP, tag values) and are the cheapest hardening any estate can buy.",
          },
          {
            type: "list",
            items: [
              "Find the principal — who does this document speak for?",
              "Enumerate the verbs — what can they do?",
              "Enumerate the resources — where can they do it?",
              "Read the conditions — under what circumstances?",
              "Hunt wildcards — one asterisk is a scoping decision forever.",
            ],
          },
        ],
        task: {
          prompt:
            "An inventory of a synthetic estate lists six principals: (i) IAM user `backup-operator`, holding two long-lived access keys; (ii) IAM role `deploy`, whose trust policy names an external account root as its trusted principal; (iii) an Azure VM's system-assigned managed identity, whose application requests tokens from the metadata endpoint; (iv) IAM user `ci-runner`, with a console password behind MFA; (v) IAM role `audit`, assumable through the corporate identity provider via federation; (vi) an Azure workload-identity federation subject that exchanges repository claims for tokens and stores no secret anywhere. Classify each principal by credential model: how many of the six authenticate with rotating, short-lived tokens rather than stealable static material? Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the tally were 7",
        },
        answer: {
          type: "input",
          accepted: ["four"],
          explain:
            "The deploy and audit roles, the managed identity, and the federation subject all operate on provider-issued expiring tokens — the role pair through STS-style assumption, the managed identity over the metadata endpoint, the federation subject via claim exchange. Only backup-operator's key pair and ci-runner's password are permanent material an intruder could steal once and reuse indefinitely, so the token-based count lands on four.",
        },
        hints: [
          "Classify every inventory row by credential lifetime before you attempt any count: static material or expiring tokens.",
          "IAM users hold permanent key material, while roles, managed identities and federated subjects request provider-issued tokens.",
          "The MFA on one user does not convert its password into a rotating credential — lifetime, not strength, decides the class.",
        ],
        guidewalk: [
          "Split the inventory rows into static-material holders and token requesters.",
          "Mark the role pair, the managed identity and the federation subject as token-based.",
          "Tally the token-based rows and spell the total out as a word.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "CLD-401-L2",
        idx: 2,
        title: "Where Cloud Credentials Leak",
        brief: "Score credential artifacts by lifetime and predict which survive unattended.",
        theory: [
          {
            type: "p",
            text: "Cloud credentials split into a pair of theft models. **Static material** — AWS long-lived access keys, Azure client secrets, PEM private keys — works identically the day it is stolen and a year later, until a defender rotates it. **Ephemeral material** — STS session credentials, managed-identity tokens, OIDC-exchanged tokens — carries an expiration and dies on its own. Every credential-hygiene decision, from repo scanning to role design, reduces to pushing an estate out of the first model and into the second.",
          },
          {
            type: "list",
            items: [
              "Git repositories and their full history — deletion never unpublishes a commit",
              "CI job definitions, variable stores, and masked-but-real log output",
              "Instance metadata endpoints, readable by any code that runs on the host",
              "Dotfiles on jump boxes — credentials files, kubeconfigs, shell histories",
              "Tickets, wikis, screenshots, and incident attachments nobody indexed.",
            ],
          },
          {
            type: "p",
            text: "Both major clouds expose an instance metadata endpoint at the same link-local address, `169.254.169.254`. On AWS the path `/latest/meta-data/iam/security-credentials/<role-name>` returns the instance role's current session credentials; the only thing standing between a web application's SSRF and a cloud takeover is often one unauthenticated GET. **IMDSv2** raises the bar: the client must first PUT a token request, and the service enforces a network hop count — the default of one allowed hop means a request arriving from a sibling container on the same host has already spent its hop and never reaches the service. Azure's equivalent demands a `Metadata: true` header, which naive SSRF payloads forget to send.",
          },
          {
            type: "code",
            lang: "http",
            caption: "What an SSRF actually receives (synthetic values)",
            code: `GET http://169.254.169.254/latest/meta-data/iam/security-credentials/lab-instance-role
{"AccessKeyId":"ASIA2SYNTHLABEXAMPLE",
 "SecretAccessKey":"…",
 "Token":"…",
 "Expiration":"2025-06-01T10:42:00Z"}`,
          },
          {
            type: "table",
            head: ["Source", "Typical lifetime", "Meaning for an intruder"],
            rows: [
              ["Repo-committed access key", "Until rotated", "Permanent takeover window"],
              ["Instance role session", "Hours, auto-refreshed on the host", "Dead soon unless the SSRF is re-run"],
              ["OIDC / workload token", "Minutes to an hour", "Single use per pipeline"],
              ["Console session with MFA", "Hours", "Interactive only"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The defensive framing",
            text: "Secrets scanners in pre-commit hooks and CI, anomaly alerts on key usage from new ASNs, and a rehearsed emergency-rotation runbook. The blue-team goal is the same observation the red team makes: static material is the only material worth stealing.",
          },
        ],
        task: {
          prompt:
            "During a tabletop on a synthetic estate you log four credential artifacts an intruder has collected: (1) an AWS long-lived access key pair for IAM user `backup-operator`, pulled from a public repository's history; (2) session credentials for an EC2 instance's role, harvested through an SSRF against the metadata endpoint; (3) an access token of roughly one-hour validity, issued to a workload-identity federation subject and printed in a CI job log; (4) an Azure service-principal client secret lifted from a disk image, valid until rotated. Nobody revokes anything, and the intruder takes no further action at all. How many of the artifacts still function a month later? Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["two"],
          explain:
            "The static pair survives untouched: the repo-committed access key and the client secret both persist until a human rotates them. The metadata-harvested role session expires within hours — the host refreshes its own copies, but the intruder's stolen copy is stale — and the one-hour CI token is long dead. That leaves the survivors at two.",
        },
        hints: [
          "For every artifact ask what the credential's lifetime is, and who is responsible for refreshing it.",
          "Token-shaped material with a short expiry dies unattended; key material persists until a defender rotates it.",
          "The instance role refreshes its own credentials several times a day, and the printed CI token is single-hour class — neither survives without further action.",
        ],
        guidewalk: [
          "Label each artifact with its expected lifetime.",
          "Mark static key material as month-survivors and token material as expired.",
          "Remember the metadata-harvested role credentials refresh only for agents on the host — the intruder holds a stale copy.",
          "Tally the survivors and spell the total out.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "CLD-401-L3",
        idx: 3,
        title: "Privilege-Escalation Verb Chains",
        brief: "Lay a policy against the escalation matrix and count the doors that close.",
        theory: [
          {
            type: "p",
            text: "IAM privilege escalation is rarely a single magic verb — it is a **chain**: one over-granted verb plus one reachable target. The community-maintained escalation matrices for AWS and Azure catalogue exactly these chains, and an auditor's working habit is to lay any policy against the matrix and ask *which chains close with what I already hold?* The verbs sort into classes: **self-sufficient doors** that need nothing but your own principal's facts, and **partner verbs** whose chain only completes if a second grant or an external fact is already in place.",
          },
          {
            type: "table",
            head: ["Grant", "Class", "Chain it completes"],
            rows: [
              ["iam:CreatePolicyVersion", "Self-sufficient", "Rewrite a policy attached to your own principal — grant yourself everything"],
              ["iam:CreateAccessKey", "Self-sufficient", "Mint long-lived key material for any user, including admins"],
              ["iam:AddUserToGroup", "Self-sufficient", "Drop your own user into an admin group"],
              ["iam:PassRole + ec2:RunInstances", "Partner pair", "Launch a workload wearing a privileged role's credentials"],
              ["iam:UpdateAssumeRolePolicy + sts:AssumeRole", "Partner pair", "Re-point a role's trust at your principal, then assume it"],
              ["lambda:CreateFunction + iam:PassRole", "Partner pair", "Run your code under a privileged role"],
            ],
          },
          {
            type: "p",
            text: "Azure's equivalents live in the RBAC plane: holding role-assignment write at a broad scope lets you grant yourself Owner; consenting an app registration with Graph permissions mints a persistent identity that outlives passwords; control over any resource that carries a managed identity gives you that identity's tokens on demand. The chain logic is identical — a write verb aimed at a privilege-holding target. Both clouds also log every one of these verbs, which is why mature defenders build per-principal verb baselines.",
          },
          {
            type: "code",
            lang: "json",
            caption: "One partner verb alone — a famous chain with no way to close it here",
            code: `{
  "Sid": "LooksInnocent",
  "Effect": "Allow",
  "Action": ["iam:PassRole"],
  "Resource": "arn:aws:iam::222233334444:role/*"
}`,
          },
          {
            type: "p",
            text: "Chains break at guards. A **permissions boundary** caps even a wildcard grant; an SCP caps the whole account; conditions — MFA, source IP, session tags — can make the partner verb unusable at the moment of truth. Treat the matrix as a hypothesis generator: every candidate chain still has to survive the boundary check before it counts, and the report should say which guard saved you and which one is missing.",
          },
          {
            type: "list",
            items: [
              "Dump the principal's effective policies — attached, group-inherited, resource-delegated",
              "Lay every verb against the escalation matrix",
              "For partner verbs, hunt the partner grant in the same policy set",
              "Check boundaries, SCPs and conditions that would break each chain",
              "Prove what survives with a policy simulator, not an assumption.",
            ],
          },
        ],
        task: {
          prompt:
            "The synthetic user `svc-reporting` holds exactly this one policy:\n\n```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    { \"Sid\": \"ReadReports\", \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:ListBucket\"],\n      \"Resource\": [\"arn:aws:s3:::corp-lab-reports\", \"arn:aws:s3:::corp-lab-reports/*\"] },\n    { \"Sid\": \"Housekeeping\", \"Effect\": \"Allow\",\n      \"Action\": [\"iam:ListRoles\", \"iam:PassRole\", \"iam:CreatePolicyVersion\",\n                 \"iam:CreateAccessKey\", \"iam:AddUserToGroup\",\n                 \"ec2:DescribeInstances\", \"sts:AssumeRole\"],\n      \"Resource\": \"*\" }\n  ]\n}\n```\n\nLay the verbs against the lesson's escalation matrix and count the **self-sufficient doors** only — grants whose chain completes with this policy alone plus facts about your own principal. A partner verb whose partner grant is absent must not be counted, and reconnaissance verbs are never doors. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["three"],
          explain:
            "CreatePolicyVersion rewrites a policy attached to your own user, CreateAccessKey mints permanent keys for any user including privileged ones, and AddUserToGroup self-joins an admin group — each closes with no partner grant. PassRole's famous chain needs a launch verb this policy never grants, AssumeRole needs a role that already trusts you, and the listing/describe verbs are reconnaissance — so the self-sufficient door count is three.",
        },
        hints: [
          "Lay the policy's verbs against the matrix and ask which chains close using only what is present in this document.",
          "Listing and describing verbs are reconnaissance, not doors; a door needs no missing partner verb to finish.",
          "One pass-style verb in the policy has no launch or create partner anywhere in the document, so its famous chain never completes.",
        ],
        guidewalk: [
          "List every verb in both statements.",
          "Strike the read-only recon verbs — they open no doors.",
          "For each remaining verb, check the matrix chain and whether the partner verb exists in this policy.",
          "Count only the verbs whose chains complete, and spell the total.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "CLD-401-L4",
        idx: 4,
        title: "Capstone: Least Privilege, Attacker's Eye",
        brief: "Run the least-privilege diff on a real policy and expose the excess grants.",
        theory: [
          {
            type: "p",
            text: "The capstone habit is the **least-privilege diff**: write the job card first — the exact verbs the workload needs against the exact resources it touches — then reduce the attached policy to that set and treat every leftover grant as either sloppiness or an escalation primitive waiting for a partner. The same diff answers both questions the client cares about: what to remove for hygiene, and what an attacker would chain if it stays.",
          },
          {
            type: "code",
            lang: "json",
            caption: "A job card expressed as policy — nothing more",
            code: `{
  "Version": "2012-10-17",
  "Statement": {
    "Sid": "MetricsReadOnly",
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": ["arn:aws:s3:::corp-lab-metrics", "arn:aws:s3:::corp-lab-metrics/*"]
  }
}`,
          },
          {
            type: "p",
            text: "Reading the same document as an attacker inverts the diff: every leftover grant is an opportunity. Recon verbs tell you what the estate looks like; partner verbs announce which chain is one grant away from closing; wildcard resources convert narrow escalations into account-wide ones. The report should name the chain, not just the verb — “PassRole plus instance launch on wildcard role resources” is a finding; “excess PassRole” is trivia.",
          },
          {
            type: "table",
            head: ["Job card line", "Verbs it justifies"],
            rows: [
              ["Read objects from one bucket", "s3:GetObject"],
              ["Browse the bucket by prefix", "s3:ListBucket"],
              ["Write reports to one prefix", "s3:PutObject scoped to that prefix"],
              ["Nothing else stated", "Nothing else granted — no IAM, EC2, logs or STS verbs"],
            ],
          },
          {
            type: "list",
            items: [
              "Policy simulator: test every verb × resource pair, allowed and denied",
              "Access advisor: last-used timestamps expose dead grants",
              "CI policy linting: fail builds on wildcard resources or IAM verbs in app policies",
              "Post-deploy trail review: what did the workload actually call?",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Least privilege is a detection multiplier",
            text: "The smaller the policy, the tighter the anomaly baseline — every surprise call becomes a signal instead of noise. Hygiene and detection engineering are the same work.",
          },
        ],
        task: {
          prompt:
            "Job card for workload `metrics-agent` in the synthetic account: read objects from one bucket, including browsing it by prefix, and do nothing else. The attached policy reads:\n\n```json\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    { \"Sid\": \"ReadMetrics\", \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:ListBucket\"],\n      \"Resource\": [\"arn:aws:s3:::corp-lab-metrics\", \"arn:aws:s3:::corp-lab-metrics/*\"] },\n    { \"Sid\": \"PlatformOps\", \"Effect\": \"Allow\",\n      \"Action\": [\"iam:ListRoles\", \"iam:PassRole\", \"ec2:RunInstances\",\n                 \"logs:CreateLogGroup\", \"sts:AssumeRole\"],\n      \"Resource\": \"*\" }\n  ]\n}\n```\n\nRun the least-privilege diff: how many granted actions are excess — removable with the job still fully functional? Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["five"],
          explain:
            "The read pair is the whole card. Role listing, the pass verb, instance launches, log-group creation and role assumption are all beyond it — and the pass verb sitting next to instance launch on wildcard resources is the classic instance-profile chain the diff just uncovered. The excess tally is five.",
        },
        hints: [
          "Write the job card as its own minimal verb list, then diff the policy against it action by action.",
          "Prefix browsing and object reads justify only the S3 pair; every IAM, EC2, logs and STS verb is beyond the card.",
          "Include the reconnaissance verb and the log verb in your tally — excess means anything the card never asked for, not merely dangerous verbs.",
        ],
        guidewalk: [
          "Translate the job card into the minimal verb list.",
          "Mark every action in the policy as required or beyond the card.",
          "Count the beyond-the-card actions, including the harmless-looking ones.",
          "Spell the count out as an English word.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "CLD-401 Certification Check",
      questions: [
        {
          q: "What property distinguishes an IAM role from an IAM user?",
          options: [
            "It authenticates with a password",
            "It is assumed and receives temporary credentials",
            "It can be attached directly to an S3 bucket",
            "It cannot be referenced in a policy",
          ],
        },
        {
          q: "Which pair of granted actions completes the classic instance-profile escalation chain?",
          options: [
            "s3:GetObject with s3:ListBucket",
            "iam:ListRoles with ec2:DescribeInstances",
            "iam:PassRole with ec2:RunInstances",
            "sts:AssumeRole with iam:ListRoles",
          ],
        },
        {
          q: "IMDSv2 raises the bar against SSRF-driven credential theft mainly by:",
          options: [
            "Requiring a PUT-issued token and limiting the allowed network hop count",
            "Encrypting the metadata payload at rest",
            "Hiding the role name from the endpoint",
            "Rotating the role's key material once per day",
          ],
        },
        {
          q: "In IAM policy evaluation, an explicit Deny in any applicable statement:",
          options: [
            "Is overridden by any matching Allow",
            "Is overridden by the resource policy",
            "Loses only when the scope is narrower",
            "Wins over every Allow in the evaluation",
          ],
        },
        {
          q: "An Azure managed identity on a VM authenticates by:",
          options: [
            "Storing a client secret on disk",
            "Requesting short-lived tokens from the instance metadata endpoint",
            "Inheriting the operator's console session",
            "Sharing the VM's SSH host key",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Roles are assumable identities that draw temporary, expiring credentials through the token service — users hold permanent material." },
        { idx: 2, why: "PassRole hands a privileged role to a workload at launch; RunInstances is the partner verb that wears it. Together they inherit whatever the role can do." },
        { idx: 0, why: "The token-first flow plus the single-hop limit keeps requests from containers and redirected paths from ever reaching the credential endpoint." },
        { idx: 3, why: "Evaluation order is explicit Deny, then Allow, then implicit deny — no grant outranks a deny." },
        { idx: 1, why: "The identity has no secret at all; the VM's code asks the metadata endpoint for short-lived tokens when needed." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "CLD-402",
    code: "CLD-402",
    title: "Container & Docker Attacks",
    level: "medium",
    summary:
      "Container internals and their edges: namespaces, cgroups and image layers; registry and image supply-chain abuse; and the escape paths that runtime flags hand an attacker.",
    hours: 5,
    lessons: [
      {
        id: "CLD-402-L1",
        idx: 1,
        title: "Kernel Isolation Primitives",
        brief: "Map docker run overrides to the namespace walls they remove.",
        theory: [
          {
            type: "p",
            text: "A container is not a virtual machine — it is a set of processes the Linux kernel has been asked to *lie to*. The lie has three layers: **namespaces** control what the processes can see (their process tree, their interfaces, their mounts), **cgroups** control what they can consume (CPU, memory, process count), and the capability/seccomp/AppArmor stack controls what root is allowed to do once inside. There is exactly one kernel, and a kernel-mode escape from any container lands with host root — which is why container isolation is only ever as strong as the flags the operator typed.",
          },
          {
            type: "list",
            items: [
              "PID — the process tree the container can see and signal",
              "NET — its own interfaces, routes, and port space",
              "MNT — its private mount table and root filesystem",
              "UTS — its own hostname",
              "IPC — its own shared-memory objects and message queues",
              "USER — a uid/gid map, optionally remapping root to nobody",
              "CGROUP — a cgroup tree view scoped to the container.",
            ],
          },
          {
            type: "p",
            text: "Root inside a default container is deliberately crippled: the default capability set drops `CAP_SYS_ADMIN`, `CAP_SYS_PTRACE` and friends, and the default seccomp profile blocks a few dozen syscalls outright. Cgroups ration resources — including the number of processes, which doubles as fork-bomb defense. What a container *does* have in abundance is the kernel's full syscall surface, shared with the host: that shared surface is the escape calculus an attacker runs first.",
          },
          {
            type: "p",
            text: "An image is an ordered pile of **layers**, each a tarball of filesystem deltas, content-addressed by digest and presented as one rootfs via a union mount. Tags are mutable pointers — `:2.1` today is not `:2.1` next week — while digests are permanent. A registry serves those layers to anyone who asks, so every pull is a trust decision about someone else's filesystem: the base image's author, every layer author since, and whoever controls the tag right now.",
          },
          {
            type: "code",
            lang: "dockerfile",
            caption: "Layers accumulate; nothing inside an earlier layer is ever rewritten",
            code: `FROM registry.synth.example/base:2.0   # base rootfs layer + config layer
COPY app.conf /etc/app/app.conf        # a new layer: plain bytes
RUN ./manage.sh compile               # another layer: deltas only`,
          },
          {
            type: "table",
            head: ["docker run override", "Wall it removes", "What the container gains"],
            rows: [
              ["--network host", "NET", "The host's interfaces and port space"],
              ["--pid host", "PID", "The host's process table"],
              ["--ipc host", "IPC", "The host's shared-memory objects"],
              ["--userns host", "USER", "The host's uid map — root means root"],
              ["--privileged", "every wall at once", "All capabilities, host devices, seccomp off"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Audit order of operations",
            text: "Read the run flags before reading the application — the flags are the fastest privilege statement on the host, and most escapes live there, not in the app.",
          },
        ],
        task: {
          prompt:
            "A lab host starts a container with this command line: `docker run --network=host --pid=host --ipc=host --userns=host -v /data:/data registry.synth.example/toolbox:3.2`. The lesson's isolation model counts five standard namespace walls a default run erects — the process tree, the interfaces, the shared-memory queue, the uid map, and the hostname domain. Count how many of those walls this command removes. The volume flag is not a namespace decision, and the hostname wall is untouched here. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the tally were 7",
        },
        answer: {
          type: "input",
          accepted: ["four"],
          explain:
            "The host-namespace flags remove the interface wall, the process-tree wall, the shared-memory wall and the uid-map wall — the container now sees the host's processes, ports, IPC objects and root identity. Only the hostname wall survives untouched, and the volume flag belongs to mounts, not namespaces. The removed-wall tally is four.",
        },
        hints: [
          "Map each override flag to the wall it removes using the isolation model's table.",
          "The interface flag, the process-tree flag, the shared-memory flag and the uid-map flag each remove one wall.",
          "The hostname namespace has no matching flag on this line, and the volume flag belongs to mounts, not namespaces.",
        ],
        guidewalk: [
          "List the override flags on the command line.",
          "Match each to a wall: interfaces, process tree, shared memory, uid map.",
          "Confirm the hostname wall has no flag here and the volume is not a wall.",
          "Tally the removed walls and spell the total.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "CLD-402-L2",
        idx: 2,
        title: "Image & Registry Attack Surface",
        brief: "Audit image references for typosquats and mutable-resolution risk.",
        theory: [
          {
            type: "p",
            text: "Images are someone else's code that your cluster executes with your credentials. The supply-chain decision points are few and every one of them is attackable: which base image you start from, how the reference resolves — tag or digest — from which registry, with what build inputs, and carrying what secrets in its layers. Defenses exist for each point, and the audit is simply walking the list in order.",
          },
          {
            type: "list",
            items: [
              "Typosquatted names — misspellings of popular images that resolve to attacker-registered entries",
              "Lookalike registries — hostnames one character off a trusted mirror",
              "Tag repointing — a mutable tag silently re-aimed at poisoned content",
              "Poisoned base layers — malicious deltas pushed over a trusted name",
              "Secrets baked into layers — key material that survives every “removal” step",
              "Multi-stage leaks — build-time material copied into the final stage by mistake.",
            ],
          },
          {
            type: "p",
            text: "Dockerfile secrets are a layer-semantics failure, not a permissions failure. `COPY secret.env` writes bytes into a layer; a later `RUN rm` only adds a whiteout marker in a *new* layer — the original bytes remain in the pushed image, and a save-plus-tar walk recovers them in seconds. `ARG` values are recorded in image history where any puller can read them. The fix is build-time secret mounts that never touch a layer at all.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The audit that finds “deleted” material",
            code: `docker save registry.synth.example/reporter:9 -o img.tar
tar -xf img.tar            # one directory per layer
# walk the layer tarballs, locate the whiteout, extract the covered file`,
          },
          {
            type: "table",
            head: ["Reference style", "Mutability", "Supply-chain meaning"],
            rows: [
              ["Tag (redis:7)", "Mutable pointer", "Content can change between builds with no edit"],
              ["Digest (redis@sha256:…)", "Immutable", "The bits you audited are the bits you run"],
              ["latest", "Mutable and drifting", "The worst of both worlds"],
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Recon symmetry",
            text: "Enumerating a registry catalog, pulling anonymously, and reading image history is cheap — most organizations publish far more about their images than they believe. The same three commands are the attacker's first five minutes.",
          },
        ],
        task: {
          prompt:
            "A build file for a synthetic lab references these images, all typed by hand and never copy-pasted from vendor docs: `posgres:15`, `nginx:1.25`, `rediis:7-alpine`, `rabbitmq:3-management`, `memcached:1.6`. Apply the lesson's typosquat audit — names that are misspellings of well-known upstream projects resolve to attacker-claimable registry entries rather than the real projects. How many of the references are typosquats? Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["two"],
          explain:
            "The database name is missing its second letter and the cache name carries a doubled vowel — both fail a letter-by-letter comparison against the canonical upstream spellings, and both names are registrable by anyone on a public registry. The remaining references spell their projects correctly and resolve to the real upstreams. The typosquat tally is two.",
        },
        hints: [
          "Set the canonical upstream spelling of each project beside the build reference and compare letter by letter.",
          "Correctly spelled names resolve to the real projects; misspellings resolve to registry entries anyone can register.",
          "The database and the cache names are each off by a single letter — the squatter's classic registration.",
        ],
        guidewalk: [
          "Write out the canonical spelling of each well-known project.",
          "Diff every build reference against the canonical form.",
          "Mark each misspelled reference as squatter-claimable.",
          "Count the misspellings and spell the total.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "CLD-402-L3",
        idx: 3,
        title: "Escape Paths from a Container",
        brief: "Fire the five-family escape checklist against a runtime config.",
        theory: [
          {
            type: "p",
            text: "Container escapes are not exploits by default — they are **permissions you were handed**. Every escape path in this lesson is a flag or a mount the operator set, and the auditor's job is to spot the strongest one in the runtime configuration, because it defines the host's real security boundary. Where an operator set nothing dangerous, the boundary is the kernel — and that is the only case where a genuine kernel exploit becomes the story.",
          },
          {
            type: "table",
            head: ["Signal in runtime config", "What it hands over"],
            rows: [
              ["Privileged: true", "Every capability, host devices, seccomp effectively off — near host root"],
              ["Engine socket in the binds list", "The full engine API — one request mints a privileged sibling"],
              ["Host path in the binds list (/, /proc, /sys, /dev)", "Host filesystem or kernel state, read-write"],
              ["CapAdd: SYS_ADMIN", "Mounts, filesystem tricks, cgroup release-agent manipulation"],
              ["pid mode set to host plus SYS_PTRACE", "Visibility and injection into host processes"],
            ],
          },
          {
            type: "p",
            text: "The canonical walk through the engine API: any HTTP client that can reach the UNIX socket the engine listens on — curl with `--unix-socket`, or the CLI pointed at it — creates a new container with the privileged flag set and the host root bind-mounted, starts it, and executes a shell inside it. No vulnerability is involved at any step: that endpoint *is* root on the host, wrapped in a file descriptor the operator mounted into your container.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "Create and start the sibling — then exec into it",
            code: `curl --unix-socket /var/run/docker.sock \\
  -X POST http://localhost/containers/create?name=lab-esc \\
  -d '{"Image":"registry.synth.example/toolbox:2.1",
       "HostConfig":{"Privileged":true,"Binds":["/:/hostRoot"]}}'
curl --unix-socket /var/run/docker.sock \\
  -X POST http://localhost/containers/lab-esc/start`,
          },
          {
            type: "list",
            items: [
              "Privileged state — the flag in the runtime config",
              "Engine socket exposure — the engine API path in the binds",
              "Host path exposure — any host directory in the binds",
              "Dangerous capabilities — the add list, SYS_ADMIN and SYS_PTRACE in particular",
              "Process-tree sharing — host pid semantics in the mode field.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Defense mirrors offense",
            text: "Drop all capabilities and add none back by default, never bind the engine API endpoint into a container, run rootless mode where the platform allows, and treat any host-path bind as a named, reviewed exception.",
          },
        ],
        task: {
          prompt:
            "A lab host runs the container described by this `docker inspect` excerpt:\n\n```json\n{\n  \"HostConfig\": {\n    \"Privileged\": false,\n    \"Binds\": [\n      \"/var/run/docker.sock:/var/run/docker.sock\",\n      \"/etc:/hostetc:rw\"\n    ],\n    \"CapAdd\": [\"SYS_ADMIN\"],\n    \"PidMode\": \"\"\n  }\n}\n```\n\nThe lesson's audit checklist has exactly five signal families — privileged state, engine socket exposure in the binds, host path exposure in the binds, dangerous added capabilities, and process-tree sharing. Count how many of the five families fire on this excerpt. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["three"],
          explain:
            "The binds list fires the engine-API family with the socket path and the host-path family with the /etc mount; the capability add fires the dangerous-capability family with the mount-and-cgroup power. Privileged state stays false and the process-tree mode is empty, so those families stay quiet — the firing tally is three.",
        },
        hints: [
          "Run the audit checklist family by family against every field in the excerpt.",
          "One bind hands over the engine API, another hands over host configuration files, and the added capability is the classic mount-class power.",
          "Only the privileged flag and the process-tree mode stay silent here — every other family has a matching signal.",
        ],
        guidewalk: [
          "Read each HostConfig field against the checklist families.",
          "Resolve the binds list into engine-API exposure plus host-path exposure.",
          "Treat the capability add as the mount-and-cgroup power family.",
          "Note the flags that do not fire, then count the families that do and spell the total.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "CLD-402-L4",
        idx: 4,
        title: "Capstone: Read the Runtime, Name the Vector",
        brief: "Read a docker inspect excerpt and name the firing escape vector.",
        theory: [
          {
            type: "p",
            text: "Given any runtime configuration, the capstone habit is **enumerate, rank, name**: enumerate every escape-relevant signal in the excerpt, rank them by *directness* — how much machinery stands between the signal and a root shell on the host — and name the vector class precisely, in the vocabulary the audit table already uses. The class name is what makes the finding actionable: each class maps to exactly one canonical remediation, so the report writes its own fix and the platform team can apply it without a meeting.",
          },
          {
            type: "table",
            head: ["Rank", "Signal", "Cost to host root"],
            rows: [
              ["Most direct", "Host root in the binds", "chroot into the mount — no exploit, no second container"],
              ["Direct", "Engine API endpoint in the binds", "One request creates a privileged sibling, then exec"],
              ["Powerful but noisy", "Privileged state", "All capabilities and devices — technique-dependent"],
              ["Technique-dependent", "Capability adds, pid sharing", "Mount tricks, ptrace, kernel-adjacent work"],
            ],
          },
          {
            type: "p",
            text: "Naming discipline in the report: name the *class*, quote the *signal*, and state the *cost* — “engine API endpoint bound: one request to a privileged sibling” reads as an emergency, while “some risky mounts” reads as an opinion. When two signals tie in directness, report both — but the headline answer is always the single family that yields host-level control with the least machinery, because that is the one the adversary will actually take.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The inverse of every escape signal",
            code: `docker run --read-only --cap-drop=ALL --security-opt=no-new-privileges \\
  --tmpfs /tmp --user 1000:1000 registry.synth.example/app:2.1`,
          },
          {
            type: "list",
            items: [
              "Privileged state — the master switch",
              "Engine API exposure — the daemon's control endpoint in the binds",
              "Host path exposure — host directories in the binds",
              "Dangerous capabilities — the add list",
              "Process-tree sharing — host pid semantics.",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Why the name matters",
            text: "Every family name in this course maps to one remediation the platform team can apply without debate — that is the difference between a finding and a complaint.",
          },
        ],
        task: {
          prompt:
            "A lab host runs the container described by this `docker inspect` excerpt:\n\n```json\n{\n  \"Id\": \"c31ab77e42d1f7a2\",\n  \"Config\": {\n    \"Image\": \"registry.synth.example/ops/toolbox:2.1\",\n    \"User\": \"root\",\n    \"Tty\": true\n  },\n  \"HostConfig\": {\n    \"Privileged\": false,\n    \"PidMode\": \"\",\n    \"NetworkMode\": \"bridge\",\n    \"CapAdd\": [],\n    \"Binds\": [\n      \"/var/run/docker.sock:/var/run/docker.sock\"\n    ]\n  }\n}\n```\n\nThe course's audit checklist finds exactly one escape-relevant family firing in this runtime configuration — read every field against the five families and identify which one. Reply with that family's name exactly as the course's audit table writes it, in WORD WORD form, lowercase, with no file paths or extensions.",
          format: "The family name, exactly as the audit table writes it.",
          example: "if the firing family had been the all-capabilities flag you would reply privileged state",
        },
        answer: {
          type: "input",
          accepted: ["engine socket", "docker socket", "socket mount"],
          explain:
            "The only escape-relevant signal is the bind of /var/run/docker.sock — the engine API endpoint — into the container, which is the engine socket family. Any client reaching that endpoint can request a privileged sibling container with the host root mounted and step into it: one API call to host-level control, no exploit involved. Every other family stays silent in this excerpt.",
        },
        hints: [
          "Walk the five families across every field of the excerpt, flag by flag and bind by bind.",
          "Only the binds list carries a signal — and the path inside it is the endpoint the engine itself listens on.",
          "The family that fires is the one the audit table names after the engine's API object, in its second row.",
        ],
        guidewalk: [
          "Check privileged state, the process-tree mode, and the capability list — all quiet here.",
          "Read the binds entries and ask who owns each path on the host.",
          "Match the firing signal to its family row in the audit table.",
          "Reply with the family name as the table writes it, in exactly the two words.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "CLD-402 Certification Check",
      questions: [
        {
          q: "Container isolation on Linux comes from:",
          options: [
            "A dedicated kernel per container",
            "Namespaces, cgroups and a capability/seccomp filter set on a shared kernel",
            "Full disk images per container",
            "Hardware-enforced memory partitions",
          ],
        },
        {
          q: "Why does `RUN rm /app/secret.env` fail to scrub the image?",
          options: [
            "The rm executes in a later layer and only adds a whiteout; the original layer keeps its bytes",
            "rm cannot touch files created by COPY",
            "Docker compresses layers and loses deletions",
            "rm runs before COPY in every build",
          ],
        },
        {
          q: "Mounting the engine's UNIX socket into a container is equivalent to handing over:",
          options: [
            "read-only access to build logs",
            "a port on the container bridge",
            "the host's kernel log",
            "the engine's full API — enough to create a privileged sibling container",
          ],
        },
        {
          q: "Pinning an image by digest instead of tag removes which risk?",
          options: [
            "CVEs in the base image",
            "A mutable tag being re-pointed to different content between builds",
            "Registry bandwidth costs",
            "Layer count growth",
          ],
        },
        {
          q: "Under --privileged, the container effectively gets:",
          options: [
            "The same default capability set",
            "Read-only host access",
            "All capabilities, host devices, and seccomp effectively disabled",
            "A separate user namespace",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "Namespaces bound what processes see, cgroups bound what they consume, and capability/seccomp filters bound what root may do — all on one shared kernel." },
        { idx: 0, why: "Deletion is itself a layer delta; the original layer ships intact and a tar walk recovers the bytes." },
        { idx: 3, why: "The socket is the daemon's control plane: one containers/create request with the privileged flag yields a sibling with host root mounted." },
        { idx: 1, why: "Digests are permanent content addresses; only tags are pointers that can silently move between builds." },
        { idx: 2, why: "The privileged flag restores the full capability set, exposes host devices, and disables the seccomp profile — near host root by design." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "CLD-403",
    code: "CLD-403",
    title: "Kubernetes Attack Paths",
    level: "hard",
    summary:
      "Kubernetes from the attacker's side of the API server: the control-plane attack surface, RBAC misconfigurations, identity-hopping lateral movement, and the arithmetic of cluster-scoped grants.",
    hours: 5,
    lessons: [
      {
        id: "CLD-403-L1",
        idx: 1,
        title: "The Cluster Attack Surface",
        brief: "Map a port sweep onto the cluster's control-plane surfaces.",
        theory: [
          {
            type: "p",
            text: "Everything in Kubernetes is an API call. The control plane is a small set of cooperating services behind one front door — the **API server**, default port 6443 — backed by **etcd**, the cluster's single source of truth, including every stored secret. Worker nodes run the **kubelet**, a node-local agent with its own API on port 10250 that can start, stop, and exec into pods regardless of what the API server thinks. Offense against a cluster is therefore reconnaissance of *who talks to whom without authentication*, followed by credential theft or RBAC abuse — in that order.",
          },
          {
            type: "table",
            head: ["Surface", "Port", "What exposure buys an attacker"],
            rows: [
              ["API server", "6443", "The front door — version, anonymous discovery if allowed, every verb you can authorize"],
              ["etcd", "2379", "Raw cluster state — every object, every stored secret, unencrypted by default"],
              ["Kubelet API", "10250", "Exec, logs, and runs per node — node takeover if unauthenticated"],
              ["Kubelet read-only", "10255", "Pod lists, env, and volumes on legacy clusters — a secret leak"],
              ["Scheduler", "10259", "Health and metrics — recon value only"],
            ],
          },
          {
            type: "p",
            text: "Authorization is **RBAC**: a *subject* — user, group, or serviceaccount — receives a *role*'s rules through a binding. A rule is verbs × resources within apiGroups, optionally narrowed to a resource name. Roles and bindings come namespaced (Role, RoleBinding) or cluster-wide (ClusterRole, ClusterRoleBinding), and scope errors between the pairs are the single richest misconfiguration class in real clusters. Every namespace gets a `default` serviceaccount, and every pod runs as one.",
          },
          {
            type: "p",
            text: "Kubernetes Secrets are base64, which is encoding, not encryption: etcd encryption-at-rest is optional and frequently off. Pods consume secrets as env vars or projected volumes, and every non-hardened pod auto-mounts its serviceaccount token at a well-known path — and that token is a bearer credential for the API server, valid for whoever holds it. Reading one pod's projected token is usually the first lateral step in a cluster intrusion.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The foothold recon every pod can run",
            code: `TOKEN=$(cat /var/run/secrets/kubernetes.io/serviceaccount/token)
curl -sk https://kubernetes.default.svc/version \\
  -H "Authorization: Bearer \${TOKEN}"`,
          },
          {
            type: "list",
            items: [
              "Port-sweep the control plane and nodes for the five mapped ports",
              "Probe the API anonymously — /version, then /api, then /apis",
              "Check every pod you can reach for a projected serviceaccount token",
              "Enumerate what the token's subject may do before doing anything loud",
              "Probe kubelet endpoints on nodes — exec, logs, running pods.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The takeover triad",
            text: "Anonymous API access, an open kubelet, or exposed etcd — any single one is game over for the cluster. Auditors check all three before touching a single workload.",
          },
        ],
        task: {
          prompt:
            "A port sweep of one lab control-plane node reports: `22/tcp open ssh`, `6443/tcp open syn-tls`, `2379/tcp open etcd-client`, `9100/tcp open node-exporter`, `10248/tcp open unknown`, `10250/tcp open unknown`, `30000/tcp open app`. Using the lesson's five-surface port map — API server, etcd, kubelet read-write, kubelet read-only, scheduler — count how many distinct mapped cluster surfaces on this host are listening. Ports the map does not name do not count. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["three"],
          explain:
            "The mapped ports present are the API server's 6443, etcd's 2379, and the kubelet read-write API on 10250. The read-only kubelet port 10255 and the scheduler's 10259 are absent from the sweep, and SSH, the metrics exporter, the unnamed health port and the application port do not appear in the map at all. The mapped-surface tally is three.",
        },
        hints: [
          "Lay the sweep output against the port map row by row and mark only ports the map actually names.",
          "The SSH, metrics-exporter and application ports are noise, and so is any health endpoint the map omits.",
          "The API, etcd and the kubelet's read-write port are the mapped surfaces present on this node.",
        ],
        guidewalk: [
          "Write the five mapped ports from the lesson beside the sweep output.",
          "Tick the rows that appear in the sweep.",
          "Ignore unmapped ports like the health endpoint and the exporter.",
          "Count the ticks and spell the total.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "CLD-403-L2",
        idx: 2,
        title: "RBAC Misconfigs & Pod Security",
        brief: "Match audited RBAC grants to the door-opener table.",
        theory: [
          {
            type: "p",
            text: "RBAC semantics reward close reading. A rule grants verbs on resources within apiGroups — and **subresources** are resources of their own: `pods/exec`, `pods/log`, `pods/portforward`, `serviceaccounts/token`. Wildcards exist at both ends — verbs `*` and resources `*` — and one wildcard row in a production ClusterRole is a standing takeover. Scope is decided by the binding: a RoleBinding confines even a ClusterRole to its own namespace, while a ClusterRoleBinding applies the rules in every namespace simultaneously.",
          },
          {
            type: "table",
            head: ["Grant", "The door it opens"],
            rows: [
              ["get/list on secrets", "Credential harvest — tokens, keys, connection strings cluster-wide"],
              ["create on pods", "Spawn a privileged or hostPath pod — node takeover by spec"],
              ["create on pods/exec", "Command execution in any in-scope pod"],
              ["create on serviceaccounts/token", "Mint a token for a privileged serviceaccount"],
              ["create/update on nodes/proxy", "Reach the kubelet API per node through the API server"],
              ["escalate, bind, impersonate verbs", "Self-elevation — grant yourself anything you can name"],
            ],
          },
          {
            type: "p",
            text: "The pod spec is the other half of the door: `privileged: true`, `hostPID`, `hostNetwork`, `hostIPC`, `hostPath` volumes pointed at `/`, `runAsUser: 0`, and a token that auto-mounts. Pod Security Admission labels — baseline, restricted — police this on modern clusters where the labels are present; unlabeled namespaces default to permissive, and the legacy PodSecurityPolicy that used to catch this is retired. The audit posture is therefore: read the RBAC grants and the pod specs as one document.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "Ask the cluster, as any subject, what it believes it may do",
            code: `kubectl auth can-i --as=system:serviceaccount:web:app01 --list
# wildcards in the output are findings, not features`,
          },
          {
            type: "list",
            items: [
              "Dump can-i listings for every serviceaccount that runs internet-facing pods",
              "Scan pod specs for the security flags — privileged, host namespaces, hostPath, uid zero",
              "Diff granted verbs against the door-opener table",
              "Hunt wildcard rules in every Role and ClusterRole",
              "Confirm which namespaces are unlabeled under Pod Security Admission.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "RBAC governs the API server, nothing else",
            text: "Network policies do not gate exec, and a cluster-scoped exec grant crosses every namespace boundary in one line — the verbs decide reachability, not the topology.",
          },
        ],
        task: {
          prompt:
            "The audit tool returns five capability checks for serviceaccount `app01`: (i) create pods — allowed; (ii) create the pods/exec subresource — allowed; (iii) get or list secrets — denied; (iv) create serviceaccounts/token — allowed; (v) impersonate service accounts — allowed. Match the audited capabilities against the lesson's door-opener table and count how many of the checks are door-openers. Denied capabilities open nothing. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["four"],
          explain:
            "Pod creation, the exec subresource, token minting and impersonation each have a matching door-opener row — a privileged pod by spec, command execution anywhere in scope, bearer credentials for a stronger serviceaccount, and direct identity theft respectively. The secrets check is denied, so it opens nothing. The door tally is four.",
        },
        hints: [
          "Put each capability line next to the door-opener table before counting anything.",
          "The denied secrets line is the only check that fails to open anything; every other granted capability has a matching door row.",
          "Pod creation, the exec subresource, token minting and impersonation each map to their own door row in the table.",
        ],
        guidewalk: [
          "List the granted capabilities only.",
          "Match each grant to a door-opener row: pod creation, the exec subresource, token minting, impersonation.",
          "Drop the denied secrets check from the tally.",
          "Count the matches and spell the total.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "CLD-403-L3",
        idx: 3,
        title: "Lateral Movement & Persistence",
        brief: "Count identity hops from a pod foothold to cluster-admin.",
        theory: [
          {
            type: "p",
            text: "Lateral movement in a cluster is identity hopping. A foothold pod gives you three assets: a shell, its serviceaccount's token, and the pod's network position. The token is the interesting one — the API server treats whoever presents it as that serviceaccount, with every grant the subject holds. The canonical first question after any foothold is therefore: *what can this identity do, and what stronger identity sits one API call away?*",
          },
          {
            type: "p",
            text: "Model the cluster as identities connected by API-mediated moves. One **hop** is any move where you start acting as a more privileged identity than before — exec into a sibling pod running a stronger serviceaccount, read a secret that carries a credential, mint a token for a privileged subject. Counting hops describes the distance between a foothold and cluster-admin, and it is the metric defenders should minimize: every hop you can delete is a control that actually works.",
          },
          {
            type: "table",
            head: ["Persistence primitive", "Why it persists"],
            rows: [
              ["Wildcard ClusterRole bound to a group you can join", "Any future member inherits cluster-wide verbs"],
              ["Mutating admission webhook", "Your code runs on every object creation, forever"],
              ["Static pod manifest on a node", "The kubelet itself resurrects your privileged pod"],
              ["A minted token for a privileged serviceaccount", "Bearer credential that outlives the pod that made it"],
              ["A CRD that hides a backdoor controller", "Custom objects your controller watches for commands"],
            ],
          },
          {
            type: "p",
            text: "Owning a node is owning every pod scheduled to it: the kubelet's client certificate, the container engine socket, and the static-pod manifest directory — `/etc/kubernetes/manifests` — where a dropped YAML becomes an immortal privileged pod. Node-level persistence is why pod-to-node hops outrank pod-to-pod hops in value, and why a node-compromise finding is always a cluster-compromise finding.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "The identity walk, end to end",
            code: `# as web-sa, inside namespace web — exec into a sibling
kubectl -n web exec etl-worker-0 -- \\
  cat /var/run/secrets/kubernetes.io/serviceaccount/token
# now present etl-sa's token: read the payments secret
kubectl --token=$ETL -n payments get secret breakglass-kubeconfig -o yaml`,
          },
          {
            type: "callout",
            tone: "opsec",
            title: "Every hop is logged",
            text: "Exec, secret reads, and token minting all appear in API audit events. An operator who hops loudly hands the defender a diagram of the intrusion; slow identity walks with purposeful gaps read as noise.",
          },
        ],
        task: {
          prompt:
            "You hold command execution inside pod `frontend-7` of namespace `web`, running as serviceaccount `web-sa`. `web-sa` may create the exec subresource only for pods in namespace `web`. Pod `etl-worker-0`, in the same namespace, runs as serviceaccount `etl-sa`, whose ClusterRole can get secrets in every namespace. Among the payments namespace secrets sits `breakglass-kubeconfig`, a credential for a cluster-admin user. Apply the lesson's hop model — each API-mediated move from one identity to a more privileged identity counts as one hop, including any read that hands you the next credential — and report how many hops separate your current foothold from holding cluster-admin. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the tally were 7",
        },
        answer: {
          type: "input",
          accepted: ["two"],
          explain:
            "The exec into etl-worker-0 is the first hop — you begin acting as etl-sa with its cluster-wide secret read. Reading the break-glass kubeconfig with that identity is the second hop — the credential it carries makes you the cluster-admin user. The distance from foothold to cluster-admin is two hops.",
        },
        hints: [
          "Name the identities you pass through, then count the moves between identities rather than the individual actions.",
          "Each time you begin acting as a stronger serviceaccount or credential, the hop counter ticks once.",
          "Entering the worker makes you etl-sa for one tick; reading the break-glass secret makes you the admin for the second.",
        ],
        guidewalk: [
          "List the identities on the path: web-sa, etl-sa, the break-glass admin.",
          "Mark the moves: the exec into the worker, and the secret read that carries the admin credential.",
          "Each move ticks the counter once.",
          "Spell the tally as an English word.",
        ],
        xp: 140,
        minutes: 35,
      },
      {
        id: "CLD-403-L4",
        idx: 4,
        title: "Capstone: The Arithmetic of Scope",
        brief: "Compute exec blast radius from a binding's scope and a pod census.",
        theory: [
          {
            type: "p",
            text: "The capstone parse order for any authorization object set is **binding first, rules second, census last**. The binding decides scope — a RoleBinding confines a role, even a ClusterRole, to its own namespace, while a ClusterRoleBinding applies the rules in every namespace simultaneously. Scope is where the catastrophic arithmetic lives: cluster-wide verbs count against every matching object in the cluster, not just the ones you were thinking of when you wrote the role.",
          },
          {
            type: "table",
            head: ["Object pair", "Blast radius"],
            rows: [
              ["Role + RoleBinding", "One namespace"],
              ["ClusterRole + RoleBinding", "Still one namespace — the binding wins"],
              ["ClusterRole + ClusterRoleBinding", "Every namespace, every node, every object"],
              ["Any role + wildcard verbs", "The radius stops mattering"],
            ],
          },
          {
            type: "p",
            text: "Within the rules, read subresources literally: `create` on `pods/exec` means command execution in every pod in scope — RBAC grants verbs, not mechanisms, so pod health, node placement, and topology are all irrelevant: if the verb is granted and the object exists, the subject can reach it. The arithmetic then becomes a census: how many matching objects exist inside the scope? That number is the finding, and it is usually much larger than anyone assumed.",
          },
          {
            type: "code",
            lang: "yaml",
            caption: "A worked example of the arithmetic, on different numbers",
            code: `# ClusterRole(rules: pods, pods/exec — create) + ClusterRoleBinding
# census at audit time: alpha=2, beta=5, gamma=1
# exec reach = 2 + 5 + 1 = 8 pods`,
          },
          {
            type: "list",
            items: [
              "Read the binding's kind before believing any scope claim",
              "Confirm the verbs cover the subresource you care about",
              "Pull the real census with a cluster-wide pod listing, not a mental model",
              "Re-derive the count after every rollout — censuses drift.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The recurring cluster lesson",
            text: "The binding type, not the role's name, decides whether an exec grant means one namespace or every pod in the estate. Every cluster compromise post-mortem that involves RBAC contains this sentence.",
          },
        ],
        task: {
          prompt:
            "This authorization object set is live in the lab cluster:\n\n```yaml\nkind: ClusterRole\nmetadata:\n  name: ops-support\nrules:\n- apiGroups: [\"\"]\n  resources: [\"pods\", \"pods/exec\"]\n  verbs: [\"list\", \"create\"]\n---\nkind: ClusterRoleBinding\nmetadata:\n  name: ops-support-binding\nroleRef:\n  kind: ClusterRole\n  name: ops-support\nsubjects:\n- kind: ServiceAccount\n  name: support-bot\n  namespace: tools\n```\n\nA pod census taken at the same moment reads: namespace `default` runs 3 pods, `payments` runs 4, `kube-system` runs 3, `analytics` runs 1. Compute how many pods the subject can reach for command execution through the exec subresource. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the reach were 7 pods",
        },
        answer: {
          type: "input",
          accepted: ["eleven"],
          explain:
            "The binding is a ClusterRoleBinding, so the rules apply in every namespace. The verbs cover create on pods/exec, which is command execution in any pod in scope — and scope is the whole cluster. The census arithmetic 3 + 4 + 3 + 1 gives an exec reach of eleven pods.",
        },
        hints: [
          "Fix the scope first — which binding type is in play, and what does that type apply the role's rules across?",
          "With a cluster-level binding, the exec subresource grant crosses every namespace in the census.",
          "Sum the census rows exactly: the default, payments, system and analytics namespaces together.",
        ],
        guidewalk: [
          "Identify the binding type from the second document in the object set.",
          "Confirm the verbs cover the exec subresource.",
          "Apply the scope to every namespace in the census and total the pods.",
          "Spell the total as an English word.",
        ],
        xp: 160,
        minutes: 40,
      },
    ],
    assessment: {
      title: "CLD-403 Certification Check",
      questions: [
        {
          q: "The authoritative API front door of a Kubernetes cluster, and its default port:",
          options: [
            "etcd on 2379",
            "The API server on 6443",
            "The kubelet on 10250",
            "The scheduler on 10259",
          ],
        },
        {
          q: "A ClusterRoleBinding attaches a ClusterRole's rules to its subjects:",
          options: [
            "Only in the binding's own namespace",
            "Only on one named node",
            "Across every namespace in the cluster",
            "Only for users, not serviceaccounts",
          ],
        },
        {
          q: "Granting create on pods/exec to a subject lets it:",
          options: [
            "Create new pods anywhere",
            "Read pod logs",
            "Execute commands inside pods in scope via the subresource",
            "Proxy traffic to nodes",
          ],
        },
        {
          q: "The credential most pods mount by default, and the one an attacker wants first:",
          options: [
            "The serviceaccount token",
            "The kubelet client certificate",
            "The etcd TLS key",
            "The container registry pull secret",
          ],
        },
        {
          q: "In the hop model, reading a secret that contains a stronger credential counts as a hop because:",
          options: [
            "Secrets are encrypted at rest",
            "The read is logged in etcd",
            "The read consumes a verb quota",
            "The credential becomes your next acting identity",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "All client traffic — kubectl, controllers, serviceaccounts — terminates at the API server on 6443; etcd sits behind it." },
        { idx: 2, why: "ClusterRoleBindings apply the referenced role's rules in every namespace — the binding type decides the blast radius." },
        { idx: 2, why: "pods/exec is a subresource: create on it is the exec verb, so the subject runs commands in any pod its scope covers." },
        { idx: 0, why: "The projected serviceaccount token is a bearer credential for the API server, auto-mounted unless explicitly disabled." },
        { idx: 3, why: "The hop counter ticks when you begin acting as a stronger identity — and a credential read from a secret does exactly that." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "CLD-404",
    code: "CLD-404",
    title: "CI/CD & Supply Chain Attacks",
    level: "hard",
    summary:
      "The pipeline as a supply-chain target: trust contexts, dependency confusion, OIDC trust policies, artifact poisoning, and the workflow flaws that turn reporters into operators.",
    hours: 4,
    lessons: [
      {
        id: "CLD-404-L1",
        idx: 1,
        title: "The Pipeline Attack Surface",
        brief: "Classify pipeline configurations by the foreign-content-in-secrets rule.",
        theory: [
          {
            type: "p",
            text: "A pipeline is a bridge from the public internet to production credentials, built from five stages: an **event** (push, pull request, schedule), an **orchestration** plane that decides what runs, a **runner** that executes steps, the **build script** and third-party actions it invokes, and an **artifact store** that holds what deploys. Every stage is attackable, and the stages that matter most are the ones where untrusted content meets privileged context.",
          },
          {
            type: "p",
            text: "The core distinction is **trust context**. A push to the base repository is trusted content: it may receive secrets and write access. A pull request from a fork is untrusted content: by default it runs in a sandbox with no secrets — unless the workflow uses the special trigger that runs fork-supplied code *in the base repository's context*, where secrets, environment access, and the repository's own token are all present. Most real pipeline compromises are a crossing of exactly this boundary, accidental or engineered.",
          },
          {
            type: "p",
            text: "Event fields deserve their own warning: issue titles, PR descriptions, and branch names are attacker-authored text that arrives as *data* — and a workflow that interpolates such a field straight into a shell step turns the reporter's text into shell source. That is the canonical **script injection** flaw, and it converts any bored reporter on the internet into an operator on your runner with your token.",
          },
          {
            type: "table",
            head: ["Pipeline stage", "What the attacker wants there"],
            rows: [
              ["Event trigger", "Their content executed — a fork PR, an issue title, a branch name"],
              ["Runner", "A persistent privileged host — shared self-hosted pools are the prize"],
              ["Build script", "Foreign code: curl-piped scripts, submodules from unauthenticated mirrors"],
              ["Secrets scope", "Cloud credentials, deploy tokens, OIDC identities"],
              ["Artifact store", "Poison what deploys — re-point a mutable reference"],
            ],
          },
          {
            type: "list",
            items: [
              "Fork-authored test or build steps running where base-repo secrets exist",
              "Scripts fetched over plain HTTPS and piped into a shell with tokens in the environment",
              "Submodules and Makefiles cloned from mirrors nobody authenticated",
              "Third-party actions referenced by mutable tags",
              "OIDC tokens minted for the job, usable against any cloud role that trusts them loosely.",
            ],
          },
          {
            type: "code",
            lang: "yaml",
            caption: "The trust boundary, expressed in a workflow header",
            code: `on:
  pull_request: {}        # UNTRUSTED: sandbox, no secrets
  push:
    branches: [main]      # TRUSTED: secrets available
permissions:
  contents: read          # scope tokens as tightly as the job allows`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "The runner detail that changes everything",
            text: "Ephemeral single-use containers start clean; shared self-hosted agents keep workspace state, caches, and sometimes long-lived tokens between jobs — a foothold there outlives the job that created it.",
          },
        ],
        task: {
          prompt:
            "Four build configurations from a synthetic lab: (i) a fork pull request workflow using the trusted-context trigger, running the fork's own test code on the shared self-hosted agent pool, with base-repo secrets present in the job environment; (ii) an ephemeral single-use container agent per job, secrets scoped to the job, untrusted triggers excluded, checkout of the base branch only; (iii) a scheduled job whose first step fetches a build script over plain HTTPS from a vendor CDN and pipes it straight into a shell, with the deploy token in the environment; (iv) a job that compiles a submodule cloned from an unauthenticated mirror, executing its Makefile in the agent with the registry push token available. Apply the lesson's rule — content you do not control executing in a context that holds pipeline secrets — and count how many of the configurations create that path. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["three"],
          explain:
            "Fork-authored tests, a CDN-fetched script, and an unauthenticated mirror's Makefile are all foreign content executing where pipeline secrets live. The ephemeral agent with scoped secrets, trusted-only triggers, and base-branch checkout is the clean configuration — the count of foreign-content paths is three.",
        },
        hints: [
          "For each configuration ask whose content the shell executes, and what credentials the process environment carries.",
          "The isolated ephemeral agent with scoped secrets and trusted-only triggers is the clean one among the batch.",
          "Fork-authored tests, a CDN-fetched script and an unauthenticated mirror's Makefile are all foreign content meeting pipeline secrets.",
        ],
        guidewalk: [
          "Label the content source in each configuration: authored in-repo or foreign.",
          "Label the execution context: does it hold secrets?",
          "Count configurations where foreign content meets a secret-bearing context.",
          "Spell the total as an English word.",
        ],
        xp: 110,
        minutes: 25,
      },
      {
        id: "CLD-404-L2",
        idx: 2,
        title: "Dependency Confusion & Typosquatting",
        brief: "Determine which package names are claimable through resolver fallback.",
        theory: [
          {
            type: "p",
            text: "Package managers resolve names against registries in an order, and the order is the vulnerability. The common enterprise pattern: a private index first, a public registry as fallback. The private index hosts internal package names that — everyone assumes — could never exist publicly. The assumption is the attack surface.",
          },
          {
            type: "p",
            text: "**Dependency confusion** works like this: the attacker registers the internal package's name on the public registry. Any resolver that misses the private hit falls through to the public entry and fetches the attacker's code — signed, served over TLS, perfectly legitimate-looking. Preconditions are a pair: the name must be predictable (organization-prefixed names are ideal), and the resolver must actually fall back. The 2021 research wave demonstrated it against dozens of majors across multiple ecosystems; the mechanics have not changed since.",
          },
          {
            type: "table",
            head: ["Mechanism", "Precondition", "What the human must do wrong"],
            rows: [
              ["Dependency confusion", "Predictable internal name, public fallback", "Nothing — the build does it"],
              ["Typosquatting", "A canonical upstream name", "Misspell the name once, by hand"],
              ["Lookalike registry", "Hostname confusion or DNS position", "Type the registry host wrong"],
              ["Star and brand jacking", "Trust signals are visual", "Trust stars or screenshots, not content"],
            ],
          },
          {
            type: "code",
            lang: "ini",
            caption: "The fallback line that turns an internal name into a public one",
            code: `[global]
index-url = https://pip.corp-lab.example/simple
extra-index-url = https://pypi.synth.example/simple
# a name missing from the first index silently resolves from the second`,
          },
          {
            type: "list",
            items: [
              "Register or claim every internal-sounding package name on the public registries you use",
              "Prefer scoped namespaces (@org/…) that outsiders cannot occupy",
              "Pin exact versions with hashes in lockfiles, and review diffs on upgrades",
              "Mirror internally and allowlist — no silent public fallback in build contexts",
              "Treat dependency manifests in public repos as a name-inventory leak to close.",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Recon symmetry",
            text: "The attacker reads the same manifests you publish. Every internal package name visible in a public repository is a claimable asset, and the inventory step of the attack is passive and free.",
          },
        ],
        task: {
          prompt:
            "A synthetic requirements file lists internal package names: `corp-utils`, `corp-metrics`, `corp-schema`, `corp-billing`. The private index currently hosts only `corp-utils` and `corp-billing`; nothing from the organization has ever been published to the public package registry; and the resolver always tries the private index first and falls back to the public registry afterward. Under the confusion attack's mechanics, count how many of the names an attacker could register on the public registry today to weaponize the fallback. Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["two"],
          explain:
            "The names the private index does not host — the monitoring and schema packages — never resolve internally, so the resolver falls through to the public registry on every build that requests them. Registering either name there replaces the fetch with attacker-controlled code. The report and ledger packages are hosted internally and never reach the fallback, so the claimable tally is two.",
        },
        hints: [
          "Ask which names the private index resolves on its own — those never reach the fallback.",
          "Only names the private index misses continue to the public registry, where a squatter can claim them.",
          "The report and ledger packages are hosted internally; the monitoring and schema packages are the exposed ones.",
        ],
        guidewalk: [
          "Split the names into hosted-internally and not-hosted.",
          "Track the resolver path for each unhosted name into the public fallback.",
          "Mark every name a squatter could register on the public side.",
          "Count those names and spell the total.",
        ],
        xp: 120,
        minutes: 30,
      },
      {
        id: "CLD-404-L3",
        idx: 3,
        title: "Secrets, Tokens & Artifact Poisoning",
        brief: "Test OIDC claim tuples conjunctively and count successful mints.",
        theory: [
          {
            type: "p",
            text: "Pipeline secrets are real in exactly one place: the runner process. Masking in logs is cosmetic — the values sit in environment blocks, in child processes, and often in artifacts. The modern replacement for long-lived pipeline secrets is **OIDC federation**: the job presents a signed identity token to the cloud, which exchanges it for real credentials under a **role trust policy**. The trust policy is the new perimeter, and its semantics are conjunctive — every claim check must pass, or the mint fails.",
          },
          {
            type: "p",
            text: "A trust policy names subjects and audiences — repository, ref, environment — and the exchange verifies *all of them* against the presented token. A wildcard subject or a wildcard audience converts the role into a public mint for anyone who can run any pipeline on the platform. The conjunctive reading discipline from IAM evaluation applies in full: no partial matches, no near-matches, no close-enough.",
          },
          {
            type: "table",
            head: ["Poisoning path", "Mechanism"],
            rows: [
              ["Mutable tag re-point", "The artifact store's tag moves to different content between build and deploy"],
              ["Runner layer cache reuse", "A poisoned layer is served to later builds from a cache shared across trust levels"],
              ["Action cache tampering", "Third-party action restores attacker-controlled “cached” state into your job"],
              ["Promotion-time tampering", "Bits are swapped while the artifact waits between gates"],
            ],
          },
          {
            type: "code",
            lang: "json",
            caption: "A trust tuple — every element must match exactly, every time",
            code: `{
  "audience": "corp-lab-deploy",
  "subject": "repo:corp-lab/deployer:ref:refs/heads/main"
}`,
          },
          {
            type: "list",
            items: [
              "Sign provenance and verify at deploy time — content hashes, not names",
              "Pin artifacts by digest through every promotion gate",
              "Egress-allowlist runners so exfiltration has nowhere to go",
              "Keep ephemeral, single-use runners for untrusted build contexts",
              "Scope the workflow permissions block to the verbs the job actually needs.",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The wildcard trust policy",
            text: "An OIDC trust policy with a wildcard subject is the pipeline equivalent of pasting the role's keys into every public repository on earth — mint on demand, no logs in your cloud.",
          },
        ],
        task: {
          prompt:
            "A cloud role in the synthetic account trusts pipelines only when the presented OIDC claims match ALL of the following conjunctively: subject equals `repo:corp-lab/deployer:ref:refs/heads/main`, audience equals `corp-lab-deploy`, and the runner environment claim equals `cloud`. Four candidate runs present claim sets: (a) subject `repo:corp-lab/deployer:ref:refs/heads/feature/fix`, audience `corp-lab-deploy`, environment `cloud`; (b) subject `repo:corp-lab/website:ref:refs/heads/main`, audience `corp-lab-deploy`, environment `cloud`; (c) subject `repo:corp-lab/deployer:ref:refs/heads/main`, audience `corp-lab-audit`, environment `cloud`; (d) subject `repo:corp-lab/deployer:ref:refs/heads/main`, audience `corp-lab-deploy`, environment `self-hosted`. How many of the four runs successfully mint cloud credentials for the role? Reply with the number spelled out as an English word.",
          format: "The number as a lowercase English word.",
          example: "you would write seven if the count were 7",
        },
        answer: {
          type: "input",
          accepted: ["zero"],
          explain:
            "Run (a) fails on the subject's ref, run (b) on the repository, run (c) on the audience, and run (d) on the environment. Conjunctive semantics mean one failing claim disqualifies the entire run, so not a single candidate mints credentials — the tally is zero successful mints.",
        },
        hints: [
          "The checks are conjunctive — one mismatching claim disqualifies the entire run.",
          "Compare each candidate's subject, audience and environment against the trusted tuple exactly, character by character.",
          "Every candidate fails at least one conjunct: the branch ref, the wrong repository, the audit audience, or the agent location.",
        ],
        guidewalk: [
          "Write the trusted tuple of claims beside each candidate.",
          "For each run, test subject, then audience, then environment.",
          "Note which conjunct fails for each candidate.",
          "Count the runs with no failing conjunct and spell the total.",
        ],
        xp: 130,
        minutes: 35,
      },
      {
        id: "CLD-404-L4",
        idx: 4,
        title: "Capstone: Read the Workflow, Name the Flaw",
        brief: "Read a CI workflow excerpt in audit order and name the flaw class.",
        theory: [
          {
            type: "p",
            text: "The capstone read of any workflow file follows a fixed order: **trigger, trust context, permissions, checkout ref, expressions, pinning**. The flaw is always a crossing — untrusted data reaching an executable or privileged context — and the order finds the first crossing deterministically. Triggers tell you whose content is in play; the permissions block tells you what a compromise is worth; the checkout ref tells you which side of the trust boundary the code came from; expressions tell you whether attacker-authored data becomes shell source.",
          },
          {
            type: "table",
            head: ["Workflow field", "Trust level", "Why"],
            rows: [
              ["Issue titles, PR descriptions, branch names", "Fully attacker-authored", "Free text anyone can submit"],
              ["The base branch's commit", "Trusted", "Reviewed by the maintainers' process"],
              ["Expressions inside run: steps", "Becomes shell source", "The value joins the command text"],
              ["Expressions inside env: blocks", "Data, not code", "Travels as an argument to steps"],
            ],
          },
          {
            type: "p",
            text: "The flaw classes this course has taught, restated for the report: untrusted execution — foreign code running where secrets live, through the special trigger, piped scripts, or unauthenticated submodules — and the expression-to-shell class from the first lesson, where event-field text becomes part of the command source. A third, mutable references, dominates artifact stores. Naming the class precisely is what makes the report actionable: each class has exactly one canonical fix.",
          },
          {
            type: "code",
            lang: "yaml",
            caption: "Environment indirection — the value travels as an argument, not as source",
            code: `- name: safe variant
  env:
    TITLE: \${{ github.event.issue.title }}
  run: ./scripts/auto-label.sh "$TITLE"`,
          },
          {
            type: "list",
            items: [
              "Read the trigger list first — whose content does this workflow process?",
              "Read the permissions block — what is a compromise worth here?",
              "Read the checkout ref — base branch or event-supplied head?",
              "Scan every run: step for expressions that interpolate event fields",
              "Check how third-party actions are referenced — tag, branch, or digest.",
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "A finding that writes its own fix",
            text: "Name the class and quote the line — “issue title interpolated into the echo step” — and the reader's head writes the remediation without you: move the expression to an env indirection.",
          },
        ],
        task: {
          prompt:
            "This workflow excerpt governs issue triage for a public repository in a synthetic lab:\n\n```yaml\nname: triage\non:\n  issues:\n    types: [opened]\npermissions:\n  issues: write\njobs:\n  label:\n    runs-on: [self-hosted, linux]\n    steps:\n      - name: auto-label\n        run: echo \"\${{ github.event.issue.title }}\" >> labels.txt\n      - name: cleanup\n        run: rm -f /tmp/triage.lock\n```\n\nThe runner executes the steps with the repository token available, on a persistent agent. Read the excerpt with the course's audit order and identify the single flaw class present: an attacker-authored event field is interpolated directly into the command text of a shell step, so the reporter's text becomes shell source the moment the workflow fires. Name that flaw class with its canonical two-word name, lowercase, WORD WORD form. Reply with the name only.",
          format: "The two-word class name, lowercase.",
          example: "had the flaw been the fork-content one you would reply untrusted execution",
        },
        answer: {
          type: "input",
          accepted: ["script injection", "expression injection"],
          explain:
            "The echo step interpolates github.event.issue.title — fully attacker-authored text — directly into the command source, so a title carrying shell metacharacters executes as part of the step, with the repository token and a persistent self-hosted agent behind it. That is the script injection class; the fix is env indirection, passing the title as an argument instead of pasting it into the command line.",
        },
        hints: [
          "Run the audit order: trigger, permissions, checkout, then every expression that lands inside a run step's text.",
          "The issue title is free text authored by whoever opened the ticket — and this workflow pastes it into the shell's command line.",
          "The class name is the one the first lesson gave to event-field text becoming shell source: WORD WORD, the flowing thing plus the mechanism.",
        ],
        guidewalk: [
          "Read the trigger: this workflow processes content authored by outside reporters.",
          "Scan the run steps for expression interpolation — find the field flowing into the command text.",
          "Recall the lesson's canonical class name for untrusted field text becoming shell source.",
          "Reply with the two-word class name.",
        ],
        xp: 150,
        minutes: 40,
      },
    ],
    assessment: {
      title: "CLD-404 Certification Check",
      questions: [
        {
          q: "What makes the special fork-PR trigger dangerous when a workflow checks out the fork's head?",
          options: [
            "It runs the fork's code in the base repository's trusted context, where secrets live",
            "It disables runner isolation",
            "It grants the fork write access to the repository",
            "It skips the permissions block entirely",
          ],
        },
        {
          q: "Dependency confusion requires which pair of conditions?",
          options: [
            "A typo in the package name and a public cache",
            "A predictable internal name that is unclaimed publicly, and a resolver that falls back to the public registry",
            "An offline build and a vendored mirror",
            "A compromised maintainer account",
          ],
        },
        {
          q: "The safest way to reference a third-party build action is:",
          options: [
            "By its mutable tag for flexibility",
            "By the latest major version tag",
            "Pinned to a full commit digest",
            "By branch name for quick fixes",
          ],
        },
        {
          q: "An OIDC role trust policy should match claims how?",
          options: [
            "Any single matching claim is enough",
            "All claims conjunctively — subject, audience, and any environment conditions",
            "Only the audience matters",
            "Claims may be matched case-insensitively",
          ],
        },
        {
          q: "Interpolating an issue title straight into a run: step's shell text is the canonical example of:",
          options: [
            "Secret masking failure",
            "Artifact poisoning",
            "A dependency attack",
            "The expression-to-shell flaw class from the first lesson",
          ],
        },
      ],
      answers: [
        { idx: 0, why: "The special trigger executes in the base context with secrets present — so fork-authored steps meet base-repo credentials, the exact crossing the audit rule names." },
        { idx: 1, why: "Predictable internal names plus resolver fallback means an attacker's public registration is fetched as if it were the internal package." },
        { idx: 2, why: "A full commit digest is immutable; tags and branches are pointers that can silently move or be re-pointed." },
        { idx: 1, why: "Conjunctive matching: every claim check must pass, or the mint fails — one mismatch disqualifies the whole run." },
        { idx: 3, why: "The title is attacker-authored data that becomes shell source inside the step — the first lesson's expression-to-shell flaw class." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
