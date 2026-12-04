import { useState } from "react";
import { getWallet, redeemOffer, confirmPurchase, markCouponUsed, POINTS } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// Shown on a shop's page: its offer (paid for with points) and the "I bought here" check.
export default function ShopOffers({ place }) {
  const { t, pick } = useLang();
  const [wallet, setWallet] = useState(getWallet());
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null); // "ok" | "wrong" | "cooldown"

  const offer = place.offer;
  const coupon = wallet.coupons.find((c) => c.placeId === place.id && !c.used);
  const missing = offer ? offer.cost - wallet.points : 0;

  function redeem() {
    redeemOffer(place);
    setWallet(getWallet());
  }
  function useCoupon(voucherCode) {
    markCouponUsed(voucherCode);
    setWallet(getWallet());
  }
  function confirm(e) {
    e.preventDefault();
    setResult(confirmPurchase(place, code));
    setCode("");
    setWallet(getWallet());
  }

  return (
    <>
      {offer && (
        <section className="offer">
          <small className="eyebrow">{t("offerTitle")}</small>
          <strong>{pick(offer.text)}</strong>
          {coupon ? (
            <div className="coupon">
              <small>{t("couponReady")}</small>
              <code dir="ltr">{coupon.code}</code>
              <button type="button" className="btn btn-line mini" onClick={() => useCoupon(coupon.code)}>
                <Icon name="check" size={15} /> {t("markUsed")}
              </button>
            </div>
          ) : (
            <>
              <span className="cost">{t("offerCost", { n: offer.cost })}</span>
              {missing > 0 ? (
                <span className="dim">{t("needMore", { n: missing })}</span>
              ) : (
                <button type="button" className="btn btn-gold" onClick={redeem}>
                  <Icon name="sparkle" size={18} /> {t("redeem")}
                </button>
              )}
            </>
          )}
        </section>
      )}

      {place.shopCode && (
        <section className="bought">
          <strong>{t("boughtTitle")}</strong>
          <p className="hint">{t("boughtSub", { n: POINTS.purchase })}</p>
          <form className="ask" onSubmit={confirm}>
            <input id="shop-code" dir="ltr" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("shopCodePh")} aria-label={t("shopCodePh")} />
            <button className="btn btn-navy" disabled={!code.trim()}>{t("confirm")}</button>
          </form>
          {place.demo && <p className="hint">{t("shopCodeDemo")}</p>}
          {result === "ok" && <p className="note" role="status">{t("codeOk", { n: POINTS.purchase })}</p>}
          {result === "cooldown" && <p className="note" role="status">{t("codeCooldown")}</p>}
          {result === "wrong" && <p className="note warn" role="alert">{t("codeWrong")}</p>}
        </section>
      )}
    </>
  );
}
