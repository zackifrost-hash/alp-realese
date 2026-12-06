import { dicts } from "@/lib/i18n";
import { EVENT } from "@/lib/config";

export default function NotFound() {
  const sv = dicts.sv, en = dicts.en;
  return (
    <div className="hero center-card">
      <img className="sticker s-cowboy" src="/img/cowboy.webp" alt="" />
      <div className="card" style={{ textAlign: "center", color: "var(--ink)" }}>
        <img src="/img/alp-supply.webp" alt="ALP" style={{ width: 180, margin: "0 auto 18px" }} />
        <h1 className="display" style={{ fontSize: 30, margin: "0 0 10px" }}>{sv.notFoundTitle}</h1>
        <p style={{ color: "var(--muted)" }}>{sv.notFound}</p>
        <p style={{ color: "var(--muted)", fontSize: 15 }}><em>{en.notFound}</em></p>
        <p><a href={`mailto:${EVENT.contactEmail}`} style={{ fontWeight: 800, color: "var(--blue)" }}>{EVENT.contactEmail}</a></p>
      </div>
    </div>
  );
}
