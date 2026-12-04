import { Link } from "react-router-dom";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

export default function Owner() {
  const { t } = useLang();
  return (
    <main>
      <div>
        <small className="eyebrow">{t("forOwners")}</small>
        <h1>{t("ownerTitle")}</h1>
        <p className="lead">{t("ownerSub")}</p>
      </div>
      <div className="owner-grid">
        <Link to="/owner/story" className="owner-card">
          <Icon name="mic" size={30} />
          <strong>{t("builderTitle")}</strong>
          <small>{t("builderSub")}</small>
        </Link>
        <Link to="/owner/qr" className="owner-card">
          <Icon name="qr" size={30} />
          <strong>{t("ownerQr")}</strong>
          <small>{t("qrSub")}</small>
        </Link>
      </div>
    </main>
  );
}
