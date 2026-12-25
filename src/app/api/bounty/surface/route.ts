import { NextResponse } from "next/server";
// Server-side only import of the seed content files. This route handler is
// server code, so the modules (and the planted bug dispositions inside them)
// never reach the client bundle — only the public surface crosses the wire.
import { BOUNTY_PROGRAMS } from "@/../prisma/content/bounty";
import { BOUNTY_VAULTPAY } from "@/../prisma/content/bounty-vaultpay";

const ALL_PROGRAMS = [...BOUNTY_PROGRAMS, BOUNTY_VAULTPAY];

export const dynamic = "force-dynamic";

/**
 * PUBLIC: the explorable surface (endpoint + simulated response) of one
 * program. The surface lives only in the seed content file — it is not part
 * of the DB schema — so this handler is the single sanctioned reader.
 */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  const program = ALL_PROGRAMS.find((p) => p.slug === slug);
  if (!program) {
    return NextResponse.json({ error: "Unknown program." }, { status: 404 });
  }
  return NextResponse.json({
    slug,
    surface: program.surface.map((s) => ({ path: s.path, method: s.method, response: s.response })),
  });
}
