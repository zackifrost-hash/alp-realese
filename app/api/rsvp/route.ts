import { NextResponse } from "next/server";
import { getInvitee, saveInvitee } from "@/lib/store";
import { rsvpOpen } from "@/lib/config";
import type { Rsvp } from "@/lib/types";

const s = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const inv = await getInvitee(s(body.token, 64));
  if (!inv) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!rsvpOpen()) return NextResponse.json({ error: "closed" }, { status: 403 });

  const attending = body.attending === true;
  const rsvp: Rsvp = {
    attending,
    name: s(body.name, 120) || inv.name,
    email: s(body.email, 160) || inv.email,
    phone: s(body.phone, 40),
    dietary: s(body.dietary, 400),
    message: s(body.message, 1000),
    respondedAt: new Date().toISOString(),
  };
  if (attending) {
    if (!rsvp.name || !rsvp.email || !rsvp.phone) return NextResponse.json({ error: "required" }, { status: 400 });
    if (body.adult !== true) return NextResponse.json({ error: "age" }, { status: 400 });
  }
  if (inv.type === "partner") {
    rsvp.company = s(body.company, 160);
    rsvp.role = s(body.role, 120);
    rsvp.orgNr = s(body.orgNr, 30);
    rsvp.overnight = attending && body.overnight !== false;
    rsvp.plusOne = attending && body.plusOne === true;
    rsvp.plusOneName = rsvp.plusOne ? s(body.plusOneName, 120) : "";
    rsvp.plusOneDietary = rsvp.plusOne ? s(body.plusOneDietary, 400) : "";
  }
  inv.rsvp = rsvp;
  await saveInvitee(inv);
  return NextResponse.json({ ok: true, rsvp });
}
