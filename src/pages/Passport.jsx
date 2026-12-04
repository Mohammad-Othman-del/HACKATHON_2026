import { useState } from "react";
import { Link } from "react-router-dom";
import { getAllPlaces, getPassport, getWallet, markCouponUsed, POINTS } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

export default function Passport() {
  const { t, pick } = useLang();
  const places = getAllPlaces();
  const placeById = new Map(places.map((p) => [p.id, p]));
  const seen = getPassport();
  const [wallet, setWallet] = useState(getWallet());
  const found = places.filter((p) => seen.includes(p.id)).length;
  const pct = places.length ? Math.round((found / places.length) * 100) : 0;
  const offers = places.filter((p) => p.offer);
  const activeCoupon = (id) => wallet.coupons.find((c) => c.placeId === id && !c.used);

  function useCoupon(code) {
    markCouponUsed(code);
    setWallet(getWallet());
  }

  return (
    <main>
      <section className="wallet">
        <small className="eyebrow">{t("walletTitle")}</small>
        <span className="dim">{t("balance")}</span>
        <span className="big">{wallet.points} <small style={{ fontSize: "1rem" }}>{t("points")}</small></span>
        <div className="progress-track" role="progressbar" aria-valuenow={found} aria-valuemin={0} aria-valuemax={places.length}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <span className="dim">{t("storiesCount", { a: found, b: places.length })} ({pct}%)</span>
      </section>

      <h2>{t("howEarn")}</h2>
      <ul className="earn">
        <li><b>+{POINTS.story}</b>{t("earn1")}</li>
        <li><b>+{POINTS.purchase}</b>{t("earn2")}</li>
      </ul>

      <h2>{t("myCoupons")}</h2>
      {wallet.coupons.length === 0 ? (
        <p className="hint">{t("noCoupons")}</p>
      ) : (
        <div className="reward-list">
          {wallet.coupons.map((c) => {
            const p = placeById.get(c.placeId);
            return (
              <div key={c.code + c.at} className={`reward-row ${c.used ? "used" : "have"}`}>
                <Icon name={p?.category || "shops"} />
                <span>
                  <strong>{p ? pick(p.offer?.text || p.name) : c.placeId}</strong>
                  <small>{p ? pick(p.name) : ""} · <code dir="ltr">{c.code}</code></small>
                </span>
                {c.used ? (
                  <span className="coupon-used">{t("couponUsed")}</span>
                ) : (
                  <button type="button" className="btn btn-line mini" onClick={() => useCoupon(c.code)}>
                    {t("markUsed")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <h2>{t("rewards")}</h2>
      <div className="reward-list">
        {offers.map((p) => {
          const active = activeCoupon(p.id);
          return (
            <Link key={p.id} to={`/place/${p.id}`} className={`reward-row ${active ? "have" : ""}`}>
              <Icon name={p.category} />
              <span>
                <strong>{pick(p.offer.text)}</strong>
                <small>{pick(p.name)}</small>
              </span>
              <span className="cost">
                {active ? <code dir="ltr">{active.code}</code> : t("offerCost", { n: p.offer.cost })}
              </span>
            </Link>
          );
        })}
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
