import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getAllPlaces, getPassport, getTrail, askAI, parseJSON, setTrail as saveTrail } from "../store.js";
import {
  START_GATES,
  buildOfflineTrail,
  enrichTrailWithLegs,
  googleMapsTrailUrl,
  optimizeStopOrder,
} from "../lib/trailGeo.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

const INTERESTS = [
  { key: "history", label: "intHistory" },
  { key: "religious", label: "intReligious" },
  { key: "food", label: "intFood" },
  { key: "crafts", label: "intCrafts" },
];

function formatDistance(meters, t) {
  if (!meters) return "";
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} ${t("km")}`;
  return `${meters} ${t("meters")}`;
}

export default function TrailPlanner() {
  const { t, pick, lang } = useLang();
  const places = useMemo(() => getAllPlaces(), []);
  const placeById = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const seen = useMemo(() => getPassport(), []);

  const [hours, setHours] = useState(2);
  const [interests, setInterests] = useState(["history", "food"]);
  const [startMode, setStartMode] = useState("damascus-gate"); // gate id | "any" | "gps"
  const [gpsCoords, setGpsCoords] = useState(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [kids, setKids] = useState(false);
  const [unseenOnly, setUnseenOnly] = useState(false);
  const [trail, setTrail] = useState(() => {
    const saved = getTrail();
    return saved?.stops?.length ? enrichTrailWithLegs(saved, places) : null;
  });
  const [loading, setLoading] = useState(false);
  const [demoNote, setDemoNote] = useState("");

  const toggle = (k) =>
    setInterests((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  function chooseStart(mode) {
    setGpsError("");
    if (mode !== "gps") {
      setStartMode(mode);
      return;
    }
    if (!navigator.geolocation) {
      setGpsError(t("gpsUnavailable"));
      return;
    }
    setStartMode("gps");
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsBusy(false);
      },
      () => {
        setGpsError(t("gpsDenied"));
        setGpsBusy(false);
        setStartMode("any");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function plan() {
    setLoading(true);
    setDemoNote("");

    const selectedGate = START_GATES.find((g) => g.id === startMode);
    const startId = selectedGate ? selectedGate.id : null;
    const startCoords =
      startMode === "gps" && gpsCoords
        ? gpsCoords
        : selectedGate
          ? { lat: selectedGate.lat, lng: selectedGate.lng }
          : null;

    const seenSet = new Set(seen);
    const candidatePlaces =
      unseenOnly && places.filter((p) => !seenSet.has(p.id) || p.id === startId).length >= 3
        ? places.filter((p) => !seenSet.has(p.id) || p.id === startId)
        : places;

    const catalog = candidatePlaces
      .map((p) => {
        const coords = p.location?.lat != null ? `${p.location.lat.toFixed(4)},${p.location.lng.toFixed(4)}` : "no-coords";
        const street = p.location?.street ? (p.location.street.en || p.location.street.ar || "") : "";
        const extras = [p.offer ? "has-offer" : "", seenSet.has(p.id) ? "visited" : "unvisited"].filter(Boolean).join(",");
        return `${p.id} | ${p.name.en} | ${p.type} | ${p.category} | ${coords} | ${street} | ${extras}`;
      })
      .join("\n");

    const startDesc = selectedGate
      ? `Start at ${selectedGate.id} (${selectedGate.lat},${selectedGate.lng}). Make "${selectedGate.id}" the first stop.`
      : startMode === "gps" && gpsCoords
        ? `Visitor is currently at (${gpsCoords.lat.toFixed(4)},${gpsCoords.lng.toFixed(4)}). Start from the closest suitable place.`
        : "Pick the most natural starting gate or landmark.";

    const outLang = lang === "ar" ? "Arabic" : "English";
    const targetStops = Math.max(3, Math.min(candidatePlaces.length, hours * 2));
    const prompt = `You are a local guide in the Old City of Jerusalem. Plan a walking route for a visitor.
Time available: ${hours} hours (pick about ${targetStops} stops).
Interests: ${interests.join(", ") || "anything"}.
With kids: ${kids ? "yes (keep pace relaxed and stops engaging)" : "no"}.
Starting point: ${startDesc}
Use ONLY places from this list (id | name | type | category | lat,lng | street | tags):
${catalog}
Rules:
- Include at least one place of type "shop" (preferably with has-offer) so the visitor supports local businesses.
- Order the stops geographically using the lat,lng coordinates so the visitor walks smoothly without backtracking.
- Do not repeat any id.
Reply with JSON only, no extra text:
{"title":"short route title in ${outLang}","stops":[{"id":"place id from the list","note":"one short sentence in ${outLang}: why stop here or what to do"}]}`;

    let result = null;
    let aiErr = "";
    try {
      const text = await askAI(prompt, { json: true });
      result = text ? parseJSON(text) : null;
      if (result?.stops) {
        const used = new Set();
        result.stops = result.stops.filter((s) => {
          if (!s?.id || used.has(s.id) || !placeById.has(s.id)) return false;
          used.add(s.id);
          return true;
        });
      }
    } catch (e) {
      aiErr = e?.message || "";
    }

    if (!result?.stops?.length) {
      result = buildOfflineTrail(
        places,
        { hours, interests, kids, startId, startCoords, seen, unseenOnly },
        t
      );
      setDemoNote(aiErr ? `${t("demoTrail")} (${aiErr})` : t("demoTrail"));
    } else {
      // Ensure selected start gate is included & anchored, and at least one shop is present
      if (startId && placeById.has(startId) && !result.stops.some((s) => s.id === startId)) {
        result.stops.unshift({ id: startId, note: t("startHere") });
      }
      if (!result.stops.some((s) => placeById.get(s.id)?.type === "shop")) {
        const shop = candidatePlaces.find((p) => p.type === "shop");
        if (shop) result.stops.push({ id: shop.id, note: t("nextStop") });
      }
      // Deterministic geo pass guarantees zero zig-zagging
      result.stops = optimizeStopOrder(result.stops, placeById, startCoords, startId);
      result.startId = startId;
    }

    const enriched = enrichTrailWithLegs(result, places, kids);
    setTrail(enriched);
    saveTrail(enriched);
    setLoading(false);
  }

  function removeStop(stopId) {
    if (!trail || trail.stops.length <= 2) return;
    const next = enrichTrailWithLegs(
      { ...trail, stops: trail.stops.filter((s) => s.id !== stopId) },
      places,
      kids
    );
    setTrail(next);
    saveTrail(next);
  }

  const trailPlaces = useMemo(
    () => (trail?.stops || []).map((s) => placeById.get(s.id)).filter(Boolean),
    [trail, placeById]
  );
  const visitedOnTrail = trailPlaces.filter((p) => seen.includes(p.id)).length;
  const gmapsUrl = useMemo(() => googleMapsTrailUrl(trailPlaces), [trailPlaces]);

  return (
    <main>
      <section className="panel">
        <h1>{t("trailTitle")}</h1>
        <p className="lead">{t("trailSub")}</p>

        <fieldset>
          <legend>{t("startFrom")}</legend>
          <div className="chips">
            {START_GATES.map((g) => (
              <button
                key={g.id}
                type="button"
                className={`chip ${startMode === g.id ? "on" : ""}`}
                onClick={() => chooseStart(g.id)}
              >
                {t(g.labelKey)}
              </button>
            ))}
            <button
              type="button"
              className={`chip ${startMode === "any" ? "on" : ""}`}
              onClick={() => chooseStart("any")}
            >
              {t("startAny")}
            </button>
            <button
              type="button"
              className={`chip ${startMode === "gps" ? "on" : ""}`}
              onClick={() => chooseStart("gps")}
              disabled={gpsBusy}
            >
              <Icon name="pin" size={14} /> {gpsBusy ? t("gpsFinding") : t("startGps")}
            </button>
          </div>
          {gpsError && <p className="hint">{gpsError}</p>}
        </fieldset>

        <fieldset>
          <legend>{t("howLong")}</legend>
          <div className="chips">
            {[1, 2, 3, 4].map((h) => (
              <button key={h} type="button" className={`chip ${hours === h ? "on" : ""}`} onClick={() => setHours(h)}>
                {h} {h === 1 ? t("hour") : t("hours")}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("whatLike")}</legend>
          <div className="chips">
            {INTERESTS.map((i) => (
              <button
                key={i.key}
                type="button"
                aria-pressed={interests.includes(i.key)}
                className={`chip ${interests.includes(i.key) ? "on" : ""}`}
                onClick={() => toggle(i.key)}
              >
                {t(i.label)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="trail-checks">
          <label className="check" htmlFor="kids">
            <input id="kids" type="checkbox" checked={kids} onChange={(e) => setKids(e.target.checked)} />
            <Icon name="kids" size={18} /> {t("withKids")}
          </label>
          <label className="check" htmlFor="unseen-only">
            <input id="unseen-only" type="checkbox" checked={unseenOnly} onChange={(e) => setUnseenOnly(e.target.checked)} />
            <Icon name="sparkle" size={18} /> {t("filterUnseen")}
          </label>
        </div>

        <button className="btn btn-gold wide" onClick={plan} disabled={loading}>
          <Icon name="sparkle" size={18} /> {loading ? t("making") : t("makeTrail")}
        </button>
      </section>

      {trail && trailPlaces.length > 0 && (
        <section className="trail">
          <div className="trail-head">
            <h2>{trail.title} <span className="count">{trail.stops.length} {t("stops")}</span></h2>
            <div className="trail-stats">
              {trail.totalWalkMinutes > 0 && (
                <span>
                  <Icon name="compass" size={15} />{" "}
                  {t("walkSummary", { min: trail.totalWalkMinutes, dist: formatDistance(trail.totalMeters, t) })}
                </span>
              )}
              <span>
                <Icon name="check" size={15} />{" "}
                {t("trailProgress", { a: visitedOnTrail, b: trailPlaces.length })}
              </span>
            </div>
          </div>

          {demoNote && <p className="note">{demoNote}</p>}

          <ol>
            {trail.stops.map((s, i) => {
              const p = placeById.get(s.id);
              if (!p) return null;
              const isSeen = seen.includes(p.id);
              return (
                <li key={s.id + i} className={isSeen ? "visited" : undefined}>
                  {i > 0 && s.walkMinutes > 0 && (
                    <span className="leg-badge">
                      {t("walkLeg", { min: s.walkMinutes, dist: formatDistance(s.walkMeters, t) })}
                    </span>
                  )}
                  <div className="stop-row">
                    <span className={`stop-num ${isSeen ? "done" : ""}`}>
                      {isSeen ? <Icon name="check" size={16} /> : i + 1}
                    </span>
                    <Link to={`/place/${p.id}`} className="stop">
                      <Icon name={p.category} />
                      <span className="stop-info">
                        <strong>
                          {pick(p.name)}
                          {p.offer && <span className="offer-pill">{t("offerBadge")}</span>}
                        </strong>
                        <small>{s.note}</small>
                      </span>
                    </Link>
                    {trail.stops.length > 2 && (
                      <button
                        type="button"
                        className="stop-remove"
                        onClick={() => removeStop(s.id)}
                        aria-label={t("removeStop")}
                        title={t("removeStop")}
                      >
                        <Icon name="close" size={16} />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="row">
            <Link to="/map" className="btn btn-navy grow"><Icon name="map" size={18} /> {t("showOnMap")}</Link>
            {gmapsUrl && (
              <a className="btn btn-line grow" href={gmapsUrl} target="_blank" rel="noreferrer">
                <Icon name="compass" size={18} /> {t("openInMaps")}
              </a>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
