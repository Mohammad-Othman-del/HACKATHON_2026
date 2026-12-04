import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getPlace, stamp, POINTS } from "../store.js";
import { useLang } from "../i18n.jsx";
import PlaceImage from "../components/PlaceImage.jsx";
import Icon from "../components/Icon.jsx";
import GuideChat from "../components/GuideChat.jsx";
import ShopOffers from "../components/ShopOffers.jsx";
import PlaceMap from "../components/PlaceMap.jsx";
import PlaceMedia from "../components/PlaceMedia.jsx";

const LANGS = [
  { key: "ar", label: "عربي", dir: "rtl" },
  { key: "en", label: "English", dir: "ltr" },
];

export default function Place() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, pick, lang: uiLang } = useLang();
  const place = getPlace(id);
  const [lang, setLang] = useState(uiLang);
  const [isNew, setIsNew] = useState(false);
  const stampedIdRef = useRef(null);
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    window.addEventListener("placeMedia", f);
    return () => window.removeEventListener("placeMedia", f);
  }, []);

  useEffect(() => {
    if (place && stampedIdRef.current !== place.id) {
      stampedIdRef.current = place.id;
      setIsNew(stamp(place.id));
    }
    window.scrollTo(0, 0);
  }, [id]);
  useEffect(() => setLang(uiLang), [uiLang]);

  if (!place) {
    return (
      <main className="empty">
        <p>{t("notFound")}</p>
        <Link to="/" className="btn btn-navy">{t("backHome")}</Link>
      </main>
    );
  }

  const available = LANGS.filter((l) => place.story?.[l.key]);
  const current = available.find((l) => l.key === lang) || available[0] || LANGS[0];
  const story = place.story?.[current.key];
  const name = place.name?.[current.key] || pick(place.name);
  const when = place.founded
    ? `${typeof place.founded === "object" ? "" : t("since") + " "}${pick(place.founded)}`
    : pick(place.period);
  const street = pick(place.location?.street);

  return (
    <main className="place">
      {isNew && (
        <div className="stamp-overlay" aria-hidden="true">
          <span><Icon name={place.category} size={54} /><b>{t("stamped")}</b></span>
        </div>
      )}

      <div className="place-nav">
        <button
          type="button"
          className="back-link"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/"))}
        >
          <span aria-hidden="true">{uiLang === "ar" ? "→" : "←"}</span> {t("back")}
        </button>
        {available.length > 1 && (
          <div className="lang-switch" role="group" aria-label={t("storyLang")}>
            {available.map((l) => (
              <button
                key={l.key}
                type="button"
                className={current.key === l.key ? "on" : ""}
                onClick={() => setLang(l.key)}
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="place-top">
        <PlaceImage place={{ ...place, image: place.photos?.[0] || place.image }} className="arch" />
        <div className="place-head">
          <small className="eyebrow">{t("cat_" + place.category)} {place.demo && <span className="demo-badge">{t("demoBadge")}</span>}</small>
          <h1 dir={current.dir}>{name}</h1>
          <ul className="facts">
            {when && <li><Icon name="calendar" size={16} /> {when}</li>}
            {street && <li><Icon name="pin" size={16} /> {street}</li>}
          </ul>
        </div>
      </div>

      {isNew && (
        <div className="toast" role="status">
          <span className="toast-stamp"><Icon name="check" size={18} /></span>
          <span>
            <strong>{t("newStamp")}</strong>
            <small>{t("plusStory", { n: POINTS.story })}</small>
          </span>
        </div>
      )}

      <PlaceMedia key={"m" + place.id} place={place} storyText={story || ""} storyLang={current.key} />

      <article className="story" dir={current.dir} lang={current.key}>
        {story ? story.split("\n").map((para, i) => <p key={i}>{para}</p>) : <p>{t("noStory")}</p>}
      </article>

      {place.demo && <p className="note">{t("demoNote")}</p>}

      <PlaceMap key={"p" + place.id} place={place} />

      <ShopOffers key={"o" + place.id} place={place} />

      <GuideChat key={place.id} place={place} />

      <div className="row">
        <Link to="/trail" className="btn btn-gold"><Icon name="compass" size={18} /> {t("planTrail")}</Link>
        <Link to="/passport" className="btn btn-line"><Icon name="passport" size={18} /> {t("myPassport")}</Link>
      </div>
    </main>
  );
}
