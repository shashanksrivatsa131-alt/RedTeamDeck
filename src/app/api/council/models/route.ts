import { NextResponse } from "next/server";
import { publicCatalog } from "@/lib/models";

/** Public Model Council roster — the ten frontier families and their doctrines.
 *  No system prompts, no secrets: the persona prompts never leave the server. */
export async function GET() {
  return NextResponse.json({ models: publicCatalog() });
}
