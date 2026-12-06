"use client";

import { useEffect, useState } from "react";
import { dicts, type Dict } from "@/lib/i18n";
import type { Lang, PublicInvite, Rsvp } from "@/lib/types";

type Props = {
  invite: PublicInvite | null; // null = public landing page (no RSVP)
  open: boolean;
  contactEmail: string;
  mapsUrl: string;
  instagram: string;
  instagramHandle: string;
};

export default function InviteView(p: Props) {
  const [lang, setLang] = useState<Lang>(p.invite?.lang || "sv");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("alp_lang");
      if (saved === "sv" || saved === "en") setLang(saved);
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem("alp_lang", lang); } catch {}
  }, [lang]);

  const t = dicts[lang];
  const inv = p.invite;
  const partner = inv?.type === "partner";
  const firstName = inv?.name?.split(" ")[0];
  const items: [string, string][] = partner ? [t.stayItem, ...t.expect] : t.expect;
  const ticker = ["HEJ", "HOWDY", "SKÅL", "YEEEHAW", "A BETTER TIME", "7.1.2027"];

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="ALP Supply Co.">
          <img src="/img/alp-supply.webp" alt="ALP Supply Co." />
        </a>
        <div className="lang" role="group" aria-label="Language">
          <button aria-pressed={lang === "sv"} onClick={() => setLang("sv")}>SV</button>
          <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        </div>
      </header>

      <div className="hero" id="top">
        <img className="sticker s-eagle" src="/img/eagle.webp" alt="" />
        <img className="sticker s-howdy" src="/img/howdy.webp" alt="" />
        <img className="sticker s-cowboy" src="/img/cowboy.webp" alt="" />
        <div className="wrap">
          <img className="sticker s-hej" src="/img/hej.webp" alt="" />
          <div className="label kicker">{t.kicker}</div>
          <h1 className="display"><span>{t.title1}</span><span>{t.title2}</span></h1>
          <div className="script at">{t.at}</div>
          <div className="howdy">
            <strong>{firstName ? t.heyName(firstName) : t.heyAnon}</strong>
            {inv ? (partner ? t.invitedPartner : t.invitedGuest) : t.landingInvite}
          </div>
          <div className="chips">
            <span className="chip">{t.dateLong}</span>
            <span className="chip">{t.time}</span>
            <span className="chip">{t.place}</span>
            {inv && <span className="chip badge">{partner ? t.partnerBadge : t.guestBadge}</span>}
          </div>
          {inv && (
            <>
              <a className="btn" href="#osa">{inv.rsvp ? t.ctaRsvpDone : t.ctaRsvp} →</a>
              <div className="deadline">{t.rsvpBy}</div>
            </>
          )}
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...ticker, ...ticker, ...ticker, ...ticker].map((w, i) => (
            <span key={i}>{w} <span className="star">✶</span></span>
          ))}
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="facts">
            <div className="fact">
              <div className="label">{t.whenTitle}</div>
              <h3>{t.dateLong}</h3>
              <p>{t.time}</p>
            </div>
            <div className="fact">
              <div className="label">{t.whereTitle}</div>
              <h3>The ALP Hideaway @ Ellery Beach House</h3>
              <p>Lidingö, Stockholm · <a href={p.mapsUrl} target="_blank" rel="noreferrer">{t.mapsLink}</a></p>
            </div>
            <div className="fact">
              <div className="label">{t.dressTitle}</div>
              <h3>{t.dress1}</h3>
              <p>{t.dress2}</p>
            </div>
          </div>

          <div className="intro">
            <div>
              <p>{t.intro}</p>
              <p>{t.intro2}</p>
              <p><strong>{t.bringSwim}</strong></p>
            </div>
            <div className="stack" aria-hidden="true">
              <img className="a" src="/img/abt-2.webp" alt="" />
              <img className="b" src="/img/americas.webp" alt="" />
              <img className="c" src="/img/flags.webp" alt="" />
            </div>
          </div>
        </div>
      </section>

      <section className="dark">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="display"><em>{lang === "sv" ? "på menyn" : "on the menu"}</em>{t.expectTitle}</h2>
          </div>
          <div className="expect">
            {items.map(([h, d], i) => (
              <div key={h} className={`ex ${partner && i === 0 ? "feature" : ""}`}>
                <div className="n">{String(i + 1).padStart(2, "0")}</div>
                <h3>{h}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="sec-head">
            <h2 className="display"><em>Welcome to</em>{t.mapTitle}</h2>
            <p>{t.mapText}</p>
          </div>
          <div className="mapwrap">
            <a className="map" href="/img/map.webp" target="_blank" rel="noreferrer">
              <img src="/img/map.webp" alt="The ALP Hideaway – map of Ellery Beach House" loading="lazy" width={1500} height={818} />
            </a>
            <div className="legend">
              {t.rooms.map(([h, d], i) => (
                <div key={h}>
                  <span className="i">{i + 1}</span>
                  <span><b>{h}</b><small>{d}</small></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {inv && (
        <section className="rsvp" id="osa">
          <div className="wrap">
            <div className="sec-head" style={{ justifyContent: "center", textAlign: "center" }}>
              <div>
                <h2 className="display"><em>{lang === "sv" ? "kommer du?" : "are you in?"}</em>{t.formTitle}</h2>
                <p style={{ margin: "10px auto 0" }}>{t.rsvpBy}</p>
              </div>
            </div>
            <RsvpCard t={t} inv={inv} open={p.open} contactEmail={p.contactEmail} />
          </div>
        </section>
      )}

      <footer>
        <div className="wrap">
          <div className="host">{t.hostedBy}</div>
          <div className="yee display">YeeeeeHAAAAA</div>
          <div className="logos">
            <img src="/img/crest.webp" alt="" style={{ height: 70 }} />
            <img src="/img/alp-supply.webp" alt="ALP Supply Co." />
            <img src="/img/skal.webp" alt="" />
          </div>
          <div><a href={p.instagram} target="_blank" rel="noreferrer">{p.instagramHandle}</a> · {p.contactEmail}</div>
          <small>{t.footer18}</small>
          <small>ALP Pouches × ZAF Group AB</small>
        </div>
      </footer>
    </>
  );
}

function RsvpCard({ t, inv, open, contactEmail }: { t: Dict; inv: PublicInvite; open: boolean; contactEmail: string }) {
  const partner = inv.type === "partner";
  const prev = inv.rsvp;
  const [saved, setSaved] = useState<Rsvp | undefined>(prev);
  const [editing, setEditing] = useState(!prev);
  const [attending, setAttending] = useState<boolean | null>(prev ? prev.attending : null);
  const [f, setF] = useState({
    name: prev?.name || inv.name,
    email: prev?.email || inv.email,
    phone: prev?.phone || "",
    dietary: prev?.dietary || "",
    message: prev?.message || "",
    company: prev?.company || inv.company,
    role: prev?.role || "",
    orgNr: prev?.orgNr || "",
    overnight: prev?.overnight ?? true,
    plusOne: prev?.plusOne || false,
    plusOneName: prev?.plusOneName || "",
    plusOneDietary: prev?.plusOneDietary || "",
    adult: !!prev?.attending,
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  if (!open && (!saved || editing)) {
    return (
      <div className="card done">
        <img src="/img/cowboy.webp" alt="" />
        <h3>{t.closedTitle}</h3>
        <p>{t.closed(contactEmail)}</p>
      </div>
    );
  }

  if (saved && !editing) {
    return (
      <div className="card done">
        <img src={saved.attending ? "/img/abt-2.webp" : "/img/cowboy.webp"} alt="" />
        <h3>{saved.attending ? t.thanksYesTitle : t.thanksNoTitle}</h3>
        <p>{saved.attending ? t.thanksYes : t.thanksNo}</p>
        <div className="summary">
          <div><span>{t.yourAnswer}</span><strong>{saved.attending ? t.answeredYes : t.answeredNo}</strong></div>
          {saved.attending && <div><span>{t.fName}</span><span>{saved.name}</span></div>}
          {saved.attending && partner && saved.plusOne && <div><span>+1</span><span>{saved.plusOneName}</span></div>}
          {saved.attending && partner && <div><span>{t.stayItem[0]}</span><span>{saved.overnight ? "✓" : "–"}</span></div>}
        </div>
        {open && <button className="linkbtn" onClick={() => setEditing(true)}>{t.edit}</button>}
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (attending === null) return;
    if (attending) {
      if (!f.name.trim() || !f.email.trim() || !f.phone.trim()) return setErr(t.errRequired);
      if (!f.adult) return setErr(t.errAge);
    }
    setBusy(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: inv.token, attending, ...f }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error === "closed" ? t.closed(contactEmail) : data.error === "required" ? t.errRequired : data.error === "age" ? t.errAge : t.errGeneric);
      } else {
        setSaved(data.rsvp);
        setEditing(false);
        document.getElementById("osa")?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      setErr(t.errGeneric);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} noValidate>
      <p className="note" style={{ marginTop: 0, marginBottom: 18 }}>{t.formSub}</p>
      <div className="choice">
        <button type="button" className="yes" aria-pressed={attending === true} onClick={() => setAttending(true)}>{t.coming}</button>
        <button type="button" className="no" aria-pressed={attending === false} onClick={() => setAttending(false)}>{t.notComing}</button>
      </div>

      {attending !== null && (
        <div className="grid2">
          <Field label={t.fName}><input value={f.name} onChange={set("name")} autoComplete="name" required /></Field>
          <Field label={t.fEmail}><input type="email" value={f.email} onChange={set("email")} autoComplete="email" required /></Field>
          {attending && (
            <>
              <Field label={t.fPhone}><input type="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" required /></Field>
              {partner ? (
                <Field label={t.fCompany}><input value={f.company} onChange={set("company")} autoComplete="organization" /></Field>
              ) : <div />}
              {partner && (
                <>
                  <Field label={t.fRole}><input value={f.role} onChange={set("role")} autoComplete="organization-title" /></Field>
                  <Field label={t.fOrgNr}><input value={f.orgNr} onChange={set("orgNr")} /></Field>
                </>
              )}
              <Field label={t.fDietary} full><input value={f.dietary} onChange={set("dietary")} placeholder={t.fDietaryPh} /></Field>
              {partner && (
                <div className="full subbox">
                  <label className="check"><input type="checkbox" checked={f.overnight} onChange={set("overnight")} />{t.fOvernight}</label>
                  {f.overnight && <div className="note">{t.roomNote}</div>}
                  <label className="check"><input type="checkbox" checked={f.plusOne} onChange={set("plusOne")} />{t.fPlusOne}</label>
                  {f.plusOne && (
                    <div className="grid2">
                      <Field label={t.fPlusOneName}><input value={f.plusOneName} onChange={set("plusOneName")} /></Field>
                      <Field label={t.fPlusOneDietary}><input value={f.plusOneDietary} onChange={set("plusOneDietary")} placeholder={t.fDietaryPh} /></Field>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          <Field label={t.fMessage} full><textarea value={f.message} onChange={set("message")} /></Field>
          {attending && (
            <label className="check full"><input type="checkbox" checked={f.adult} onChange={set("adult")} />{t.age}</label>
          )}
        </div>
      )}

      {err && <div className="err" style={{ marginTop: 18 }}>{err}</div>}
      {attending !== null && (
        <div className="formfoot">
          <button className="btn" type="submit" disabled={busy}>{busy ? t.sending : t.submit}</button>
          {saved && <button type="button" className="linkbtn" onClick={() => setEditing(false)}>✕</button>}
        </div>
      )}
    </form>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`field ${full ? "full" : ""}`}>
      <label>{label}{children}</label>
    </div>
  );
}
