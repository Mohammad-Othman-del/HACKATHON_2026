import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllPlaces, askAI, parseJSON, setTrail as saveTrail } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

const INTERESTS = [
  { key: "history", label: "intHistory", cats: ["gates", "landmarks", "markets"] },
  { key: "religious", label: "intReligious", cats: ["religious"] },
  { key: "food", label: "intFood", cats: ["food"] },
  { key: "crafts", label: "intCrafts", cats: ["crafts", "shops"] },
];

// Used when the AI isn't connected: picks places that match the interests
function demoTrail(places, hours, interests, t) {
  const cats = INTERESTS.filter((i) => interests.includes(i.key)).flatMap((i) => i.cats);
  const pool = cats.length ? places.filter((p) => cats.includes(p.category)) : places;
  const want = Math.max(3, hours * 2);
  const picked = pool.slice(0, want);
  // always keep at least one shop in the trail, since supporting shops is the point
  if (!picked.some((p) => p.type === "shop")) {
    const shop = pool.find((p) => p.type === "shop") || places.find((p) => p.type === "shop");
    if (shop) picked[picked.length - 1] = shop;
  }
  return {
    title: t("yourTrail"),
    stops: picked.map((p, i) => ({ id: p.id, note: i === 0 ? t("startHere") : t("nextStop") })),
  };
}

export default function TrailPlanner() {
  const { t, pick, lang } = useLang();
  const places = getAllPlaces();
  const [hours, setHours] = useState(2);
  const [interests, setInterests] = useState(["history", "food"]);
  const [kids, setKids] = useState(false);
  const [trail, setTrail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);

  const toggle = (k) =>
    setInterests((cur) => (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k]));

  async function plan() {
    setLoading(true);
    setDemo(false);
    const catalog = places.map((p) => `${p.id} | ${p.name.en} | ${p.type} | ${p.category}`).join("\n");
    const outLang = lang === "ar" ? "Arabic" : "English";
    const prompt = `You are a local guide in the Old City of Jerusalem. Plan a walking route for a visitor.
Time available: ${hours} hours. Interests: ${interests.join(", ") || "anything"}. With kids: ${kids ? "yes" : "no"}.
Use ONLY places from this list (id | name | type | category):
${catalog}
Rules: include at least one place of type "shop" so the visitor supports local businesses; order the stops so the walk makes geographic sense; about 2 stops per hour.
Reply with JSON only, no extra text:
{"title":"short route title in ${outLang}","stops":[{"id":"place id from the list","note":"one short sentence in ${outLang}: why stop here or what to do"}]}`;

    let result = null;
    try {
      const text = await askAI(prompt);
      result = text ? parseJSON(text) : null;
      if (result?.stops) result.stops = result.stops.filter((s) => places.some((p) => p.id === s.id));
    } catch {}
    if (!result?.stops?.length) {
      result = demoTrail(places, hours, interests, t);
      setDemo(true);
    }
    setTrail(result);
    saveTrail(result);
    setLoading(false);
  }

  return (
    <main>
      <section className="panel">
        <h1>{t("trailTitle")}</h1>
        <p className="lead">{t("trailSub")}</p>

        <fieldset>
          <legend>{t("howLong")}</legend>
          <div className="chips">
            {[1, 2, 3, 4].map((h) => (
              <button key={h} className={`chip ${hours === h ? "on" : ""}`} onClick={() => setHours(h)}>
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
                aria-pressed={interests.includes(i.key)}
                className={`chip ${interests.includes(i.key) ? "on" : ""}`}
                onClick={() => toggle(i.key)}
              >
                {t(i.label)}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="check" htmlFor="kids">
          <input id="kids" type="checkbox" checked={kids} onChange={(e) => setKids(e.target.checked)} />
          <Icon name="kids" size={18} /> {t("withKids")}
        </label>

        <button className="btn btn-gold wide" onClick={plan} disabled={loading}>
          <Icon name="sparkle" size={18} /> {loading ? t("making") : t("makeTrail")}
        </button>
      </section>

      {trail && (
        <section className="trail">
          <h2>{trail.title} <span className="count">{trail.stops.length} {t("stops")}</span></h2>
          {demo && <p className="note">{t("demoTrail")}</p>}
          <ol>
            {trail.stops.map((s, i) => {
              const p = places.find((x) => x.id === s.id);
              return (
                <li key={s.id + i}>
                  <span className="stop-num">{i + 1}</span>
                  <Link to={`/place/${p.id}`} className="stop">
                    <Icon name={p.category} />
                    <span>
                      <strong>{pick(p.name)}</strong>
                      <small>{s.note}</small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link to="/map" className="btn btn-navy wide"><Icon name="map" size={18} /> {t("showOnMap")}</Link>
        </section>
      )}
    </main>
  );
}
