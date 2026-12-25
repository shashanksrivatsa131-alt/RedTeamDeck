import Link from "next/link";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { StatusChip } from "@/components/bounty/status";
import { Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Bounty Reports" };

export default async function BountyReportsPage() {
  const user = await getCurrentUser();

  const back = (
    <Link href="/bounty" className="text-[12px] text-muted hover:text-accent inline-flex items-center gap-1 mb-3">
      <ArrowLeft size={13} /> Bug Bounty Hub
    </Link>
  );

  const [rows, programs] = await Promise.all([
    prisma.bountyReport.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.bountyProgram.findMany({ select: { slug: true, name: true } }),
  ]);
  const nameBySlug = new Map(programs.map((p) => [p.slug, p.name]));

  const valid = rows.filter((r) => r.status === "triaged-valid").length;
  const duplicate = rows.filter((r) => r.status === "duplicate").length;
  const outOfScope = rows.filter((r) => r.status === "out-of-scope").length;
  const totalReward = rows.reduce((sum, r) => sum + r.reward, 0);

  const stats = [
    { label: "triaged valid", value: String(valid), cls: "text-ok" },
    { label: "duplicate", value: String(duplicate), cls: "text-warn" },
    { label: "out of scope", value: String(outOfScope), cls: "text-accent" },
    { label: "reward earned", value: `$${totalReward.toLocaleString()}`, cls: "font-mono" },
  ];

  return (
    <div>
      {back}
      <div className="mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-black tracking-tight">My Reports</h1>
          <span className="chip">{rows.length} submitted</span>
        </div>
        <p className="text-muted text-[13.5px] mt-2 max-w-3xl leading-relaxed">
          Every report you have filed, with the triage engine&rsquo;s verdict and the reason behind it.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-3">
        {stats.map((s) => (
          <div key={s.label} className="card p-3.5">
            <div className="text-[10px] uppercase tracking-widest text-muted">{s.label}</div>
            <div className={`text-xl font-black mt-0.5 ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </div>

      {rows.length === 0 ? (
        <Empty title="No submissions yet" hint="Pick a program, probe its surface and file your first report." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="border-b border-edge text-[10px] uppercase tracking-widest text-muted text-left">
                <th className="px-4 py-2.5 font-semibold">Program</th>
                <th className="px-4 py-2.5 font-semibold">Endpoint</th>
                <th className="px-4 py-2.5 font-semibold">Bug class</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 font-semibold text-right">Reward</th>
                <th className="px-4 py-2.5 font-semibold">Triage note</th>
                <th className="px-4 py-2.5 font-semibold text-right">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-edge last:border-0 align-top">
                  <td className="px-4 py-2.5">
                    <Link href={`/bounty/${r.programSlug}`} className="font-semibold hover:text-accent">
                      {nameBySlug.get(r.programSlug) ?? r.programSlug}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11.5px] max-w-[220px] truncate" title={r.endpoint}>
                    {r.endpoint}
                  </td>
                  <td className="px-4 py-2.5">{r.submittedType}</td>
                  <td className="px-4 py-2.5">
                    <StatusChip status={r.status} />
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono whitespace-nowrap">
                    {r.reward > 0 ? `$${r.reward.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-muted max-w-[280px]">{r.triageReason}</td>
                  <td className="px-4 py-2.5 text-right text-muted whitespace-nowrap">
                    {r.createdAt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex justify-center mt-3">
          <Link href="/bounty" className="btn btn-sm">
            <ClipboardList size={13} /> Back to the hub
          </Link>
        </div>
      )}
    </div>
  );
}
