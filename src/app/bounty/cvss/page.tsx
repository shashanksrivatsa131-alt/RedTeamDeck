import Link from "next/link";
import { ArrowLeft, Calculator } from "lucide-react";
import { MD } from "@/components/md";
import { CvssCalculator } from "@/components/bounty/cvss-calculator";

export const metadata = { title: "CVSS v3.1 Calculator" };

export default function CvssPage() {
  return (
    <div>
      <Link href="/bounty" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
        <ArrowLeft size={13} /> Bug Bounty Hub
      </Link>

      <div className="mb-4">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/30 bg-accentsoft text-accent shrink-0">
            <Calculator size={18} />
          </span>
          <h1 className="text-2xl font-black tracking-tight">CVSS v3.1 Calculator</h1>
          <span className="chip">base score</span>
        </div>
        <p className="text-muted text-[13.5px] mt-2 max-w-3xl leading-relaxed">
          Score a finding before you file it. Toggle the eight base metrics and watch the base score, the vector
          string and the qualitative severity update live.
        </p>
      </div>

      <CvssCalculator />

      <div className="card p-4 mt-3">
        <div className="text-[10px] uppercase tracking-widest text-muted mb-2">Reading the base score</div>
        <div className="prose-red text-[13.5px]">
          <MD
            text={
              "The base score measures the **intrinsic severity** of a vulnerability: how it is reached (attack vector, complexity, privileges, user interaction), whether it spills past the vulnerable component (scope), and what it harms (confidentiality, integrity, availability).\n\nThe **exploitability subscore** reflects the effort to exploit — impact and exploitability are combined per the CVSS v3.1 equations into a single 0.0 – 10.0 score. Temporal and environmental modifiers are deliberately out of scope here; the base score is what belongs in a report.\n\nAttach the **vector string** to your bounty report alongside the evidence — it lets the triager sanity-check your severity claim in seconds."
            }
          />
        </div>
      </div>
    </div>
  );
}
