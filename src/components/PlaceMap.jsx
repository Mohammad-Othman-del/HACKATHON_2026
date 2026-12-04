import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { IS_PREVIEW } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// A small street map with this place's pin, plus links to the full map and to directions.
export default function PlaceMap({ place }) {
  const { t } = useLang();
  const boxRef = useRef(null);
  const [ok, setOk] = useState(!IS_PREVIEW && navigator.onLine);
  const lat = place.location?.lat, lng = place.location?.lng;

  useEffect(() => {
    if (!ok || !lat) return;
    const map = L.map(boxRef.current, { scrollWheelZoom: false, minZoom: 14, maxZoom: 19 }).setView([lat, lng], 17);
    let loaded = false;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).on("tileload", () => (loaded = true)).addTo(map);
    L.circleMarker([lat, lng], { radius: 11, color: "#fbf7ee", weight: 4, fillColor: "#a8432f", fillOpacity: 1 }).addTo(map);
    if (place.location.approx) L.circle([lat, lng], { radius: 60, color: "#a8432f", weight: 1, fillOpacity: 0.1 }).addTo(map);
    const timer = setTimeout(() => !loaded && setOk(false), 4000);
    return () => { clearTimeout(timer); map.remove(); };
  }, [ok, lat, lng]);

  if (!lat) return null;
  return (
    <section className="media-box" aria-label={t("whereTitle")}>
      <div className="media-head">
        <h2><Icon name="pin" size={20} /> {t("whereTitle")}</h2>
      </div>
      {ok && <div ref={boxRef} className="leaflet-box place-map" dir="ltr" />}
      {place.location.approx && <p className="hint">{t("approxLoc")}</p>}
      <div className="row">
        <Link to={`/map?focus=${place.id}`} className="btn btn-navy mini"><Icon name="map" size={16} /> {t("seeOnMap")}</Link>
        <a className="btn btn-line mini" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`}>
          <Icon name="compass" size={16} /> {t("directions")}
        </a>
      </div>
    </section>
  );
}
