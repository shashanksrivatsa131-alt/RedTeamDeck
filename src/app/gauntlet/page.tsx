import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { GauntletBoard, type PublicGauntletItem } from "@/components/gauntlet-board";

export const dynamic = "force-dynamic";

export const metadata = { title: "GAUNTLET-100" };

export default async function GauntletPage() {
  const user = await getCurrentUser();

  const [rows, solves] = await Promise.all([
    prisma.gauntletItem.findMany({ orderBy: { id: "asc" } }),
    user
      ? prisma.gauntletSolve.findMany({ where: { userId: user.id }, select: { itemId: true } })
      : Promise.resolve([] as { itemId: number }[]),
  ]);

  // PUBLIC payload only: id, category, title, prompt, points, difficulty — and
  // the mcq option texts (they render on the board). The `answer` column is
  // parsed server-side and its `accepted` list NEVER crosses the wire.
  const items: PublicGauntletItem[] = rows.map((r) => {
    const spec = JSON.parse(r.answer) as { type: string; options?: string[] };
    const item: PublicGauntletItem = {
      id: r.id,
      category: r.category,
      title: r.title,
      prompt: r.prompt,
      points: r.points,
      difficulty: r.difficulty,
    };
    if (spec.type === "mcq" && Array.isArray(spec.options)) item.options = spec.options;
    return item;
  });

  return <GauntletBoard items={items} solvedIds={solves.map((s) => s.itemId)} />;
}
