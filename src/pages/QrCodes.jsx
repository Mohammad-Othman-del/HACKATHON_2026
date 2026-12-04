import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { getAllPlaces, IS_PREVIEW } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

export default function QrCodes() {
  const { t } = useLang();
  const places = getAllPlaces();
  const [base, setBase] = useState(IS_PREVIEW ? "https://your-app.vercel.app" : window.location.origin);
  const isLocal = /localhost|127\.0\.0\.1/.test(base);

  return (
    <main>
      <section className="panel no-print">
        <h1>{t("qrTitle")}</h1>
        <p className="lead">{t("qrSub")}</p>
        <label htmlFor="site-url">{t("siteUrl")}</label>
        <input id="site-url" dir="ltr" value={base} onChange={(e) => setBase(e.target.value.replace(/\/$/, ""))} />
        {isLocal && <p className="note warn">{t("localWarn")}</p>}
        {!IS_PREVIEW && (
          <button className="btn btn-gold" onClick={() => window.print()}>
            <Icon name="print" size={18} /> {t("print")}
          </button>
        )}
      </section>

      <div className="qr-grid">
        {places.map((p) => (
          <div key={p.id} className="qr-card">
            <QRCodeSVG value={`${base}/place/${p.id}`} size={148} level="M" fgColor="#3a2516" />
            <strong>{p.name?.ar || p.name?.en}</strong>
            <span dir="ltr">{p.name?.en || p.name?.ar}</span>
            <small>امسح واسمع الحكاية · Scan for the story</small>
          </div>
        ))}
      </div>
    </main>
  );
}
