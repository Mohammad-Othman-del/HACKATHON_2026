import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllPlaces, getPassport, IS_PREVIEW, saveForOffline, isOfflineReady } from "../store.js";
import { useLang } from "../i18n.jsx";
import PlaceImage from "../components/PlaceImage.jsx";
import Icon from "../components/Icon.jsx";

export default function Home() {
  const { t, pick } = useLang();
  const [filter, setFilter] = useState("all");
  const [offline, setOffline] = useState(isOfflineReady() ? "ready" : "idle");
  const places = getAllPlaces();
  const seen = getPassport();
  const list = places.filter((p) => filter === "all" || p.type === filter);
  const filters = [
    { key: "all", label: t("all") },
    { key: "shop", label: t("shops") },
    { key: "historical", label: t("historic") },
  ];

  async function goOffline() {
    setOffline("saving");
    const ok = await saveForOffline();
    setOffline(ok ? "ready" : "idle");
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-arch" aria-hidden="true" />
        <h1>{t("heroTitle")}</h1>
        <p>{t("heroSub")}</p>
        <div className="row">
          <Link to="/scan" className="btn btn-gold"><Icon name="scan" size={18} /> {t("scanCta")}</Link>
          <Link to="/trail" className="btn btn-line"><Icon name="compass" size={18} /> {t("planTrail")}</Link>
        </div>
      </section>

      <ol className="steps">
        {[["qr", "step1", "step1d"], ["mic", "step2", "step2d"], ["passport", "step3", "step3d"]].map(
          ([icon, a, b], i) => (
            <li key={a}>
              <span className="step-num">{i + 1}</span>
              <Icon name={icon} />
              <strong>{t(a)}</strong>
              <small>{t(b)}</small>
            </li>
          )
        )}
      </ol>

      <section className="offline-card">
        <Icon name={offline === "ready" ? "check" : "download"} />
        <p>{IS_PREVIEW ? t("offlinePreview") : offline === "ready" ? t("offlineReady") : t("offlineHint")}</p>
        {!IS_PREVIEW && offline !== "ready" && (
          <button className="btn btn-navy" onClick={goOffline} disabled={offline === "saving"}>
            {offline === "saving" ? t("offlineSaving") : t("offlineSave")}
          </button>
        )}
      </section>

      <div className="section-head">
        <h2>{t("places")} <span className="count">{list.length}</span></h2>
        <div className="chips" role="tablist">
          {filters.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              className={`chip ${filter === f.key ? "on" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid">
        {list.map((p) => (
          <Link key={p.id} to={`/place/${p.id}`} className="card">
            <PlaceImage place={p} className="card-img" />
            {p.demo && <span className="demo-badge">{t("demoBadge")}</span>}
            {seen.includes(p.id) && (
              <span className="seen" title={t("discovered")}><Icon name="check" size={14} /></span>
            )}
            <div className="card-body">
              <small>{t("cat_" + p.category)}</small>
              <h3>{pick(p.name)}</h3>
              {(p.founded || p.period) && (
                <p>{p.founded ? `${typeof p.founded === "object" ? "" : t("since") + " "}${pick(p.founded)}` : pick(p.period)}</p>
              )}
            </div>
          </Link>
        ))}
      </div>

      <Link to="/owner" className="owner-link"><Icon name="shops" size={18} /> {t("forOwners")}</Link>
    </main>
  );
}
