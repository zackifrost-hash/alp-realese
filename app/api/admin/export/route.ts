import { isAdmin } from "@/lib/auth";
import { listInvitees } from "@/lib/store";
import { siteUrl } from "@/lib/config";
import { statusOf } from "@/lib/types";

export const dynamic = "force-dynamic";

const esc = (v: unknown) => {
  const t = v === undefined || v === null ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(t) ? "'" + t : t; // avoid spreadsheet formula injection
  return /[";\n,]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

const sthlm = (d?: string) =>
  d ? new Date(d).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short", timeStyle: "short" }) : "";

export async function GET() {
  if (!(await isAdmin())) return new Response("unauthorized", { status: 401 });
  const rows = await listInvitees();
  const head = [
    "Status", "Typ", "Namn", "E-post", "Telefon", "Företag", "Roll", "Org.nr", "Övernattning",
    "+1", "+1 namn", "+1 kost", "Kost", "Meddelande", "Språk", "Öppnad", "Svarade", "Intern notering", "Länk",
  ];
  const status = { yes: "Ja", no: "Nej", pending: "Ej svarat" };
  const lines = rows.map((i) => {
    const r = i.rsvp;
    return [
      status[statusOf(i)], i.type === "partner" ? "Partner" : "Gäst", r?.name || i.name, r?.email || i.email,
      r?.phone, r?.company || i.company, r?.role, r?.orgNr, r?.overnight ? "Ja" : "", r?.plusOne ? "Ja" : "",
      r?.plusOneName, r?.plusOneDietary, r?.dietary, r?.message, i.lang.toUpperCase(),
      sthlm(i.openedAt), sthlm(r?.respondedAt), i.note, `${siteUrl()}/i/${i.token}`,
    ].map(esc).join(";");
  });
  const csv = "﻿" + [head.join(";"), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="alp-hideaway-osa.csv"`,
    },
  });
}
