"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    setBusy(false);
    if (r.ok) location.href = "/admin"; else setErr("Fel lösenord");
  }
  return (
    <div className="hero center-card">
      <form className="card" onSubmit={go} style={{ width: "min(420px, 100%)", color: "var(--ink)", textAlign: "left" }}>
        <img src="/img/alp-supply.webp" alt="ALP" style={{ width: 160, margin: "0 auto 20px" }} />
        <h1 className="display" style={{ fontSize: 26, margin: "0 0 18px", textAlign: "center" }}>Admin · OSA</h1>
        <div className="field"><label>Lösenord<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" /></label></div>
        {err && <div className="err" style={{ marginTop: 14 }}>{err}</div>}
        <button className="btn" style={{ marginTop: 20, width: "100%", justifyContent: "center" }} disabled={busy}>{busy ? "Loggar in…" : "Logga in"}</button>
      </form>
    </div>
  );
}
