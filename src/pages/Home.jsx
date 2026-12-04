import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllPlaces, getPassport, IS_PREVIEW, saveForOffline, isOfflineReady } from "../store.js";
import { useLang } from "../i18n.jsx";
import PlaceImage from "../components/PlaceImage.jsx";
import Icon from "../components/Icon.jsx";

export default function Home() {
  const { t, pick } = useLang();
  const [offline, setOffline] = useState(isOfflineReady() ? "ready" : "idle");
  const places = getAllPlaces();
  const seen = getPassport();
  const [panel, setPanel] = useState(false);
  const [cat, setCat] = useState(null);
  const [unseen, setUnseen] = useState(false);
  const cats = [...new Set(places.map((p) => p.category).filter(Boolean))];
  const active = (cat ? 1 : 0) + (unseen ? 1 : 0);
  const list = places.filter(
    (p) => (!cat || p.category === cat) && (!unseen || !seen.includes(p.id)),
  );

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
        <div className="chips">
          <button className={`chip filter-btn ${panel || active ? "on" : ""}`} aria-expanded={panel} onClick={() => setPanel((v) => !v)}>
            <Icon name="filter" size={16} /> {t("filterBtn")}{active > 0 && <b className="filter-badge">{active}</b>}
          </button>
        </div>
        <h2>{t("places")} <span className="count">{list.length}</span></h2>
      </div>

      {panel && (
        <div className="filter-panel">
          <small>{t("filterCat")}</small>
          <div className="chips">
            {cats.map((c) => (
              <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(cat === c ? null : c)}>
                <Icon name={c} size={16} /> {t("cat_" + c)}
              </button>
            ))}
          </div>
          <label className="filter-check">
            <input type="checkbox" checked={unseen} onChange={(e) => setUnseen(e.target.checked)} /> {t("filterUnseen")}
          </label>
          {active > 0 && (
            <button className="btn btn-line mini" onClick={() => { setCat(null); setUnseen(false); }}>{t("filterClear")}</button>
          )}
        </div>
      )}

      {list.length === 0 && <p className="hint">{t("filterNone")}</p>}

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
