import { useEffect, useState } from "react";
import { IS_PREVIEW } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// Visitor view: a photo album to look through and an audio player (or TTS narration) to listen to.
export default function PlaceMedia({ place, storyText = "", storyLang = "ar" }) {
  const { t } = useLang();
  const [open, setOpen] = useState(null);
  const [broken, setBroken] = useState([]); // photos whose file is missing are hidden
  const [speaking, setSpeaking] = useState(false);
  const photos = (place.photos || []).filter((p) => !broken.includes(p) && !(IS_PREVIEW && p.startsWith("/")));
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window && Boolean(storyText);

  useEffect(() => {
    setSpeaking(false);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [place.id, storyLang]);

  function toggleSpeak() {
    if (!canSpeak) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(storyText);
    utter.lang = storyLang === "ar" ? "ar-SA" : "en-US";
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(utter);
  }

  return (
    <>
      {photos.length > 0 && (
        <section className="media-box" aria-label={t("photosTitle")}>
          <div className="media-head">
            <h2><Icon name="image" size={20} /> {t("photosTitle")}</h2>
          </div>
          <div className="album">
            {photos.map((src) => (
              <button key={src.slice(0, 80) + src.length} className="album-item" onClick={() => setOpen(src)}>
                <img src={src} alt="" loading="lazy" onError={() => setBroken((b) => [...b, src])} />
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="media-box audio-box" aria-label={t("audioTitle")}>
        <div className="media-head">
          <h2><Icon name="headphones" size={20} /> {t("audioTitle")}</h2>
          {!place.audio && canSpeak && (
            <button
              type="button"
              className={`btn mini ${speaking ? "btn-rec" : "btn-gold"}`}
              onClick={toggleSpeak}
            >
              <Icon name={speaking ? "stop" : "headphones"} size={16} />{" "}
              {speaking ? t("ttsStop") : t("ttsListen")}
            </button>
          )}
        </div>
        {place.audio ? (
          <>
            <p className="hint">{t("hearOwner")}</p>
            <audio controls src={place.audio} />
          </>
        ) : canSpeak ? (
          <p className="hint">{t("ttsHint")}</p>
        ) : (
          <p className="hint">{t("noAudio")}</p>
        )}
      </section>

      {open && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <img src={open} alt="" />
          <button className="lightbox-x" aria-label="Close" onClick={() => setOpen(null)}><Icon name="close" size={22} /></button>
        </div>
      )}
    </>
  );
}
