"use client";

import { useMemo, useState } from "react";
import type { Invitee, InviteType, Lang } from "@/lib/types";
import { statusOf } from "@/lib/types";
import "./admin.css";

type Filter = "all" | "yes" | "no" | "pending" | "guest" | "partner";
const STATUS_LABEL = { yes: "Ja", no: "Nej", pending: "Ej svarat" } as const;

export default function Dashboard(props: { initial: Invitee[]; baseUrl: string; roomsTotal: number; open: boolean; deadline: string }) {
  const [rows, setRows] = useState<Invitee[]>(props.initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const link = (t: string) => `${props.baseUrl}/i/${t}`;

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  async function refresh() {
    const r = await fetch("/api/admin/invitees", { cache: "no-store" });
    if (r.status === 401) return (location.href = "/admin/login");
    const d = await r.json();
    setRows(d.invitees);
    flash("Uppdaterat");
  }

  const stats = useMemo(() => {
    const s = { total: rows.length, yes: 0, no: 0, pending: 0, opened: 0, people: 0, rooms: 0, plusOnes: 0, guestsYes: 0, partnersYes: 0, partners: 0, guests: 0 };
    for (const i of rows) {
      const st = statusOf(i);
      s[st]++;
      if (i.openedAt) s.opened++;
      if (i.type === "partner") s.partners++; else s.guests++;
      if (st === "yes") {
        s.people += 1 + (i.rsvp?.plusOne ? 1 : 0);
        if (i.rsvp?.plusOne) s.plusOnes++;
        if (i.type === "partner") { s.partnersYes++; if (i.rsvp?.overnight) s.rooms++; } else s.guestsYes++;
      }
    }
    return s;
  }, [rows]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((i) => {
      if (filter === "guest" || filter === "partner") { if (i.type !== filter) return false; }
      else if (filter !== "all" && statusOf(i) !== filter) return false;
      if (!needle) return true;
      return [i.name, i.email, i.company, i.rsvp?.company, i.rsvp?.name, i.note].some((v) => v?.toLowerCase().includes(needle));
    });
  }, [rows, filter, q]);

  const dietary = rows.filter((i) => statusOf(i) === "yes" && (i.rsvp?.dietary || i.rsvp?.plusOneDietary));

  async function patch(token: string, body: Record<string, unknown>) {
    const r = await fetch("/api/admin/invitees", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, ...body }) });
    if (!r.ok) return flash("Kunde inte spara");
    const d = await r.json();
    setRows((rs) => rs.map((x) => (x.token === token ? d.invitee : x)));
    flash("Sparat");
  }
  async function remove(i: Invitee) {
    if (!confirm(`Ta bort ${i.name}? Länken slutar fungera och eventuellt svar raderas. Det går inte att ångra.`)) return;
    const r = await fetch(`/api/admin/invitees?token=${i.token}`, { method: "DELETE" });
    if (r.ok) { setRows((rs) => rs.filter((x) => x.token !== i.token)); flash("Borttagen"); }
  }
  async function copy(t: string, text?: string) {
    await navigator.clipboard.writeText(text ?? link(t));
    setCopied(t); setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-brand">
          <img src="/img/alp-supply.webp" alt="" />
          <div>
            <strong>The ALP Hideaway</strong>
            <span>7 jan 2027 · Ellery Beach House · OSA {props.open ? `öppen till ${props.deadline.slice(0, 10)}` : "stängd"}</span>
          </div>
        </div>
        <div className="adm-actions">
          <button className="ab" onClick={refresh}>↻ Uppdatera</button>
          <a className="ab" href="/api/admin/export">⇩ Exportera CSV</a>
          <a className="ab ghost" href="/" target="_blank" rel="noreferrer">Visa sajten</a>
          <button className="ab ghost" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.href = "/admin/login"; }}>Logga ut</button>
        </div>
      </header>

      <main className="adm-main">
        <div className="kpis">
          <Kpi label="Inbjudna" value={stats.total} sub={`${stats.guests} gäster · ${stats.partners} partners`} />
          <Kpi label="Tackat ja" value={stats.yes} sub={`${stats.people} personer inkl. ${stats.plusOnes} st +1`} tone="yes" />
          <Kpi label="Tackat nej" value={stats.no} tone="no" />
          <Kpi label="Ej svarat" value={stats.pending} sub={`${stats.opened} av ${stats.total} har öppnat länken`} />
          <Kpi label="Rum bokade" value={`${stats.rooms} / ${props.roomsTotal}`} sub={`${props.roomsTotal - stats.rooms} rum kvar`} bar={stats.rooms / props.roomsTotal} />
        </div>

        <AddInvitees onCreated={(c) => { setRows((r) => [...r, ...c]); flash(`${c.length} inbjudningar skapade`); }} />

        <div className="toolbar">
          <div className="tabs">
            {([
              ["all", `Alla (${stats.total})`], ["yes", `Ja (${stats.yes})`], ["no", `Nej (${stats.no})`], ["pending", `Ej svarat (${stats.pending})`],
              ["guest", `Gäster (${stats.guests})`], ["partner", `Partners (${stats.partners})`],
            ] as [Filter, string][]).map(([k, l]) => (
              <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
          <input className="search" placeholder="Sök namn, företag, e-post…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="tbl">
          <div className="tr th">
            <span>Namn</span><span>Typ</span><span>Status</span><span>Detaljer</span><span>Länk</span><span></span>
          </div>
          {shown.length === 0 && <div className="empty">{rows.length ? "Inga träffar." : "Inga inbjudna ännu – lägg till gäster ovan så skapas personliga länkar."}</div>}
          {shown.map((i) => {
            const st = statusOf(i);
            const r = i.rsvp;
            const isOpen = openRow === i.token;
            return (
              <div key={i.token} className={`row ${isOpen ? "open" : ""}`}>
                <div className="tr" onClick={() => setOpenRow(isOpen ? null : i.token)}>
                  <span className="who">
                    <strong>{r?.name || i.name}</strong>
                    <small>{[r?.company || i.company, r?.email || i.email].filter(Boolean).join(" · ") || "—"}</small>
                  </span>
                  <span><em className={`tag ${i.type}`}>{i.type === "partner" ? "Partner" : "Gäst"}</em> <small className="lang">{i.lang.toUpperCase()}</small></span>
                  <span><em className={`st ${st}`}>{STATUS_LABEL[st]}</em>{!r && <small className="seen">{i.openedAt ? "öppnad" : "ej öppnad"}</small>}</span>
                  <span className="det">
                    {r?.attending && i.type === "partner" && <i title="Övernattning">{r.overnight ? "🛏 rum" : "ingen övernattning"}</i>}
                    {r?.plusOne && <i>+1 {r.plusOneName}</i>}
                    {(r?.dietary || r?.plusOneDietary) && <i>🍽 kost</i>}
                    {r?.message && <i>💬</i>}
                  </span>
                  <span onClick={(e) => e.stopPropagation()}>
                    <button className="ab sm" onClick={() => copy(i.token)}>{copied === i.token ? "Kopierad ✓" : "Kopiera länk"}</button>
                  </span>
                  <span className="chev">{isOpen ? "▴" : "▾"}</span>
                </div>
                {isOpen && <Detail i={i} link={link(i.token)} onPatch={(b) => patch(i.token, b)} onRemove={() => remove(i)} />}
              </div>
            );
          })}
        </div>

        {dietary.length > 0 && (
          <div className="panel">
            <h3>Kost & allergier (tackat ja)</h3>
            <ul className="diet">
              {dietary.map((i) => (
                <li key={i.token}>
                  {i.rsvp?.dietary && <span><b>{i.rsvp.name}</b>: {i.rsvp.dietary}</span>}
                  {i.rsvp?.plusOneDietary && <span><b>{i.rsvp.plusOneName || "+1"}</b> (+1 till {i.rsvp.name}): {i.rsvp.plusOneDietary}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Kpi({ label, value, sub, tone, bar }: { label: string; value: number | string; sub?: string; tone?: string; bar?: number }) {
  return (
    <div className={`kpi ${tone || ""}`}>
      <span>{label}</span>
      <b>{value}</b>
      {sub && <small>{sub}</small>}
      {bar !== undefined && <div className="bar"><div style={{ width: `${Math.min(100, bar * 100)}%` }} /></div>}
    </div>
  );
}

function Detail({ i, link, onPatch, onRemove }: { i: Invitee; link: string; onPatch: (b: Record<string, unknown>) => void; onRemove: () => void }) {
  const r = i.rsvp;
  const [note, setNote] = useState(i.note);
  const [name, setName] = useState(i.name);
  const [email, setEmail] = useState(i.email);
  const [company, setCompany] = useState(i.company);
  const fmt = (d?: string) => (d ? new Date(d).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm", dateStyle: "short", timeStyle: "short" }) : "—");
  const rowsInfo: [string, string | undefined][] = r
    ? [
        ["Svar", r.attending ? "Kommer" : "Kommer inte"], ["Namn", r.name], ["E-post", r.email], ["Telefon", r.phone],
        ...(i.type === "partner" ? ([["Företag", r.company], ["Roll", r.role], ["Org.nr", r.orgNr], ["Övernattning", r.attending ? (r.overnight ? "Ja" : "Nej") : "—"], ["+1", r.plusOne ? `${r.plusOneName || "(namn saknas)"}${r.plusOneDietary ? ` · kost: ${r.plusOneDietary}` : ""}` : "Nej"]] as [string, string | undefined][]) : []),
        ["Kost", r.dietary], ["Meddelande", r.message], ["Svarade", fmt(r.respondedAt)],
      ]
    : [];
  return (
    <div className="detail">
      <div className="dcol">
        <h4>Svar</h4>
        {r ? (
          <dl>{rowsInfo.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v || "—"}</dd></div>))}</dl>
        ) : (
          <p className="muted">Har inte svarat än. Länken {i.openedAt ? `öppnades ${fmt(i.openedAt)}` : "har inte öppnats"}.</p>
        )}
        <div className="btns">
          <button className="ab sm" onClick={() => onPatch({ setStatus: "yes" })}>Markera ja</button>
          <button className="ab sm" onClick={() => onPatch({ setStatus: "no" })}>Markera nej</button>
          {r && <button className="ab sm ghost" onClick={() => confirm("Nollställa svaret?") && onPatch({ clearRsvp: true })}>Nollställ svar</button>}
        </div>
      </div>
      <div className="dcol">
        <h4>Inbjudan</h4>
        <div className="mini">
          <label>Namn<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>E-post<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Företag<input value={company} onChange={(e) => setCompany(e.target.value)} /></label>
          <label>Typ
            <select value={i.type} onChange={(e) => onPatch({ type: e.target.value })}>
              <option value="guest">Gäst (inget rum)</option><option value="partner">Partner / retail (rum, +1)</option>
            </select>
          </label>
          <label>Språk
            <select value={i.lang} onChange={(e) => onPatch({ lang: e.target.value })}>
              <option value="sv">Svenska</option><option value="en">English</option>
            </select>
          </label>
          <label className="wide">Intern notering<textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Syns bara här" /></label>
        </div>
        <div className="btns">
          <button className="ab sm" onClick={() => onPatch({ name, email, company, note })}>Spara ändringar</button>
          <a className="ab sm ghost" href={link} target="_blank" rel="noreferrer">Öppna inbjudan</a>
          <button className="ab sm danger" onClick={onRemove}>Ta bort</button>
        </div>
        <p className="muted small">Skapad {fmt(i.createdAt)} · {link}</p>
      </div>
    </div>
  );
}

function AddInvitees({ onCreated }: { onCreated: (c: Invitee[]) => void }) {
  const [mode, setMode] = useState<"one" | "bulk">("one");
  const [f, setF] = useState({ name: "", email: "", company: "", type: "guest" as InviteType, lang: "sv" as Lang, note: "" });
  const [bulk, setBulk] = useState("");
  const [bulkType, setBulkType] = useState<InviteType>("guest");
  const [busy, setBusy] = useState(false);

  const parsed = useMemo(() => bulk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const c = l.split(/\t|;|,/).map((x) => x.trim());
    const typ = (c[3] || "").toLowerCase();
    const lng = (c[4] || "").toLowerCase();
    return {
      name: c[0] || "", email: c[1] || "", company: c[2] || "",
      type: typ.startsWith("p") || typ.startsWith("r") ? "partner" : typ.startsWith("g") ? "guest" : bulkType,
      lang: lng.startsWith("e") ? "en" : "sv",
    };
  }).filter((x) => x.name && x.name.toLowerCase() !== "namn"), [bulk, bulkType]);

  async function send(items: unknown[]) {
    setBusy(true);
    const r = await fetch("/api/admin/invitees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items }) });
    setBusy(false);
    if (!r.ok) return alert("Kunde inte skapa inbjudningar");
    const d = await r.json();
    onCreated(d.created);
  }

  return (
    <div className="panel add">
      <div className="addhead">
        <h3>Lägg till inbjudna</h3>
        <div className="tabs small">
          <button aria-pressed={mode === "one"} onClick={() => setMode("one")}>En i taget</button>
          <button aria-pressed={mode === "bulk"} onClick={() => setMode("bulk")}>Klistra in lista</button>
        </div>
      </div>
      {mode === "one" ? (
        <form className="addone" onSubmit={async (e) => { e.preventDefault(); if (!f.name.trim()) return; await send([f]); setF({ ...f, name: "", email: "", company: "", note: "" }); }}>
          <input placeholder="Namn *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input placeholder="E-post" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input placeholder="Företag / butik" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} />
          <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as InviteType })}>
            <option value="guest">Gäst</option><option value="partner">Partner / retail</option>
          </select>
          <select value={f.lang} onChange={(e) => setF({ ...f, lang: e.target.value as Lang })}>
            <option value="sv">SV</option><option value="en">EN</option>
          </select>
          <button className="ab" disabled={busy}>+ Skapa länk</button>
        </form>
      ) : (
        <div className="addbulk">
          <p className="muted small">En person per rad: <code>Namn; e-post; företag; typ; språk</code>. Typ = gäst/partner, språk = sv/en. Går att klistra in direkt från Excel. Saknas typ används:&nbsp;
            <select value={bulkType} onChange={(e) => setBulkType(e.target.value as InviteType)}><option value="guest">Gäst</option><option value="partner">Partner</option></select>
          </p>
          <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder={"Anna Andersson; anna@butik.se; Pressbyrån Täby; partner; sv\nJohn Smith; john@example.com; ; gäst; en"} />
          <div className="btns">
            <button className="ab" disabled={busy || !parsed.length} onClick={async () => { await send(parsed); setBulk(""); }}>
              {busy ? "Skapar…" : `Skapa ${parsed.length} länkar`}
            </button>
            {parsed.length > 0 && <span className="muted small">{parsed.filter((p) => p.type === "partner").length} partners · {parsed.filter((p) => p.type === "guest").length} gäster</span>}
          </div>
        </div>
      )}
    </div>
  );
}
