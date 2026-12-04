import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Link } from "react-router-dom";
import { useLang } from "./i18n.jsx";
import { getWallet } from "./store.js";
import Icon from "./components/Icon.jsx";
import Home from "./pages/Home.jsx";
import Place from "./pages/Place.jsx";
import TrailPlanner from "./pages/TrailPlanner.jsx";
import Passport from "./pages/Passport.jsx";
import StoryBuilder from "./pages/StoryBuilder.jsx";
import QrCodes from "./pages/QrCodes.jsx";
import Scan from "./pages/Scan.jsx";
import MapPage from "./pages/MapPage.jsx";
import Owner from "./pages/Owner.jsx";

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

function usePoints() {
  const [points, setPoints] = useState(getWallet().points);
  useEffect(() => {
    const update = () => setPoints(getWallet().points);
    window.addEventListener("wallet", update);
    return () => window.removeEventListener("wallet", update);
  }, []);
  return points;
}

export default function App() {
  const { t, lang, setLang } = useLang();
  const online = useOnline();
  const points = usePoints();
  const nav = [
    { to: "/", icon: "home", label: t("navHome"), end: true },
    { to: "/map", icon: "map", label: t("navMap") },
    { to: "/scan", icon: "scan", label: t("navScan"), main: true },
    { to: "/trail", icon: "compass", label: t("navTrail") },
    { to: "/passport", icon: "passport", label: t("navPassport") },
  ];


  return (
    <div className="app">
      <header className="topbar no-print">
        <Link to="/" className="brand">
          <span className="brand-mark"><Icon name="gates" size={20} /></span>
          <span>
            <strong>{t("brand")}</strong>
            <small>{t("brandSub")}</small>
          </span>
        </Link>
        <div className="top-right">
        <Link to="/passport" className="points-pill"><Icon name="sparkle" size={14} /> {points} {t("pointsShort")}</Link>
        <div className="lang-switch" role="group" aria-label="Language">
          <button className={lang === "ar" ? "on" : ""} onClick={() => setLang("ar")}>عربي</button>
          <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
        </div>
        </div>
      </header>

      {!online && (
        <div className="offline-bar no-print"><Icon name="cloudOff" size={16} /> {t("youOffline")}</div>
      )}

      <div className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/place/:id" element={<Place />} />
          <Route path="/trail" element={<TrailPlanner />} />
          <Route path="/passport" element={<Passport />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/owner" element={<Owner />} />
          <Route path="/owner/story" element={<StoryBuilder />} />
          <Route path="/owner/qr" element={<QrCodes />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>

      <nav className="bottomnav no-print">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={n.main ? "main" : undefined}>
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
