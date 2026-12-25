import type { CourseSeed } from "./types";

/**
 * Binary & Reverse Engineering academy path — seed content.
 * Every task is derived by applying a taught method to data supplied in the
 * prompt (a listing, a pattern excerpt, a gadget inventory, an alloc trace).
 * All binaries, offsets, and traces are synthetic training constructs.
 */
export const BIN_COURSES: CourseSeed[] = [
  {
    slug: "BIN-201",
    code: "BIN-201",
    title: "Assembly & Reverse Engineering Fundamentals",
    level: "medium",
    summary:
      "Read x86-64 assembly the way you read source: the register file, the stack, the System V calling convention, disassembly of loops and calls, and a static-analysis workflow for unknown binaries — capped by a full manual trace of a small routine.",
    hours: 6,
    lessons: [
      {
        id: "BIN-201-L1",
        idx: 1,
        title: "Registers, Stack Frames, and the System V Contract",
        brief: "Map the x86-64 register file, stack, and calling convention onto a live call.",
        theory: [
          {
            type: "p",
            text: "The x86-64 CPU exposes sixteen 64-bit general-purpose registers — rax, rbx, rcx, rdx, rsi, rdi, rbp, rsp, and r8 through r15. Each can be addressed through a smaller view of itself: the low 32 bits of rax are eax, the low 16 are ax, the low 8 are al. Compilers mix these views freely, and one rule matters when they do: writing to a 32-bit register **zero-extends** into the full 64-bit one, so `mov eax, 5` also leaves rax holding 5.",
          },
          {
            type: "table",
            head: ["Role under System V AMD64", "Register", "Notes"],
            rows: [
              ["1st integer/pointer argument", "rdi", "Also destination of string instructions"],
              ["2nd argument", "rsi", "Also source index"],
              ["3rd argument", "rdx", "High half of multiplies, remainder partner"],
              ["4th argument", "rcx", "Shift counter in some legacy ops"],
              ["5th / 6th arguments", "r8, r9", "First of the numbered series"],
              ["7th argument and beyond", "the caller's stack", "Placed above the return address"],
              ["Integer return value", "rax", "rdx:rax for 128-bit results"],
            ],
          },
          {
            type: "code",
            lang: "nasm",
            caption: "A leaf function and its caller, Intel syntax",
            code: `; int weight(int base, int unit) { return base + 4*unit; }
weight:
        push rbp                ; save the caller's frame pointer
        mov  rbp, rsp           ; establish our own frame
        mov  eax, edi           ; eax = base (1st arg, zero-extends rax)
        lea  eax, [rax + rsi*4] ; eax = base + 4*unit (2nd arg scaled)
        pop  rbp                ; restore the caller's frame
        ret                     ; result rides home in rax

; call site:
        mov  edi, 3             ; 1st argument
        mov  esi, 5             ; 2nd argument
        call weight             ; pushes return address, jumps
        ; back here with the result in eax`,
          },
          {
            type: "p",
            text: "The **stack** is a downward-growing region tracked by rsp, which always points at the most recently pushed value. `push` decrements rsp by 8 and stores; `pop` reads and increments. A `call` pushes the return address and jumps; `ret` pops that address back into rip. A compiled function typically opens with the prologue `push rbp; mov rbp, rsp; sub rsp, N` — locals live at negative offsets from rbp, the saved caller rbp at [rbp], and the saved return address at [rbp+8].",
          },
          {
            type: "callout",
            tone: "info",
            title: "Who preserves what",
            text: "rbx, rbp, and r12–r15 are callee-saved: a function must put them back before returning. rax, rcx, rdx, rsi, rdi, and r8–r11 are caller-saved — free to be trashed by any call. This split tells you which registers survive across a `call` you are tracing.",
          },
          {
            type: "list",
            items: [
              "Reading a call: arguments in rdi, rsi, rdx, rcx, r8, r9 (then stack)",
              "Follow the body's arithmetic on those registers",
              "The integer result comes back in rax — nothing else is guaranteed",
              "The frame recipe: rbp-relative locals, saved rbp at [rbp], return address at [rbp+8]",
            ],
          },
        ],
        task: {
          prompt:
            "A leaf routine is entered with rdi = 15 and rsi = 12 — the two integer arguments of its call site. Its entire body is: `mov rax, rdi` ; `add rax, rsi` ; `add rax, rsi` ; `ret`. Apply the calling convention and the instruction semantics: what value is in rax when control returns to the caller?",
          format: "A single integer.",
          example: "if the routine left 47 in rax you would submit 47",
        },
        answer: {
          type: "input",
          accepted: ["39"],
          explain:
            "Under System V, rdi carries the first argument and rsi the second, so the body computes first-arg plus two copies of the second: 15 + 12 + 12 = 39, returned in rax.",
        },
        hints: [
          "Identify which register holds the first argument and which holds the second before touching the arithmetic.",
          "Both add instructions read the same register — the one carrying the second argument is counted twice.",
          "Compute the first argument plus two copies of the second; nothing else in the body changes rax.",
        ],
        guidewalk: [
          "Note which registers carry the first and second arguments at entry.",
          "Observe that both additions read the second-argument register.",
          "Add the first argument to two copies of the second and report the total.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "BIN-201-L2",
        idx: 2,
        title: "Reading Disassembly: Loops, Branches, Calls",
        brief: "Trace disassembled loops, branches, and calls by hand.",
        theory: [
          {
            type: "p",
            text: "Disassembly comes in two dialects. **Intel syntax** (used by default in IDA and by `objdump -d -M intel`) puts the destination first: `mov eax, edi`. **AT&T syntax** (default objdump, gdb) puts the source first and prefixes registers: `movl %edi, %eax`. Same machine code, mirrored operands — always check which dialect you are reading before you interpret a `mov`.",
          },
          {
            type: "code",
            lang: "nasm",
            caption: "A counted loop, annotated",
            code: `; int total = 100; for (int i = 0; i < 5; i++) total += i;
        mov  eax, 100        ; total
        xor  ecx, ecx        ; i = 0  (xor reg,reg is the idiomatic zero)
check:  cmp  ecx, 5          ; computes ecx - 5, sets flags only
        jge  out             ; signed greater-or-equal -> leave
        add  eax, ecx        ; total += i
        inc  ecx             ; i++
        jmp  check           ; back-edge: this is the loop
out:    ret                  ; eax = 100 + 0+1+2+3+4 = 110`,
          },
          {
            type: "table",
            head: ["Instruction", "Leaves the loop / branch when", "Flavor"],
            rows: [
              ["cmp a, b", "sets flags for a - b (Intel order)", "—"],
              ["je / jne", "equal / not equal (ZF)", "either"],
              ["jl / jg", "signed less / greater (SF,OF)", "signed"],
              ["jle / jge", "signed less-or-equal / greater-or-equal", "signed"],
              ["jb / ja", "unsigned below / above (CF)", "unsigned"],
              ["test r, r + jz", "register is exactly zero", "idiom"],
            ],
          },
          {
            type: "p",
            text: "**Calls** in a listing are boundaries you can reason about independently: the caller loads rdi/rsi/… then executes `call target`, which pushes the return address. Inside the callee, `ret` pops it. When you see `call printf@plt` you are looking through the **PLT**, a jump table the dynamic linker uses to reach imported functions — the GOT entry behind it holds the resolved address at runtime.",
          },
          {
            type: "p",
            text: "Loop shapes give you structure at a glance: a **backward `jmp`** plus a guard at the top is a while-style loop; a guard at the bottom (`dec ecx / jnz top`) is a do-while; a plain counter with a fixed limit is a counted for-loop. Compilers also unroll small loops — seeing the body repeated verbatim is not a bug, it is an optimization.",
          },
          {
            type: "list",
            items: [
              "Keep a ledger: one column per register, one row per executed instruction",
              "Write the value at the guard every pass — the guard tells you the pass count",
              "The exit value of the accumulator is the function's answer",
              "Trust the listing over the source: compilers reorder and inline freely",
            ],
          },
        ],
        task: {
          prompt:
            "Trace this synthetic routine and report the value in eax when it returns. It is entered with eax = 20 (a running total) and ecx = 0 (the counter). The listing: `top:` `cmp ecx, 7` / `jge done` / `add eax, ecx` / `inc ecx` / `jmp top` ; `done:` `ret`.",
          format: "A single integer.",
          example: "if the final value were 30 you would submit 30",
        },
        answer: {
          type: "input",
          accepted: ["41"],
          explain:
            "The guard `cmp ecx, 7 / jge` runs the body for ecx = 0 through 6 — seven passes adding 0+1+2+3+4+5+6 = 21 to the starting total of 20, so eax returns 41.",
        },
        hints: [
          "Set up a two-column ledger for eax and ecx before the first pass, exactly as in the worked example.",
          "The guard keeps the loop running while the counter stays below the limit — count how many passes execute.",
          "Add every counter value the loop contributes to the starting total, then report the final accumulator.",
        ],
        guidewalk: [
          "Initialize the ledger with the entry values of both registers.",
          "Step each pass through the guard, the add, and the increment until the guard exits.",
          "Sum all the counter values onto the starting total and report the exit value.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "BIN-201-L3",
        idx: 3,
        title: "Static Analysis Workflow: strings, symbols, imports, packers",
        brief: "Triage an unknown ELF with strings, symbols, and section math.",
        theory: [
          {
            type: "p",
            text: "Before any debugging, a binary answers questions through static triage. The order that works: `file` for format and linkage, `strings` for the text it manipulates, `nm -D` / `objdump -T` for imported and exported symbols, `readelf -h/-S` for entry point and section layout, `ldd` for library dependencies, and a checksec-style pass for mitigations. Every one of these works without executing the sample.",
          },
          {
            type: "code",
            lang: "bash",
            caption: "A triage session on a synthetic training binary",
            code: `$ file lab03
lab03: ELF 64-bit LSB pie executable, x86-64, dynamically linked
$ strings -n 8 lab03
usage: lab03 <passcode>
Wrong passcode
Access granted
$ nm -D lab03 | grep ' U '
                 U printf@GLIBC_2.2.5
                 U read@GLIBC_2.2.5
                 U exit@GLIBC_2.2.5
$ readelf -h lab03 | grep Entry
  Entry point address:  0x46c0`,
          },
          {
            type: "table",
            head: ["Tool", "Question it answers", "Read it for"],
            rows: [
              ["strings -n 8", "What text does the program touch?", "Prompts, paths, banners, keys"],
              ["nm -D / objdump -T", "What does it import and export?", "U rows are imports; T rows are its own code"],
              ["readelf -h", "Architecture, entry point, type", "PIE or not, entry for initial focus"],
              ["readelf -S", "Section table with file offsets", "Mapping strings to .rodata/.text"],
              ["ldd", "Which shared objects does it need?", "libc presence and version hints"],
            ],
          },
          {
            type: "p",
            text: "`strings -t x` prefixes each string with its **file offset in hex**. Pair that with `readelf -S`, which lists each section's file offset, and you can locate any string *inside its section*: subtract the section's start offset from the string's offset. In the worked mini-example, a string at file offset 0x2c8 inside a .rodata that starts at file offset 0x2000 begins 0xc8 — two hundred decimal — bytes into the section.",
          },
          {
            type: "p",
            text: "**Stripped** binaries have no `.symtab`, so local function names are gone — but dynamic symbols survive, because the loader needs them. **Packed** binaries hide even those signals: entropy per section jumps toward the maximum, readable strings nearly vanish, the entry point often lands in an unusual section, and the import list collapses to a loader's minimal set (read/write/mmap territory). A `UPX!` magic in the first kilobyte is a free identification.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Unpack before you judge",
            text: "A packed binary tells you almost nothing about its behavior. When the packer signature is known (UPX), `upx -d` recovers an analyzable image; unknown packers mean dynamic unpacking or tracing instead.",
          },
          {
            type: "list",
            items: [
              "file → strings -n 8 → nm -D → readelf -h/-S → ldd, in that order",
              "Map interesting strings to their sections with offset subtraction",
              "High entropy + no strings + minimal imports = packed, unpack first",
              "Stripping removes local names but never dynamic imports",
            ],
          },
        ],
        task: {
          prompt:
            "Triage data for a training binary: `readelf -S` shows the `.rodata` section beginning at file offset 0x3000. `strings -t x` shows `3118 Passcode accepted` and `3158 Passcode rejected`. How many bytes into `.rodata` does the string `Passcode rejected` begin?",
          format: "A number of bytes — decimal, or hex like 0xNN.",
          example: "if the distance were 0x40 you would submit 64",
        },
        answer: {
          type: "input",
          accepted: ["344", "0x158"],
          explain:
            "The string's file offset minus the section's start: 0x3158 - 0x3000 = 0x158, which is 344 decimal — the rejected-message string begins 344 bytes into .rodata.",
        },
        hints: [
          "Pull the string's file offset from the strings -t x output and the section's start from the section table.",
          "Subtract the section start from the string offset — the difference is the distance inside the section.",
          "The difference comes out hexadecimal; convert it to decimal for the submitted answer.",
        ],
        guidewalk: [
          "Find the target string's file offset in the strings -t x excerpt.",
          "Find the .rodata section's file offset in the readelf output.",
          "Subtract the two and convert the hexadecimal difference to a decimal byte count.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "BIN-201-L4",
        idx: 4,
        title: "Capstone: Deriving Behavior from a Listing",
        brief: "Manually derive what a small routine computes from its listing alone.",
        theory: [
          {
            type: "p",
            text: "The capstone skill of static reversing: take a routine you have never seen, with no symbols and no source, and state precisely what it computes. The method is pure bookkeeping — build a register ledger, honor the guard conditions, step every instruction exactly once per pass, and resist guessing. Small routines almost always encode one recognizable idiom once the trace stabilizes.",
          },
          {
            type: "code",
            lang: "nasm",
            caption: "Worked example — a table-walking accumulator",
            code: `        xor   eax, eax         ; eax = 0
top:    cmp   ecx, 3           ; while i < 3
        jge   done
        movzx edx, byte [tab+ecx] ; zero-extend one table byte
        shl   eax, 1            ; eax = 2 * eax
        add   eax, edx          ; eax += tab[i]
        inc   ecx
        jmp   top
done:   ret
tab:    db    1, 0, 1

; trace:  0 -> 1 -> 2 -> 5
; the routine interprets the table as binary digits:
; it computes the integer 101b, which is five`,
          },
          {
            type: "p",
            text: "Recognize the idioms as you trace. A `movzx`/`test`/`jz` pattern over a byte table is a zero-terminated scan (strlen-style). A `shl eax, 1` followed by `add eax, <byte>` inside a loop is **base conversion** — the loop is assembling an integer from digits, two per multiplication by the base. A `cmp` against a fixed limit with `inc` is a counted walk over a structure.",
          },
          {
            type: "list",
            items: [
              "Ledger first: every register's value, every pass, no skips",
              "Name the idiom once the trace shows a repeating pattern",
              "Check the exit path: the answer is the accumulator's value at ret",
              "Verify by mentally re-running with a different table — the idiom should predict it",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Guessing is the failure mode",
            text: "Under time pressure people pattern-match a plausible answer instead of finishing the trace. In a capstone the trace IS the answer — run every pass, including the ones that look boring.",
          },
        ],
        task: {
          prompt:
            "Derive what this complete synthetic routine computes and report the single integer it leaves in eax. Listing: `xor eax, eax` ; `xor ecx, ecx` ; `top:` `cmp ecx, 5` / `jge done` / `movzx edx, byte [bits+ecx]` / `shl eax, 1` / `add eax, edx` / `inc ecx` / `jmp top` ; `done:` `ret` — with the byte table `bits: db 1, 0, 1, 1, 0`.",
          format: "A single integer.",
          example: "if the routine produced 45 you would submit 45",
        },
        answer: {
          type: "input",
          accepted: ["22"],
          explain:
            "Each pass doubles eax then adds the current table byte: 0 -> 1 -> 2 -> 5 -> 11 -> 22. The routine converts the bit pattern 10110b to decimal, which is 22.",
        },
        hints: [
          "Start the accumulator at zero and walk the table bytes in index order, exactly as the worked example did.",
          "Each pass first doubles the accumulator, then adds the current table byte to it.",
          "Recognize the idiom: the routine builds the integer whose binary digits are the table — convert that binary value to decimal.",
        ],
        guidewalk: [
          "Set the accumulator and index to their entry values from the listing.",
          "For each table byte in order: double the accumulator, then add the byte.",
          "Identify the resulting binary value the table spells out and report it in decimal.",
        ],
        xp: 130,
        minutes: 40,
      },
    ],
    assessment: {
      title: "BIN-201 Certification Check",
      questions: [
        {
          q: "Under the System V AMD64 convention, which register receives the FIRST integer argument of a function call?",
          options: ["rsi", "rdi", "rdx", "rcx"],
        },
        {
          q: "In Intel syntax, `cmp ecx, 7` followed by `jge done` exits the loop when ecx is…",
          options: ["strictly below 7", "equal to 7 only", "7 or greater", "any odd value"],
        },
        {
          q: "A binary shows near-maximum section entropy, almost no readable strings, and a minimal import set. What is the best first hypothesis?",
          options: [
            "It is packed and should be unpacked before analysis",
            "It is corrupted and cannot be analyzed",
            "It is a kernel module in disguise",
            "It is a shell script with a binary header",
          ],
        },
        {
          q: "An integer return value travels back to the caller in which register?",
          options: ["rdi", "rsp", "rbx", "rax"],
        },
        {
          q: "Which command lists the imported dynamic symbols of a stripped ELF binary?",
          options: ["strings -n 8", "nm -D", "file", "objdump -s"],
        },
      ],
      answers: [
        { idx: 1, why: "rdi takes the first integer or pointer argument; rsi takes the second, and the rest follow rdx, rcx, r8, r9." },
        { idx: 2, why: "cmp ecx, 7 computes ecx minus 7 and jge tests the signed result, so it branches out once ecx reaches 7 or more." },
        { idx: 0, why: "High entropy with no strings and a loader-sized import list is the classic signature of a packed executable." },
        { idx: 3, why: "Integer returns ride in rax, with rdx holding the high half only for 128-bit results." },
        { idx: 1, why: "nm -D (equivalently objdump -T) lists dynamic symbols; undefined U rows are imports and survive stripping." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "BIN-202",
    code: "BIN-202",
    title: "Binary Exploitation I: Stack Overflows",
    level: "medium",
    summary:
      "Take the classic stack buffer overflow from anatomy to control: what the saved RIP really is, how cyclic patterns pin the exact offset, what shellcode needs to survive the target's environment, and a final offset computation under exam conditions.",
    hours: 5,
    lessons: [
      {
        id: "BIN-202-L1",
        idx: 1,
        title: "Anatomy of the Overflow: Frames and the Saved RIP",
        brief: "Locate the saved RIP inside a vulnerable stack frame.",
        theory: [
          {
            type: "p",
            text: "Every stack overflow is the same geometry. A local buffer lives at some offset below rbp; a copy operation that trusts the attacker's length fills it and keeps going upward. Above the buffer sit the rest of the locals, then the saved rbp at [rbp], then the saved return address at [rbp+8]. Write far enough and your bytes land on the return address — and when the function executes `ret`, the CPU pops your value into rip.",
          },
          {
            type: "code",
            lang: "c",
            caption: "The vulnerable shape and its frame",
            code: `void greet(void) {
    char buf[0x40];              // compiler places buf at [rbp-0x40]
    read(0, buf, 0x200);         // reads up to 0x200 bytes: no bounds knowledge
}

/* frame of greet():
   lower addresses
     [rbp-0x40]   buf begins here (0x40 bytes)
     [rbp-0x08]   last 8 bytes of buf
     [rbp+0x00]   saved rbp of the caller      (8 bytes)
     [rbp+0x08]   saved RIP — the return target (8 bytes)
   higher addresses            */`,
          },
          {
            type: "p",
            text: "The **offset arithmetic** is the first exploit number you compute. If the buffer begins at [rbp-K], the saved return address sits K + 8 bytes above the buffer's first byte — 8 for the distance up to rbp plus 8 more to hop over the saved rbp. In the worked shape above with a buffer at [rbp-0x30], the distance would be 0x30 + 8 = 0x38 — fifty-six bytes of filler before the bytes that overwrite the return address begin.",
          },
          {
            type: "table",
            head: ["Write reaches", "What it corrupts", "Effect"],
            rows: [
              ["within buf", "buffer contents only", "nothing observable"],
              ["up to [rbp]", "locals, then saved rbp", "crash on caller's frame use"],
              ["[rbp+8]", "the saved RIP", "control of rip at ret — the win"],
              ["beyond [rbp+8]", "argv/envp pointers of caller", "crash before or after return"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "The canary wall",
            text: "On hardened builds a random 8-byte canary sits between the locals and the saved rbp. A linear overflow that walks into the return address must cross it, and the check at function exit aborts with a stack-smashing report. Beating canaries is BIN-303 material — for now, assume training builds without one.",
          },
          {
            type: "list",
            items: [
              "Prerequisite one: a copy whose length the attacker controls, into a stack buffer",
              "Prerequisite two: no bounds enforcement — the CPU happily moves bytes past the frame",
              "Prerequisite three: the function must actually return for the hijack to fire",
              "The offset number: distance from the buffer's first byte to the saved return slot",
            ],
          },
        ],
        task: {
          prompt:
            "A training binary's function disassembles to `lea rax, [rbp-0x40]` followed by `mov rdi, rax ; call read` — a read of up to 0x200 bytes into the 0x40-byte buffer. Walking the frame as taught: how many bytes must the write place in the buffer before the bytes that land in the saved return address slot begin (the offset from the buffer's first byte to the saved RIP)?",
          format: "A single integer (bytes).",
          example: "if the offset were 88 you would submit 88",
        },
        answer: {
          type: "input",
          accepted: ["72"],
          explain:
            "The buffer starts 0x40 bytes below rbp and the saved RIP lives at rbp+8, so the distance is 0x40 + 8 = 0x48 bytes — 72 decimal. That many filler bytes precede the return-address overwrite.",
        },
        hints: [
          "Anchor both endpoints to the frame pointer: where the buffer begins, and where the return slot sits.",
          "The saved return address occupies the slot sitting directly above the saved frame pointer.",
          "Add the buffer's distance below rbp to the return slot's distance above rbp, then convert to decimal.",
        ],
        guidewalk: [
          "Read the lea instruction to find the buffer's offset below rbp.",
          "Place the saved rbp and the saved return address relative to the same frame pointer.",
          "Sum the two legs of the journey — up to rbp, then past it — and report it in decimal bytes.",
        ],
        xp: 90,
        minutes: 20,
      },
      {
        id: "BIN-202-L2",
        idx: 2,
        title: "Cyclic Patterns: Measuring the Offset Exactly",
        brief: "Turn a crash value into an exact overflow offset with cyclic patterns.",
        theory: [
          {
            type: "p",
            text: "Filling the buffer with a wall of 'A's proves control (the crash value becomes 0x41414141…) but tells you nothing about **where** the overwrite happened. The fix is a **cyclic pattern**: a De Bruijn-style sequence in which every short window of bytes appears at most once. Feed it in, crash, read the value the CPU reports in RIP, and the value itself encodes its own position.",
          },
          {
            type: "code",
            lang: "python",
            caption: "pwntools does the bookkeeping",
            code: `>>> from pwn import *
>>> payload = cyclic(0x100)        # unique 4-byte windows over a-z A-Z 0-9
>>> io = process('./trainme') ; io.sendline(payload) ; io.wait()
# debugger reports the faulting value; feed it back:
>>> cyclic_find(0x61616162)        # value found in EIP after the crash
4                                  # -> 4 bytes of padding reach the slot
>>> p64(cyclic_find(0x6161616b6161616a)) is the 64-bit variant`,
          },
          {
            type: "table",
            head: ["Block letter", "Zero-based alphabet index", "Block begins at byte"],
            rows: [
              ["a", "0", "0"],
              ["b", "1", "4"],
              ["c", "2", "8"],
              ["d", "3", "12"],
              ["e", "4", "16"],
              ["f", "5", "20"],
            ],
          },
          {
            type: "p",
            text: "The generator's first blocks look like `aaaa`, `baaa`, `caaa`, `daaa` — each letter followed by filler a's. The taught shortcut: a block headed by the letter with alphabet index k begins at byte **4 times k**. The crash value does the lookup for you: on a little-endian machine the qword 0x61616166 decodes to the byte run f,a,a,a — the low byte is the block header, so the overwrite sits at 4 x 5 = twenty bytes into the pattern.",
          },
          {
            type: "p",
            text: "The endianness trap claims most first attempts. A register holds 0x61616162; the bytes in memory, in order, are 0x62, 0x61, 0x61, 0x61 — 'b' then filler — because little-endian stores the least significant byte first. Decode to bytes **before** matching against the pattern, and match against the excerpt you actually sent, not the one you think you sent.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Same math, wider words",
            text: "32-bit targets leak a 4-byte window into EIP; 64-bit targets leak 8 bytes into RIP. The anchoring trick is identical — the window's first byte (the register's low byte) is the block header that fixes the position.",
          },
        ],
        task: {
          prompt:
            "Your 64-bit training target crashed at `ret` after you fed it a cyclic pattern; the debugger reports RIP = 0x6161616b6161616a. The generator's first thirteen blocks (lowercase alphabet, `Xaaa` form) were: `aaaabaaacaaadaaaeaaafaaagaaahaaaiaaajaaakaaalaaamaaa`. Using the taught method, what is the exact byte offset from the start of the pattern to the saved RIP?",
          format: "A single integer.",
          example: "if the offset were 52 you would submit 52",
        },
        answer: {
          type: "input",
          accepted: ["36"],
          explain:
            "The low byte of the qword, 0x6a, is 'j' — the tenth letter, zero-based index 9 — and its block begins at 4 x 9 = 36 bytes into the pattern, confirmed by finding 'jaaa' in the excerpt. 36 bytes of padding precede the saved RIP.",
        },
        hints: [
          "Decode the crash qword into its eight bytes in memory order first — the endian conversion is the whole trick.",
          "The register's low byte is the block header letter; everything after it in the window is filler.",
          "Take that letter's zero-based alphabet index and multiply it by four; cross-check the block inside the excerpt.",
        ],
        guidewalk: [
          "Convert the qword to its byte sequence, respecting little-endian order.",
          "Identify the block-header letter and look up its zero-based alphabet index.",
          "Multiply that index by four and verify by locating the block in the supplied excerpt.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "BIN-202-L3",
        idx: 3,
        title: "Shellcode and the Environment: NX, Bytes, Alignment",
        brief: "Place shellcode that survives NX, bad bytes, and alignment rules.",
        theory: [
          {
            type: "p",
            text: "**Shellcode** is machine code that carries no address assumptions — it runs wherever it lands. The classic goal on Linux x86-64 is a direct `execve(\"/bin/sh\", NULL, NULL)`: set rax to the syscall number, rdi to a pointer to the path string, zero rsi and rdx, then `syscall`. No libc, no imports, no relocation — the raw kernel interface only.",
          },
          {
            type: "code",
            lang: "nasm",
            caption: "A 24-byte synthetic execve stub, no null bytes",
            code: `        xor    esi, esi                 ; rsi = 0  (argv NULL)
        push   rsi                      ; 8 NUL bytes on stack (terminator)
        movabs rdi, 0x68732f6e69622f2f  ; rdi = "//bin/sh" (8 ascii bytes)
        push   rdi                      ; string sits on the stack now
        mov    rdi, rsp                 ; rdi -> "/bin/sh"
        xor    edx, edx                 ; rdx = 0  (envp NULL)
        push   0x3b
        pop    rax                      ; rax = 59 = execve
        syscall                         ; ring 0 does the rest`,
          },
          {
            type: "p",
            text: "The environment imposes byte-level rules. If your delivery channel is `strcpy` or any NUL-terminated copy, a 0x00 in the shellcode ends the write — the stub above avoids NULs by construction (the double slash keeps the string a full eight bytes). Bad characters extend beyond NULs per target: filters that drop 0x0a, 0x0d, or terminal-escape bytes. When raw bytes cannot be avoided, **encode**: xor the payload with a key and prepend a tiny decoder stub.",
          },
          {
            type: "p",
            text: "**NX** (the W^X policy) marks the stack and heap non-executable: shellcode you splice into a stack buffer faults the moment rip lands on it. NX does not stop you from *writing* there, and it never makes existing executable pages safe — `.text` stays R+X. The consequence is historical: the ret2lic… — no, the ROP techniques of BIN-303 exist precisely because injected bytes stopped executing. On an NX-less training build, the injected stub still runs directly.",
          },
          {
            type: "p",
            text: "**Alignment** is the quiet killer. The System V ABI requires rsp to be 16-byte aligned at call boundaries; libc functions using `movaps` (SSE) fault on a misaligned stack even when every other register is perfect. The standard cures: an extra `ret` gadget in the chain to slide rsp by 8, or padding before the payload. Placement is the other half: fill the front of the buffer with a NOP sled (0x90), put the stub after it, and point the hijacked rip into the sled.",
          },
          {
            type: "callout",
            tone: "warn",
            title: "Stack addresses drift",
            text: "A stack address you compute offline shifts with every byte of environment and argument differences — argv/envp push your buffer around. Compute the address at crash time from the target itself, or make your landing zone (the sled) wide enough to absorb the drift.",
          },
          {
            type: "list",
            items: [
              "Byte budget: no NULs through string transports; no filter-prohibited bytes",
              "Length: the stub plus sled must fit the writable window",
              "Placement: sled from the buffer start, stub after it, rip into the sled",
              "Alignment: mind the 16-byte ABI rule if any libc call is involved",
            ],
          },
        ],
        task: {
          prompt:
            "Your NOP sled will occupy the first 96 bytes of a buffer whose base is 0x7ffd0c9a0, and your 24-byte execve stub follows immediately after the sled. What exact address must you write into the saved RIP so that execution lands on the stub's first byte?",
          format: "A hex address like 0x7ffd…",
          example: "if the stub began at 0x7ffd0d110 you would submit 0x7ffd0d110",
        },
        answer: {
          type: "input",
          accepted: ["0x7ffd0ca00"],
          explain:
            "The sled covers buffer offsets 0 through 95, so the stub's first byte sits at base + 96 = 0x7ffd0c9a0 + 0x60 = 0x7ffd0ca00 — and it lands 16-byte aligned by construction, so even SSE-touching code would be safe.",
        },
        hints: [
          "The sled ends where it ends: count its stated length from the buffer's base address.",
          "The return address must equal the address of the stub's first byte, which is the sled length past the base.",
          "Convert the sled length to hexadecimal and add it to the buffer base — keep full column discipline.",
        ],
        guidewalk: [
          "Note the sled's length in bytes from the task data.",
          "Convert that length into hexadecimal for clean addition.",
          "Add it to the buffer's base address and report the resulting hex address.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "BIN-202-L4",
        idx: 4,
        title: "Capstone: Offset Under Exam Conditions",
        brief: "Compute a real-world overflow offset from a pattern excerpt under exam conditions.",
        theory: [
          {
            type: "p",
            text: "Exam conditions mean: no tool output to lean on, just a crash value, a pattern excerpt, and your method. The method is unchanged — decode the register value to bytes in memory order, find the block header byte, convert it to its alphabet index, and multiply by four. The excerpt is your ground truth for verification; the arithmetic is your answer.",
          },
          {
            type: "p",
            text: "Two habits separate a fast answer from a slow one. First, write the byte decoding out before doing anything clever: the qword's least significant byte is the anchor, and the remaining bytes are the tail you can largely ignore for the lookup. Second, verify before you answer — the decoded block must appear in the excerpt at exactly the position your arithmetic claims. If the arithmetic puts the block at four times the letter's index, that slot in the excerpt should hold the matching letter followed by filler; any mismatch means you mis-decoded the endianness, not that the method failed.",
          },
          {
            type: "table",
            head: ["Anchor byte", "Zero-based index", "Window begins at"],
            rows: [
              ["a", "0", "0"],
              ["b", "1", "4"],
              ["c", "2", "8"],
              ["d", "3", "12"],
              ["e", "4", "16"],
              ["f", "5", "20"],
            ],
          },
          {
            type: "list",
            items: [
              "Trap one: counting blocks from one instead of zero — the table is zero-based",
              "Trap two: forgetting endianness and matching the reversed byte run",
              "Trap three: staring at the filler a's instead of the single header byte",
              "Verification habit: locate the decoded block inside the excerpt before answering",
            ],
          },
          {
            type: "code",
            lang: "python",
            caption: "How you would verify with tooling after the exam",
            code: `>>> from pwn import *
>>> cyclic_find(0x61616162)     # the 32-bit worked check
4
# for a qword: cyclic_find(0x6161616b6161616a)
# returns the same window start — byte-order handled internally`,
          },
          {
            type: "callout",
            tone: "info",
            title: "What you do with the number",
            text: "The offset is the payload skeleton: that many filler bytes, then the address you want rip to hold. Every later technique — ROP chains, stack pivots — still starts from this measurement.",
          },
        ],
        task: {
          prompt:
            "Exam conditions. A 64-bit training target crashed with RIP = 0x6161617661616175 after a cyclic-pattern overflow. Your generator's excerpt, the first twenty-six blocks over the lowercase alphabet: `aaaabaaacaaadaaaeaaafaaagaaahaaaiaaajaaakaaalaaamaaanaaaoaaapaaaqaaaraaasaaataaauaaavaaawaaaxaaayaaazaaa`. What is the byte offset from the pattern's start to the saved RIP?",
          format: "A single integer.",
          example: "a different crash yielding offset 60 would be answered 60",
        },
        answer: {
          type: "input",
          accepted: ["80"],
          explain:
            "The low byte of the qword, 0x75, is 'u' — zero-based alphabet index twenty — so its block begins at 4 x 20 = 80, verifiable by locating 'uaaa' in the excerpt. The saved RIP sits 80 bytes into the pattern.",
        },
        hints: [
          "Decode the qword to its eight bytes in memory order before anything else — endianness first.",
          "The distinctive byte is the window's first one; the other seven are filler that follows it.",
          "Take that byte's zero-based alphabet index and multiply it by four to get the window's start.",
        ],
        guidewalk: [
          "Decode the crash qword into its byte sequence in memory order.",
          "Identify the block-header letter and find its zero-based alphabet index from the taught table.",
          "Multiply that index by four and confirm the block's position against the excerpt.",
        ],
        xp: 140,
        minutes: 40,
      },
    ],
    assessment: {
      title: "BIN-202 Certification Check",
      questions: [
        {
          q: "What is the root cause that lets a stack buffer overflow hijack control flow?",
          options: [
            "ASLR randomizes the stack too slowly to matter",
            "The stack grows downward into the heap",
            "C copy functions trust the caller's length — the CPU has no bounds check, so bytes continue onto the saved return address",
            "Return addresses are cached in registers between calls",
          ],
        },
        {
          q: "What is the purpose of a cyclic (De Bruijn-style) pattern when finding an offset?",
          options: [
            "It pads the buffer to a fixed size before the crash",
            "It makes every short byte-window unique, so a crash register value maps back to an exact position",
            "It encrypts the payload so IDS cannot parse it",
            "It aligns the stack to 16 bytes before the return",
          ],
        },
        {
          q: "With NX enabled, which of these still executes successfully?",
          options: [
            "Shellcode written directly into the stack buffer",
            "A ROP chain that only executes existing executable-page bytes",
            "A payload staged in .bss marked writable",
            "Self-modifying code in the heap",
          ],
        },
        {
          q: "The classic movaps crash inside libc during an exploit happens because…",
          options: [
            "rsp is not 16-byte aligned when the SSE instruction executes",
            "a null byte lands in rax and corrupts it",
            "the stack canary fired at function exit",
            "the GOT was already made read-only",
          ],
        },
        {
          q: "You measure that the saved RIP sits at pattern offset 120. The payload skeleton is…",
          options: [
            "120 bytes of filler, then the value you want in RIP",
            "the target address repeated 120 times",
            "shellcode first, then 120 bytes of padding",
            "the buffer address, then 120 filler bytes",
          ],
        },
      ],
      answers: [
        { idx: 2, why: "Memory-copy primitives move exactly the byte count they are told to; nothing on the CPU checks that the destination frame ends where the buffer does." },
        { idx: 1, why: "Uniqueness of each window is what converts the crashed register value back into the distance from the pattern's start to the overwrite point." },
        { idx: 1, why: "ROP never writes or executes new code — it sequences existing gadgets on already-executable pages, which NX cannot block." },
        { idx: 0, why: "movaps demands 16-byte aligned operands; an rsp that misses the ABI alignment boundary at the call faults inside the libc routine." },
        { idx: 0, why: "Offset-many filler bytes followed by the replacement address is the entire payload skeleton; everything else decorates it." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "BIN-303",
    code: "BIN-303",
    title: "Binary Exploitation II: Format Strings & ROP",
    level: "hard",
    summary:
      "The two techniques that carry exploitation past modern mitigations: format-string bugs that read and write wherever the vararg walk leads, and ROP chains that execute nothing but the binary's own bytes — closed out with mitigation interplay and a minimal-chain capstone.",
    hours: 6,
    lessons: [
      {
        id: "BIN-303-L1",
        idx: 1,
        title: "Format Strings: Reading the Stack You Shouldn't",
        brief: "Walk printf's vararg path to leak the right stack slot.",
        theory: [
          {
            type: "p",
            text: "The bug is one missing argument: `printf(user_input)` instead of `printf(\"%s\", user_input)`. The first parameter of printf is the format — so the user's bytes become the program. Every specifier in that string then demands a value from the **vararg walk**, and printf will happily fetch arguments that were never passed: whatever happens to sit in the registers and stack slots the walk reaches.",
          },
          {
            type: "table",
            head: ["Specifier", "What printf does with it", "Danger class"],
            rows: [
              ["%x", "prints the next vararg as hex, no type check", "stack disclosure"],
              ["%p", "prints the next vararg as a pointer", "address disclosure"],
              ["%s", "dereferences the next vararg and prints the string there", "arbitrary read"],
              ["%n", "writes the chars-printed-so-far count to the pointer", "arbitrary write"],
              ["%N$x / %N$p", "positional: jumps straight to the Nth vararg in the walk", "targeted read"],
            ],
          },
          {
            type: "p",
            text: "The walk on x86-64 is deterministic. The call `printf(fmt)` puts fmt in rdi; the next five argument positions map to rsi, rdx, rcx, r8, r9 — **five register reads**. The sixth position onward comes off the caller's stack: the first stack slot is what `%6$p` shows, the next slot up is `%7$p`, and in general `%N$p` reads **stack slot N minus six**. That one-line mapping is how you aim a leak at the canary or a saved libc pointer instead of dumping blindly.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A blind probe turning into a map",
            code: `$ ./trainfmt <<< '%p %p %p %p %p %p %p %p'
0x1 0x7f2b14c0e0 (nil) 0x25 0x7ffd0ca000 0x7ffd0ca0c0 0x55d4401160 0x7ffd0ca0e0
     ^reg  ^reg      ^reg  ^reg ^reg ^stack slot 0  ^slot 1  ...
# positional form aims directly:
$ ./trainfmt <<< '%8$p'
0x7ffd0ca0c0`,
          },
          {
            type: "callout",
            tone: "warn",
            title: "%n changes the game",
            text: "Reading is disclosure; %n is a write primitive — the number of characters printed so far lands at the address in that vararg. Modern glibc refuses %n in some fortified contexts, and a wrong pointer crashes instantly — but the technique is the historical bridge from leak to full arbitrary write.",
          },
          {
            type: "list",
            items: [
              "Leak menu item one: the stack canary, then replay it over the overflow",
              "Leak menu item two: saved libc pointers, minus a known symbol offset = libc base",
              "Leak menu item three: PIE code pointers, resolving gadget addresses",
              "Aim with %N$p using the slot math rather than dumping the whole stack",
            ],
          },
        ],
        task: {
          prompt:
            "While leaking with %p you discover the stack canary lives in **stack slot 9** of printf's walk (slot 0 being the first stack value the walk reaches, immediately after the five register reads). Using the taught positional mapping, which specifier number N in `%N$p` leaks the canary?",
          format: "A single integer.",
          example: "if the index were 19 you would submit 19",
        },
        answer: {
          type: "input",
          accepted: ["15"],
          explain:
            "The five register reads take positional slots one through five, and stack slot j maps to N = j + 6 — so slot 9 is read by N = 9 + 6 = 15. %15$p prints the canary directly.",
        },
        hints: [
          "Count the register-based reads first: they occupy the lowest positional numbers before any stack value appears.",
          "Each positional specifier past the register reads steps exactly one eight-byte stack slot upward.",
          "Add the slot number to the count of register reads to obtain the positional specifier index.",
        ],
        guidewalk: [
          "Recall how many vararg positions the walk consumes in registers before touching the stack.",
          "Translate the target slot number into a positional index with the taught offset.",
          "Verify the mapping with the general form: specifier index equals slot plus the register count.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "BIN-303-L2",
        idx: 2,
        title: "ROP: Gadgets, Chains, and the rsp Ledger",
        brief: "Track rsp through a live ROP chain, entry by entry.",
        theory: [
          {
            type: "p",
            text: "NX removed the 'inject and jump' play, but the binary's own pages remain executable. **Return-oriented programming** hijacks rip exactly as an overflow always did, then feeds the CPU a sequence of `ret` hops through instruction snippets already present in the image. A **gadget** is any short sequence ending in `ret` — most usefully `pop reg ; ret`, which loads one register from the chain and continues.",
          },
          {
            type: "code",
            lang: "nasm",
            caption: "Gadget anatomy and discovery",
            code: `; "pop rdi ; ret" is exactly two bytes:  5f c3
$ ROPgadget --binary trainrop | grep "pop rdi"
  0x000000000040117a : pop rdi ; ret
$ ROPgadget --binary trainrop | grep "pop rsi"
  0x000000000040118a : pop rsi ; pop r15 ; ret

; multi-pop gadgets come from misaligned decoding of the same
; bytes compilers emitted for other purposes — that is the trick`,
          },
          {
            type: "p",
            text: "A chain in memory is just an array of 8-byte entries. Execution is a ledger: the hijacked `ret` pops the first gadget's address; each `pop` inside a gadget consumes one more entry into a register; the gadget's final `ret` consumes the next entry as the new rip. Therefore a gadget occupies **one plus its pop count** entries — `pop rdi ; ret` takes two, `pop rsi ; pop r15 ; ret` takes three, a bare `ret` takes one. To know where rsp points at any instant, count entries consumed since the chain's start.",
          },
          {
            type: "table",
            head: ["Chain entry sequence", "Consumer", "rsp after"],
            rows: [
              ["[C+0]  pop rdi ; ret", "hijacked ret pops it", "C+8"],
              ["[C+8]  value", "the gadget's pop", "C+16"],
              ["[C+16] pop rsi ; pop r15 ; ret", "the first gadget's ret", "C+24"],
              ["[C+24] value, [C+32] value", "the second gadget's two pops", "C+40"],
              ["[C+40] next gadget", "the second gadget's final ret", "C+48"],
            ],
          },
          {
            type: "p",
            text: "Why this defeats NX: nothing new is ever written as code. The only bytes the CPU fetches as instructions live on pages that were executable before you arrived; the writable stack holds **data** — addresses and arguments — not instructions. NX's model has nothing to object to.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Tooling that builds the ledger for you",
            text: "pwntools' ROP object and ROPgadget/ropper enumerate gadgets; but under exam conditions you count entries by hand exactly as in the table — the ledger never lies.",
          },
        ],
        task: {
          prompt:
            "Your overflow lands a chain so the vulnerable `ret` pops entry [C] into rip, with C = 0x7ffd0ba00. Layout: [C] = address of `pop rdi ; ret`; [C+8] = a value for rdi; [C+16] = address of `pop rsi ; pop r15 ; ret`; [C+24] and [C+32] = that gadget's two values; [C+40] = the address of the gadget that runs next. The second gadget's final `ret` has just fired and popped [C+40]. What is the value of rsp at this instant?",
          format: "A hex value like 0x7ffd…",
          example: "if rsp landed at 0x7ffdc00040 you would submit 0x7ffdc00040",
        },
        answer: {
          type: "input",
          accepted: ["0x7ffd0ba30"],
          explain:
            "Six entries have been consumed: the first gadget's address (popped by the hijack ret), its popped value, the second gadget's address, its two popped values, and the next gadget's address. Six 8-byte entries is 0x30, so rsp = 0x7ffd0ba00 + 0x30 = 0x7ffd0ba30 — pointing at the operand slot that follows.",
        },
        hints: [
          "Every pop and every ret in the sequence consumes exactly one eight-byte entry from the chain.",
          "Tally the entries consumed by the initial hijack ret together with both gadgets' pops and rets.",
          "Advance the chain's base by that many entries using careful hexadecimal addition.",
        ],
        guidewalk: [
          "List every pop and ret executed from the moment the saved return address fired.",
          "Count one entry per pop and per ret to get the total consumed.",
          "Add that total times eight bytes onto the chain base in hex arithmetic.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "BIN-303-L3",
        idx: 3,
        title: "Mitigation Interplay: NX, ASLR, Canary, RELRO",
        brief: "Compute a libc base from one leaked pointer.",
        theory: [
          {
            type: "table",
            head: ["Mitigation", "What it randomizes or locks", "What it blocks"],
            rows: [
              ["NX / W^X", "page permissions: stack and heap RW, never X", "executing injected bytes"],
              ["Stack canary", "a random value below the saved RIP, checked at return", "linear overflow into the return address"],
              ["ASLR", "stack, heap, mmap, and image base addresses per run", "hardcoded addresses in payloads"],
              ["PIE", "the executable image itself becomes position-independent", "fixed gadget addresses without a leak"],
              ["Full RELRO", "GOT resolved at startup, then read-only", "GOT entry overwrites"],
            ],
          },
          {
            type: "p",
            text: "Mitigations interact, and the interactions define your plan. NX plus ASLR used to end the game — but ROP needs only executable bytes (defeating NX) and correct addresses (defeating ASLR via **one leak**). A canary stops the classic linear smash, yet a format string can **print** the canary and replay it. Full RELRO closes the GOT-overwrite route, but a ROP chain that never touches the GOT never notices. No single switch is absolute; the matrix is.",
          },
          {
            type: "code",
            lang: "text",
            caption: "The leak defeats ASLR: relocation arithmetic",
            code: `leaked:  read @ 0x7f0055c2f0        (from a format-string %p)
known:   read sits 0x2f0 above this libc's base (build-specific)
base   = 0x7f0055c2f0 - 0x2f0 = 0x7f0055c000
system = base + build's system offset    ; every symbol now resolves`,
          },
          {
            type: "p",
            text: "The arithmetic is the whole method: an absolute leaked address minus that symbol's **offset inside its library** yields the mapping base; adding any other symbol's offset yields its runtime address. The offsets are constants of the build (fixed once you know the libc build), which is why attackers fingerprint libc versions religiously — and why leaking one pointer is equivalent to leaking all of them.",
          },
          {
            type: "callout",
            tone: "info",
            title: "checksec is the pre-flight",
            text: "Before planning any technique, read the flags: RELRO full or partial, canary present, NX, PIE, and the Fortify level. Each row of that output is one column of the interplay matrix above.",
          },
          {
            type: "list",
            items: [
              "NX alone: ROP proceeds — executable bytes are everywhere in the image",
              "ASLR alone: one leak plus build offsets neutralizes it",
              "Canary alone: leak it, or corrupt in a non-linear order",
              "Full RELRO alone: skip GOT overwrites entirely — attack return paths instead",
            ],
          },
        ],
        task: {
          prompt:
            "A format-string leak printed the address of read() as 0x7ff8a1e4c0. In this training libc build, read sits 0x21c0 bytes above the library's mapping base. Apply the taught relocation arithmetic and compute the libc mapping base.",
          format: "A hex value like 0x7ff8…",
          example: "if the base were 0x7ff8a1f000 you would submit that value",
        },
        answer: {
          type: "input",
          accepted: ["0x7ff8a1c300"],
          explain:
            "Subtract the symbol's in-library offset from the leaked absolute address: 0x7ff8a1e4c0 - 0x21c0 = 0x7ff8a1c300. Every other libc symbol resolves by adding its own offset to this base.",
        },
        hints: [
          "The mapping base is the leaked absolute address minus the symbol's offset within its library.",
          "Do the subtraction in hexadecimal with steady column alignment; borrow carefully.",
          "Check yourself by adding the offset back to your candidate base and matching the leak.",
        ],
        guidewalk: [
          "Write the leaked symbol address and the known in-library offset in aligned columns.",
          "Subtract the offset from the leak to get the mapping base.",
          "Verify by re-adding the offset to the base and comparing against the leaked value.",
        ],
        xp: 120,
        minutes: 35,
      },
      {
        id: "BIN-303-L4",
        idx: 4,
        title: "Capstone: Minimal Chain for execve",
        brief: "Count the minimal ROP chain that reaches execve.",
        theory: [
          {
            type: "p",
            text: "Engineering a chain is an optimization under constraints. The syscall needs its registers loaded; each load costs a gadget; each gadget costs entries; every entry is eight bytes you must fit in the writable window. A minimal chain uses one gadget per required register, prefers multi-pop gadgets when one gadget can load two registers, and skips anything that is merely convenient.",
          },
          {
            type: "p",
            text: "For `execve(\"/bin/sh\", NULL, NULL)` the register contract is fixed: rax carries the syscall number, rdi points at the path string, rsi and rdx are NULL, then a `syscall` gadget fires. Direct syscalls need no stack alignment fix — the kernel entry does not run SSE userspace prologues the way libc does — so no padding entries belong in a minimal syscall chain.",
          },
          {
            type: "p",
            text: "Counting errors cluster in three places. The multi-pop gadget is the classic trap: each pop it performs is one more entry, so a two-pop gadget costs three entries total rather than the single entry its address line suggests. The second trap is the tail: a `syscall` gadget pops nothing, so it contributes exactly its own address — people either forget that entry entirely or overcount a phantom operand after it. The third is phantom padding: alignment entries belong only when a libc function with SSE expectations sits in the chain, and a pure syscall route has none. Audit each of those three spots in your tally before trusting the total.",
          },
          {
            type: "table",
            head: ["Gadget shape", "Entries it consumes", "Breakdown"],
            rows: [
              ["ret", "one", "its address only"],
              ["pop rdi ; ret", "two", "address plus the one value it pops"],
              ["pop rsi ; pop r15 ; ret", "three", "address plus two popped values"],
              ["pop rdx ; ret", "two", "address plus one popped value"],
            ],
          },
          {
            type: "list",
            items: [
              "List the registers the target operation strictly requires",
              "Pick the cheapest gadget per register from the inventory",
              "Count each gadget as one entry per pop plus its own address entry",
              "The tail gadget (syscall / call target) contributes its address alone",
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "Minimal means minimal",
            text: "Extra `ret` alignment padding is only owed to libc callees that touch SSE — a raw syscall deserves none. Counting convenience padding into a 'minimal' chain is the classic capstone error.",
          },
        ],
        task: {
          prompt:
            "Gadget inventory of a training binary: `pop rax ; ret` at 0x40117a, `pop rdi ; ret` at 0x401182, `pop rsi ; pop r15 ; ret` at 0x40118a, `pop rdx ; ret` at 0x40119a, and `syscall` at 0x4011a2. Goal: `execve(\"/bin/sh\", NULL, NULL)` with every address already known (no leak stage, and rax must carry the execve syscall number). Counting every 8-byte entry your chain writes — each gadget address and each value a gadget pops — what is the minimal chain length?",
          format: "A single integer.",
          example: "if the count came to 6 you would submit 6",
        },
        answer: {
          type: "input",
          accepted: ["10"],
          explain:
            "execve needs rax, rdi, rsi and rdx loaded plus the syscall itself: pop rax;ret (2 entries) + pop rdi;ret (2) + pop rsi;pop r15;ret (3) + pop rdx;ret (2) + syscall (1) = 10 entries. Nothing is skippable, so 10 is minimal.",
        },
        hints: [
          "List the registers the syscall strictly requires before any gadget picking — that fixes the gadget set.",
          "Cost each chosen gadget as its own address entry plus one entry per register it pops.",
          "The syscall gadget contributes only its own single address entry — nothing pops from it.",
        ],
        guidewalk: [
          "Enumerate the registers execve requires and match each to the cheapest inventory gadget.",
          "Convert each gadget into its entry cost using the taught counting rule.",
          "Sum the entry costs across the register loads and the final syscall gadget.",
        ],
        xp: 160,
        minutes: 50,
      },
    ],
    assessment: {
      title: "BIN-303 Certification Check",
      questions: [
        {
          q: "In a `printf(user_input)` bug, what does `%x` actually read?",
          options: [
            "the format string's own bytes",
            "whatever value the vararg walk lands on next — registers first, then stack slots",
            "the return address of printf",
            "the program's environment variables",
          ],
        },
        {
          q: "Why does a ROP chain defeat NX?",
          options: [
            "It marks the stack executable at runtime",
            "It re-randomizes memory before each gadget",
            "It relies on a kernel privilege bug",
            "It executes only bytes that already live on executable pages — no new code is ever written",
          ],
        },
        {
          q: "What does FULL RELRO specifically kill?",
          options: [
            "Overwriting GOT entries after the linker has finished resolving them",
            "Format-string memory reads",
            "Stack-based buffer overflows",
            "Use-after-free on the heap",
          ],
        },
        {
          q: "A stack canary stops which technique?",
          options: [
            "A linear overflow that would otherwise smash the saved return address",
            "Leaking libc addresses with %p",
            "ROP chains entirely",
            "Heap metadata corruption",
          ],
        },
        {
          q: "A `pop rdi ; ret` gadget occupies how many 8-byte chain entries?",
          options: [
            "one — just its address",
            "two — its address plus the value it pops",
            "three — address, value, and a padding slot",
            "half an entry, since pop is one byte",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "The specifier walks the vararg sequence wherever it leads: five register reads first, then the caller's stack — none of it checked against real arguments." },
        { idx: 3, why: "Gadgets are existing executable bytes; NX only forbids executing newly written pages, which ROP never does." },
        { idx: 0, why: "Full RELRO resolves all GOT entries at startup with BIND_NOW and makes the table read-only, so runtime overwrites fail." },
        { idx: 0, why: "The canary guards the linear path from locals to the return address; leaks and non-linear corruption routes bypass it." },
        { idx: 1, why: "The gadget's own address plus the single value it pops — two entries, the canonical counting rule." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
  {
    slug: "BIN-304",
    code: "BIN-304",
    title: "Heap & Modern Mitigations",
    level: "hard",
    summary:
      "Memory corruption from the allocator's point of view: chunk anatomy and size math, use-after-free and fastbin dup mechanics, tcache hardening including safe-linking arithmetic, and a full allocation-trace audit as the capstone.",
    hours: 6,
    lessons: [
      {
        id: "BIN-304-L1",
        idx: 1,
        title: "Heap Layout and the Anatomy of a Chunk",
        brief: "Compute chunk sizes and usable space like the allocator does.",
        theory: [
          {
            type: "p",
            text: "The heap is the allocator's territory: memory obtained from the kernel via `brk` (the classic program break region) or `mmap` (for oversize requests), carved into **chunks**. Every malloc request maps to a chunk whose header the allocator maintains, and whose user area the caller owns. Exploitation of the heap is arithmetic on those headers — so the arithmetic comes first.",
          },
          {
            type: "code",
            lang: "text",
            caption: "One chunk, in use and free (64-bit glibc)",
            code: `chunk in use:
  +0x00  prev_size   -- only meaningful when the PREVIOUS chunk is free
  +0x08  size        -- chunk size | flags: &1 PREV_INUSE, &2 IS_MMAPPED, &4 NON_MAIN_ARENA
  +0x10  user data   -- the pointer malloc returns points HERE
  ...                -- fills out to the chunk's full size
next chunk header sits at chunk + size

chunk free (in a singly-linked bin):
  +0x10  fd          -- next free chunk in the bin (overlaps old user data)
  +0x18  bk / key    -- tcache: a key used for double-free detection`,
          },
          {
            type: "table",
            head: ["Field", "Size", "Meaning"],
            rows: [
              ["prev_size", "8 bytes", "Size of previous chunk — trusted only if that chunk is free"],
              ["size", "8 bytes", "Chunk size with the low three flag bits ORed in"],
              ["PREV_INUSE (bit 0)", "flag", "Previous chunk is in use — its prev_size is stale"],
              ["fd", "8 bytes", "Forward pointer chaining a free chunk into its bin"],
              ["user data", "size - 8", "What the caller actually gets to use"],
            ],
          },
          {
            type: "p",
            text: "The **rounding rule** on 64-bit glibc: a request of `req` bytes becomes a chunk of `max(0x20, (req + 8 + 0x0f) & ~0x0f)` — add one word of header overhead, then round up to 16-byte alignment, never below the minimum chunk. The subtle second half: while a chunk is **in use**, the *next* chunk's prev_size word is borrowable as this chunk's user data (it is stale by definition), so usable space is **chunk size minus 8**, not minus sixteen.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Worked size math, safe numbers",
            code: `malloc(0x18):  (0x18 + 8 + 0x0f) & ~0x0f = 0x20 chunk; usable 0x18
malloc(0x38):  (0x38 + 8 + 0x0f) & ~0x0f = 0x40 chunk; usable 0x38
malloc(0x28):  (0x28 + 8 + 0x0f) & ~0x0f = 0x30 chunk; usable 0x28
malloc(0x05):  minimum floor applies -> 0x20 chunk; usable 0x18`,
          },
          {
            type: "p",
            text: "Freed chunks are sorted into **bins** by size class. The fast path bins — fastbins — hold the small sizes (up to and including 0x80 chunk size by default) as single-linked LIFO lists. Larger frees first pass through the **unsorted bin**, a staging area the allocator consolidates and sorts into small and large bins on later mallocs. On top of all of that sits the per-thread cache, covered in lesson three.",
          },
          {
            type: "list",
            items: [
              "malloc path: tcache hit -> fastbin hit -> smallbin hit -> unsorted -> split from top",
              "Every free writes fd (and friends) into the old user area",
              "Chunk size always 16-aligned on 64-bit; minimum 0x20",
              "Usable size is chunk size minus one word — the next header's prev_size is shared",
            ],
          },
        ],
        task: {
          prompt:
            "Under the taught 64-bit glibc rules, a request of 0x99 bytes arrives at malloc. Compute the chunk size with the rounding rule, then state how many **usable** bytes the caller actually receives (remember what the next chunk lends while this one is in use).",
          format: "Hex like 0xNN or its decimal equivalent.",
          example: "if usable space were 0x50 you would submit 0x50 or 80",
        },
        answer: {
          type: "input",
          accepted: ["0xa8", "168"],
          explain:
            "request2size: (0x99 + 8 + 0x0f) & ~0x0f = 0xb0 for the chunk. Usable = 0xb0 - 8 = 0xa8 = 168 bytes, because the following chunk's prev_size word is usable while this chunk is in use.",
        },
        hints: [
          "Apply the rounding formula first: request plus one word of overhead, then align up to the allocator's granularity.",
          "Respect the minimum chunk floor — though this request is nowhere near it.",
          "Usable space is the chunk size minus a single word, because the next header's prev_size is borrowable while in use.",
        ],
        guidewalk: [
          "Run the request through the taught rounding rule to get the chunk size.",
          "Subtract the one borrowed word from that chunk size for usable space.",
          "Report the usable figure in hex, or its decimal equivalent.",
        ],
        xp: 100,
        minutes: 25,
      },
      {
        id: "BIN-304-L2",
        idx: 2,
        title: "Use-After-Free and the Fastbin Dup",
        brief: "Replay a fastbin dup and find when aliasing becomes visible.",
        theory: [
          {
            type: "p",
            text: "**Use-after-free** is the pattern behind half of all heap exploits: `free` returns the chunk to the allocator but does nothing to your pointer — the pointer still holds the address, it is simply *dangling*. The next same-size malloc reuses that chunk for a new owner. Every read or write through the stale pointer now lands on the new owner's data: a write of one object's fields through another object's pointer.",
          },
          {
            type: "code",
            lang: "c",
            caption: "The canonical UAF shape",
            code: `obj_t *a = malloc(0x68);
strcpy(a->name, "user");
free(a);                  // a dangles now; chunk enters the bin
obj_t *b = malloc(0x68);  // b receives a's old chunk (same size class)
b->handler = safe_fn;     // legitimate write to b

a->handler = evil_fn;     // UAF write: lands in b's memory,
                          // silently redirecting b's function pointer`,
          },
          {
            type: "p",
            text: "The **double free** is the same idea applied to the bin itself. Replay it with the bin modeled as a LIFO list (the training allocator of this lesson — tcache off, frees go to one fastbin): `free(A)` puts A on top; `free(B)` stacks B above it; `free(A)` again pushes A once more. The list now reads A, then B, then A again — **the same chunk is queued twice**, and the third allocation that pops from this bin hands out a chunk that a live pointer already owns. Two owners, one chunk: full type-confusion control.",
          },
          {
            type: "table",
            head: ["Action (in order)", "Bin state (top first)", "Legality"],
            rows: [
              ["free(A)", "A", "valid"],
              ["free(B)", "B -> A", "valid"],
              ["free(A) again", "A -> B -> A", "invalid: duplicate entry"],
              ["malloc", "B -> A", "hands out A (first copy)"],
              ["malloc", "A", "hands out B"],
              ["malloc", "empty", "hands out A AGAIN — aliasing visible"],
            ],
          },
          {
            type: "callout",
            tone: "warn",
            title: "What the allocator actually checks",
            text: "glibc's fastbin code catches only the *immediately consecutive* double free (the chunk being freed is the current bin top). Interleave a different chunk in between and the check passes silently — that is precisely the `free(A); free(B); free(A)` dance. Modern tcache adds a key-field check for its own bins, covered next lesson.",
          },
          {
            type: "list",
            items: [
              "Primitives from a dup: overlapping objects, forged fd for arbitrary allocation",
              "Detection discipline: replay the trace, not the intent — the list state is the truth",
              "Every allocation pops the most recently freed matching chunk",
              "The corruption becomes observable exactly when the duplicate entry is handed out",
            ],
          },
        ],
        task: {
          prompt:
            "Training allocator, tcache off, one fastbin modeled as a LIFO list. Trace: A = malloc(0x68); B = malloc(0x68); C = malloc(0x68); D = malloc(0x68); E = malloc(0x68); free(A); free(B); free(A); F = malloc(0x68); G = malloc(0x68); H = malloc(0x68); I = malloc(0x68); J = malloc(0x68). Counting each statement as one event numbered from the first malloc, at which event number does the allocator hand out a chunk that an earlier live pointer still owns — the moment the double free becomes visible?",
          format: "A single integer.",
          example: "if the aliased handout fell on event 9 you would submit 9",
        },
        answer: {
          type: "input",
          accepted: ["11"],
          explain:
            "The double free leaves A twice in the bin (list A -> B -> A). The post-corruption mallocs hand out A (to F, event 9), then B (to G, event 10), then A a second time (to H, event 11) — but F still owns that chunk, so event 11 is where the aliasing becomes visible.",
        },
        hints: [
          "Model the bin as a LIFO list and replay every free in the trace in strict order.",
          "The double free places one chunk into the list twice — track which pop hands out the duplicate.",
          "Number every statement from the first malloc and mark the pop that re-serves an already-owned chunk.",
        ],
        guidewalk: [
          "Write the bin state after each free, exactly as the worked table does.",
          "Serve each malloc from the top of the list, noting which original chunk each gets.",
          "Find the allocation that receives a chunk an earlier live pointer already owns and report its event number.",
        ],
        xp: 110,
        minutes: 30,
      },
      {
        id: "BIN-304-L3",
        idx: 3,
        title: "tcache and Allocator Hardening",
        brief: "Decode a safe-linked tcache pointer by hand.",
        theory: [
          {
            type: "p",
            text: "glibc 2.26 introduced the **thread cache**: per-thread arrays of bins, one per size class from 0x20 up through 0x410 in 0x10 steps, each holding up to seven chunks, served and filled LIFO — no locks, no arena contention. It was built for speed and shipped with essentially zero integrity checks, which made it the preferred exploitation surface for years. Each entry is singly linked: just an fd pointer.",
          },
          {
            type: "table",
            head: ["Size destination", "Range (chunk size)", "Structure"],
            rows: [
              ["tcache bin", "0x20 through 0x410, per size class", "singly linked, seven entries, LIFO"],
              ["fastbin", "up to 0x80 by default", "singly linked, LIFO, top-check"],
              ["unsorted bin", "staging for all larger frees", "doubly linked, consolidated on demand"],
              ["small / large bins", "below 0x400 / 0x400 and up", "doubly linked, sorted"],
            ],
          },
          {
            type: "p",
            text: "Hardening arrived in waves, and each wave has an exact meaning: glibc 2.29 stamped a **key** field into every tcache entry — on free it is set to the per-thread tcache pointer; on a later free of the same chunk, a matching key aborts with 'double free detected in tcache'. Size and alignment sanity checks appeared alongside. glibc 2.32 brought **safe-linking**: the fd pointer is no longer stored raw.",
          },
          {
            type: "code",
            lang: "text",
            caption: "Safe-linking: the stored fd is masked, not the pointer",
            code: `stored_fd = raw_next_chunk_address XOR (address_of_fd_field >> 12)

worked micro-example:
  fd field lives at 0x1000            ->  mask = 0x1000 >> 12 = 0x1
  raw next pointer is 0xdead000       ->  stored as 0xdead000 ^ 0x1 = 0xdead001
  decoding back: 0xdead001 ^ 0x1 = 0xdead000

the mask derives from WHERE the pointer is stored (its own address),
so two identical lists at different addresses store different bytes`,
          },
          {
            type: "p",
            text: "What safe-linking actually stops: the classic tcache poisoning where you leaked a stored fd, overwrote it with a target address, and the next-two mallocs landed wherever you chose. With safe-linking, a leaked fd is not a usable pointer and a forged fd is not decodable without knowing the storage address — you need a **heap leak alongside the fd leak**, or a partial overwrite lucky enough to survive the mask. It raises the cost of exploitation; leaks still defeat it.",
          },
          {
            type: "callout",
            tone: "info",
            title: "XOR is self-inverse",
            text: "Encoding and decoding use the same operation with the same mask — which is why the decode arithmetic in the task is identical to the encode arithmetic in the source. One leak of the chunk address and the protection dissolves.",
          },
        ],
        task: {
          prompt:
            "A training glibc runs with safe-linking. In a freed tcache entry, the fd field is stored at 0x55c0a2c0 and currently reads 0x55c5fafa. Decode the raw address of the next chunk in the bin.",
          format: "A hex value like 0x55c0…",
          example: "if the decoded pointer were 0x55c0b120 you would submit that value",
        },
        answer: {
          type: "input",
          accepted: ["0x55c0a6f0"],
          explain:
            "mask = 0x55c0a2c0 >> 12 = 0x55c0a. raw = stored XOR mask = 0x55c5fafa ^ 0x00055c0a = 0x55c0a6f0 — the next free chunk in that tcache bin.",
        },
        hints: [
          "The stored value is the raw pointer XOR the fd field's own address shifted right by twelve bits.",
          "Compute the shift on the storage address first; it collapses to the heap-region prefix with the low three digits gone.",
          "XOR the mask against the stored value column by column — the same operation decodes what it encoded.",
        ],
        guidewalk: [
          "Shift the fd field's address right by twelve bits to get the mask.",
          "Align the stored value and the mask in hexadecimal columns.",
          "XOR them digit by digit to recover the raw next-chunk address.",
        ],
        xp: 120,
        minutes: 40,
      },
      {
        id: "BIN-304-L4",
        idx: 4,
        title: "Capstone: Auditing an Allocation Trace",
        brief: "Audit a full allocation trace and find the invalid free.",
        theory: [
          {
            type: "p",
            text: "The capstone of heap work: given a raw allocation/free trace — exactly what a debugger script or a malloc hook emits — decide which operation is the corrupting one. The audit method is mechanical: maintain a ledger of who owns which chunk; every `malloc` takes the most recently freed matching chunk (LIFO); every `free` is legal only if the chunk being freed is currently allocated **to the pointer doing the freeing**.",
          },
          {
            type: "code",
            lang: "text",
            caption: "A mini audit, fully worked",
            code: `events (numbered from the first malloc):
  1  p = malloc(0x50)      p owns chunk P
  2  q = malloc(0x50)      q owns chunk Q
  3  free(p)               bin: P                    (legal)
  4  r = malloc(0x50)      r owns P (reused)         (legal)
  5  free(q)               bin: Q                    (legal)
  6  free(p)               p's chunk belongs to r now -> INVALID

verdict: event 6 is the corruption — it frees an in-use chunk
through a stale pointer, and the damage surfaces later, silently`,
          },
          {
            type: "table",
            head: ["Event kind", "Legality test", "Ledger update"],
            rows: [
              ["malloc", "always serves the bin top of that size", "owner becomes the new pointer"],
              ["free(X)", "chunk must currently be owned by X", "chunk re-enters the bin as top"],
              ["free of a reallocated chunk", "owner is someone else — invalid", "silent duplicate in the bin"],
              ["consequence", "next pops hand out owned chunks", "aliasing, overlap, corruption"],
            ],
          },
          {
            type: "p",
            text: "Why the invalid free is dangerous rather than loud: the chunk goes back into the bin while its new owner still uses it. Nothing crashes at the free itself — the corruption manifests at the *next* malloc, when the allocator hands one chunk to two owners, or at consolidation, when size fields the two owners both wrote no longer agree. In a real audit you hunt the event where ownership was violated, not the event where the crash finally printed.",
          },
          {
            type: "list",
            items: [
              "Number every line of the trace before reasoning — event indices are your citation",
              "Replay frees and mallocs strictly in order with a LIFO bin per size class",
              "Flag any free whose target is owned by a different live pointer",
              "Report the earliest invalid event; later chaos is downstream symptom",
            ],
          },
        ],
        task: {
          prompt:
            "Training allocator, one fastbin modeled as a LIFO list, tcache off. Audit this trace — every line below is one event, numbered from the first malloc: a = malloc(0x50); b = malloc(0x50); c = malloc(0x50); d = malloc(0x50); e = malloc(0x50); f = malloc(0x50); free(c); free(e); x = malloc(0x50); y = malloc(0x50); free(f); free(c). Which event number is the invalid free — the one whose chunk is currently allocated to another live pointer?",
          format: "A single integer.",
          example: "if the bad free were event 8 you would submit 8",
        },
        answer: {
          type: "input",
          accepted: ["12"],
          explain:
            "free(c) at event 7 is legal and c's chunk is handed to y at event 10. The second free(c) at event 12 frees a chunk that y owns — a silent double free that queues an in-use chunk back into the bin. Every other free in the trace targets a pointer that still owns its chunk.",
        },
        hints: [
          "Replay the frees and allocations as a LIFO ledger, tracking which pointer owns which chunk at each line.",
          "A free is legal only when its chunk is currently allocated to the pointer being freed — check ownership, not just syntax.",
          "Walk the trace line by line and find the free whose target chunk was already reused by a newer allocation.",
        ],
        guidewalk: [
          "Number the trace lines and record each allocation's chunk owner.",
          "Replay the frees into the LIFO bin and the mallocs popping from it, noting reuse.",
          "Mark the free whose target chunk a newer allocation already owns, and report its event number.",
        ],
        xp: 160,
        minutes: 50,
      },
    ],
    assessment: {
      title: "BIN-304 Certification Check",
      questions: [
        {
          q: "In a singly-linked free bin, a freed chunk's fd field holds…",
          options: [
            "the chunk's size field",
            "the address of the next free chunk in that bin",
            "the per-thread arena pointer",
            "the previous chunk's prev_size",
          ],
        },
        {
          q: "On 64-bit glibc, malloc(0x18) produces a chunk of what size?",
          options: ["0x30", "0x18", "0x20", "0x28"],
        },
        {
          q: "Safe-linking protects tcache and fastbin pointers by…",
          options: [
            "XOR-masking them with the storage address shifted right, so a plain leak is not enough to forge a valid fd",
            "encrypting them with a per-process random key",
            "checksumming every write through a CRC",
            "duplicating them into a shadow list",
          ],
        },
        {
          q: "Use-after-free means…",
          options: [
            "a pointer is dereferenced after the chunk it pointed to has been freed and possibly reallocated",
            "malloc returned a wild pointer outside the heap",
            "free() was called on a NULL pointer",
            "the heap arena ran out of memory",
          ],
        },
        {
          q: "glibc's tcache double-free detection works by…",
          options: [
            "lock-free reference counting on every chunk",
            "verifying a CRC over the chunk's user data",
            "asking the MMU for page ownership",
            "comparing the chunk's key field against the per-thread tcache pointer",
          ],
        },
      ],
      answers: [
        { idx: 1, why: "fd is the chain itself: each freed entry points at the next free chunk of the same size class in that bin." },
        { idx: 2, why: "Request 0x18 plus one word of overhead rounds up to the 0x20 minimum chunk size — alignment plus floor." },
        { idx: 0, why: "The stored fd is the raw pointer XOR its own storage address shifted right by twelve, so a leaked fd alone cannot serve as a forgery." },
        { idx: 0, why: "The pointer outlives the chunk; after reallocation the same address belongs to a new owner, and stale accesses hit their data." },
        { idx: 3, why: "The key field is stamped with the tcache pointer at free time; a matching key on a later free aborts the double free." },
      ],
      passScore: 4,
      xp: 150,
    },
  },
];
