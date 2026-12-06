import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { listInvitees, saveInvitee, getInvitee, deleteInvitee, newToken } from "@/lib/store";
import type { Invitee, InviteType, Lang } from "@/lib/types";

export const dynamic = "force-dynamic";
const s = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const deny = () => NextResponse.json({ error: "unauthorized" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return deny();
  return NextResponse.json({ invitees: await listInvitees() });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return deny();
  const body = await req.json().catch(() => ({}));
  const items: unknown[] = Array.isArray(body.items) ? body.items.slice(0, 500) : [];
  const created: Invitee[] = [];
  for (const raw of items) {
    const it = raw as Record<string, unknown>;
    const name = s(it.name, 120);
    if (!name) continue;
    const now = new Date().toISOString();
    const inv: Invitee = {
      token: newToken(),
      type: (it.type === "partner" ? "partner" : "guest") as InviteType,
      name,
      email: s(it.email, 160),
      company: s(it.company, 160),
      lang: (it.lang === "en" ? "en" : "sv") as Lang,
      note: s(it.note, 500),
      createdAt: now,
      updatedAt: now,
    };
    await saveInvitee(inv);
    created.push(inv);
  }
  return NextResponse.json({ created });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return deny();
  const body = await req.json().catch(() => ({}));
  const inv = await getInvitee(s(body.token, 64));
  if (!inv) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (typeof body.name === "string") inv.name = s(body.name, 120) || inv.name;
  if (typeof body.email === "string") inv.email = s(body.email, 160);
  if (typeof body.company === "string") inv.company = s(body.company, 160);
  if (typeof body.note === "string") inv.note = s(body.note, 500);
  if (body.type === "guest" || body.type === "partner") inv.type = body.type;
  if (body.lang === "sv" || body.lang === "en") inv.lang = body.lang;
  if (body.clearRsvp === true) delete inv.rsvp;
  if (body.setStatus === "yes" || body.setStatus === "no") {
    const attending = body.setStatus === "yes";
    inv.rsvp = {
      ...(inv.rsvp || { name: inv.name, email: inv.email, phone: "", dietary: "", message: "" }),
      attending,
      overnight: inv.type === "partner" ? attending : undefined,
      respondedAt: new Date().toISOString(),
      message: (inv.rsvp?.message ? inv.rsvp.message + " " : "") + "(registrerat av admin)",
    };
  }
  await saveInvitee(inv);
  return NextResponse.json({ invitee: inv });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return deny();
  const token = new URL(req.url).searchParams.get("token") || "";
  await deleteInvitee(token);
  return NextResponse.json({ ok: true });
}
