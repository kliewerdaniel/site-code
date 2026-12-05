import { NextResponse } from "next/server";
import { BOOK } from "@/config";

/* First-party hop to the Amazon listing.
   Every human-facing buy CTA points here instead of at Amazon directly, so
   (a) the destination can be changed in exactly one place — the BOOK config —
   and (b) `?src=<channel>` attributes the click to the surface that sent it.
   The `src` value is sanitized to [A-Za-z0-9_-], capped at 40 chars, and
   written to the function log: on Vercel that is a real (if provisional)
   counting sink until the author wires a durable one. The redirect itself is
   unconditional — there is one destination, the authoritative listing. */

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("src") ?? "";
  const src = raw.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40) || "direct";
  console.log(JSON.stringify({ hop: "go/amazon", src, t: Date.now() }));
  return NextResponse.redirect(BOOK.amazonUrl, 302);
}