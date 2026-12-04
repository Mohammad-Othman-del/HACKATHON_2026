import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getAllPlaces, getPassport, getTrail, setTrail, IS_PREVIEW } from "../store.js";
import { googleMapsTrailUrl } from "../lib/trailGeo.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";
import RealMap from "../components/RealMap.jsx";

// Below: a hand-drawn schematic of the Old City. It is the fallback when the real map
// (components/RealMap.jsx) cannot load its tiles, so the map still works offline.
const W = 460, H = 500;
const BOX = { minLat: 31.772, maxLat: 31.784, minLng: 35.225, maxLng: 35.238 };
const xy = (lat, lng) => [
  ((lng - BOX.minLng) / (BOX.maxLng - BOX.minLng)) * W,
  ((BOX.maxLat - lat) / (BOX.maxLat - BOX.minLat)) * H,
];
const path = (pts) => pts.map(([la, ln], i) => `${i ? "L" : "M"}${xy(la, ln).map((n) => n.toFixed(1)).join(" ")}`).join(" ") + " Z";

// Approximate line of the city walls, clockwise from Jaffa Gate
const WALLS = path([
  [31.7767, 35.2276], [31.7795, 35.2262], [31.7816, 35.2302], [31.7827, 35.234], [31.7832, 35.2365],
  [31.7809, 35.237], [31.7755, 35.2365], [31.7748, 35.2343], [31.7737, 35.2325], [31.7729, 35.2296],
  [31.7728, 35.227], [31.7755, 35.2275],
]);
const COMPOUND = path([[31.7797, 35.2343], [31.7798, 35.2366], [31.7758, 35.2362], [31.7757, 35.2344]]);
const QUARTERS = [
  { key: "qMuslim", at: [31.7808, 35.2328] },
  { key: "qChristian", at: [31.7787, 35.2283] },
  { key: "qArmenian", at: [31.7745, 35.2288] },
  { key: "qJewish", at: [31.7752, 35.2322] },
];

export default function MapPage() {
  const { t, pick } = useLang();
  const places = getAllPlaces().filter((p) => p.location?.lat);
  const seen = getPassport();
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(params.get("focus"));
  const [trail, setTrailState] = useState(getTrail());
  // the real map needs internet; the claude.ai preview blocks map tiles too
  const [real, setReal] = useState(!IS_PREVIEW && navigator.onLine);

  const stops = (trail?.stops || []).map((s) => places.find((p) => p.id === s.id)).filter(Boolean);
  const stopNum = (id) => stops.findIndex((p) => p.id === id) + 1;
  const sel = places.find((p) => p.id === selected);
  const selStopIdx = sel ? stopNum(sel.id) : 0;
  const selStopNote = sel && selStopIdx ? trail?.stops?.find((s) => s.id === sel.id)?.note : "";
  const gmapsUrl = stops.length > 1 ? googleMapsTrailUrl(stops) : null;

  function clearTrail() {
    setTrail(null);
    setTrailState(null);
  }

  return (
    <main>
      <div>
        <h1>{t("mapTitle")}</h1>
        <p className="lead">{t(real ? "mapSubReal" : "mapSub")}</p>
      </div>

      {stops.length > 1 && trail && (
        <div className="trail-banner">
          <div>
            <strong>{trail.title}</strong>
            <small>
              {stops.length} {t("stops")}
              {trail.totalWalkMinutes > 0 ? ` · ${trail.totalWalkMinutes} ${t("minWalk")}` : ""}
            </small>
          </div>
          {gmapsUrl && (
            <a className="btn btn-gold mini" href={gmapsUrl} target="_blank" rel="noreferrer">
              <Icon name="compass" size={15} /> {t("directions")}
            </a>
          )}
        </div>
      )}

      <div className="map-wrap">
        {real && (
          <RealMap places={places} seen={seen} stops={stops} selected={selected} onSelect={setSelected} onFail={() => setReal(false)} />
        )}
        {!real && (
        <svg viewBox={`0 0 ${W} ${H}`} className="map" role="group" aria-label={t("mapTitle")}>
          <path d={WALLS} className="map-walls" />
          <path d={COMPOUND} className="map-compound" />
          {QUARTERS.map((q) => {
            const [x, y] = xy(...q.at);
            return <text key={q.key} x={x} y={y} className="map-quarter">{t(q.key)}</text>;
          })}

          {stops.length > 1 && (
            <polyline className="map-trail" points={stops.map((p) => xy(p.location.lat, p.location.lng).join(",")).join(" ")} />
          )}

          {places.map((p) => {
            const [x, y] = xy(p.location.lat, p.location.lng);
            const n = stopNum(p.id);
            const cls = `pin ${p.type} ${seen.includes(p.id) ? "seen" : ""} ${selected === p.id ? "sel" : ""} ${n ? "on-trail" : ""}`;
            return (
              <g
                key={p.id}
                className={cls}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
                role="button"
                tabIndex={0}
                aria-label={pick(p.name)}
                onClick={() => setSelected(p.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(p.id)}
              >
                <circle r="20" className="pin-hit" />
                <circle r={n ? 12 : 9} className="pin-dot" />
                {n > 0 && <text className="pin-num" y="4">{n}</text>}
              </g>
            );
          })}
        </svg>
        )}

        {sel && (
          <div className="map-card">
            <button className="map-close" onClick={() => setSelected(null)} aria-label="Close"><Icon name="close" size={18} /></button>
            <span className="map-card-icon"><Icon name={sel.category} /></span>
            <div>
              <small className="eyebrow">
                {t("cat_" + sel.category)}
                {selStopIdx > 0 && ` · ${t("stopLabel", { n: selStopIdx })}`}
              </small>
              <strong>{pick(sel.name)}</strong>
              {selStopNote && <p className="hint">{selStopNote}</p>}
              <Link to={`/place/${sel.id}`} className="btn btn-gold">{t("openStory")}</Link>
            </div>
          </div>
        )}
      </div>

      <ul className="legend">
        <li><span className="dot shop" /> {t("mapShop")}</li>
        <li><span className="dot historical" /> {t("mapSite")}</li>
        <li><span className="dot seen" /> {t("discovered")}</li>
        {stops.length > 1 && <li><span className="dash" /> {t("mapTrail")}</li>}
      </ul>

      <div className="row">
        <Link to="/trail" className="btn btn-navy"><Icon name="compass" size={18} /> {t("planTrail")}</Link>
        {stops.length > 1 && <button className="btn btn-line" onClick={clearTrail}>{t("clearTrail")}</button>}
        {!IS_PREVIEW && navigator.onLine && (
          <button className="btn btn-line" onClick={() => setReal((r) => !r)}>
            {real ? t("mapIllustrated") : t("mapStreet")}
          </button>
        )}
      </div>
    </main>
  );
}
