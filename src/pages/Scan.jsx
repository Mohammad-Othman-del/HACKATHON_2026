import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsQR from "jsqr";
import { getAllPlaces, getPassport } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "../components/Icon.jsx";

export default function Scan() {
  const { t } = useLang();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [status, setStatus] = useState("starting"); // starting | looking | nocam | unknown
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stream;
    let frame;
    let unknownTimer;
    let lastScan = 0;
    let stopped = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    function tick(now = 0) {
      if (stopped) return;
      const v = videoRef.current;
      // Throttle decoding to ~6.5 FPS (150ms) to save phone battery without losing responsiveness
      if (v && v.readyState >= 2 && v.videoWidth && now - lastScan >= 150) {
        lastScan = now;
        // scan a reduced frame: faster, and plenty for a QR code
        const scale = Math.min(1, 480 / v.videoWidth);
        canvas.width = v.videoWidth * scale;
        canvas.height = v.videoHeight * scale;
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(img.data, img.width, img.height);
        if (code?.data) {
          const m = code.data.match(/\/place\/([\w-]+)/);
          if (m && getAllPlaces().some((p) => p.id === m[1])) {
            stopped = true;
            navigator.vibrate?.(80);
            navigate(`/place/${m[1]}`);
            return;
          }
          setStatus("unknown");
          clearTimeout(unknownTimer);
          unknownTimer = setTimeout(() => !stopped && setStatus("looking"), 2500);
        }
      }
      frame = requestAnimationFrame(tick);
    }

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) return stream.getTracks().forEach((tr) => tr.stop());
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setStatus("looking");
        tick();
      } catch {
        setStatus("nocam");
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(unknownTimer);
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [attempt]);

  // For the pitch if the camera fails: opens a place not discovered yet
  function demoScan() {
    const seen = getPassport();
    const places = getAllPlaces();
    const next = places.find((p) => !seen.includes(p.id)) || places[0];
    navigate(`/place/${next.id}`);
  }

  const text = { starting: "scanStarting", looking: "scanLooking", nocam: "scanNoCam", unknown: "scanUnknown" }[status];

  return (
    <main className="scan">
      <div>
        <h1>{t("scanTitle")}</h1>
        <p className="lead">{t("scanSub")}</p>
      </div>

      <div className={`viewfinder ${status}`}>
        <video ref={videoRef} playsInline muted />
        <span className="corner c1" /><span className="corner c2" /><span className="corner c3" /><span className="corner c4" />
        {status === "looking" && <span className="scanline" />}
        {status === "nocam" && <Icon name="scan" size={64} />}
      </div>

      <p className={`note ${status === "nocam" || status === "unknown" ? "warn" : ""}`} role="status">{t(text)}</p>

      <div className="row">
        {status === "nocam" && (
          <button className="btn btn-navy" onClick={() => { setStatus("starting"); setAttempt((a) => a + 1); }}>
            {t("scanRetry")}
          </button>
        )}
        <button className="btn btn-line" onClick={demoScan}>{t("scanDemo")}</button>
      </div>
    </main>
  );
}
