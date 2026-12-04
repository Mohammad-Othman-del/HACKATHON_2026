import { Link } from "react-router-dom";
import { getAllPlaces, getPassport, getWallet, POINTS } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

export default function Passport() {
  const { t, pick } = useLang();
  const places = getAllPlaces();
  const seen = getPassport();
  const wallet = getWallet();
  const found = places.filter((p) => seen.includes(p.id)).length;
  const offers = places.filter((p) => p.offer);
  const hasCoupon = (id) => wallet.coupons.some((c) => c.placeId === id);

  return (
    <main>
      <section className="wallet">
        <small className="eyebrow">{t("walletTitle")}</small>
        <span className="dim">{t("balance")}</span>
        <span className="big">{wallet.points} <small style={{ fontSize: "1rem" }}>{t("points")}</small></span>
        <span className="dim">{t("storiesCount", { a: found, b: places.length })}</span>
      </section>

      <h2>{t("howEarn")}</h2>
      <ul className="earn">
        <li><b>+{POINTS.story}</b>{t("earn1")}</li>
        <li><b>+{POINTS.purchase}</b>{t("earn2")}</li>
      </ul>

      <h2>{t("rewards")}</h2>
      <div className="reward-list">
        {offers.map((p) => (
          <Link key={p.id} to={`/place/${p.id}`} className={`reward-row ${hasCoupon(p.id) ? "have" : ""}`}>
            <Icon name={p.category} />
            <span>
              <strong>{pick(p.offer.text)}</strong>
              <small>{pick(p.name)}</small>
            </span>
            <span className="cost">
              {hasCoupon(p.id) ? <code dir="ltr">{p.offer.code}</code> : t("offerCost", { n: p.offer.cost })}
            </span>
          </Link>
        ))}
      </div>

      <h2>{t("stampsTitle")}</h2>
      <div className="stamps">
        {places.map((p, i) => {
          const got = seen.includes(p.id);
          return (
            <Link key={p.id} to={`/place/${p.id}`} className={`stamp ${got ? "got" : ""}`} style={{ "--tilt": `${((i * 37) % 13) - 6}deg` }}>
              <span className="stamp-ring"><Icon name={got ? p.category : "lock"} size={26} /></span>
              <span className="stamp-name">{got ? pick(p.name) : t("locked")}</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
