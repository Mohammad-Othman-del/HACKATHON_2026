import { useState } from "react";
import { IS_PREVIEW } from "../store.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// Visitor view: a photo album to look through and an audio player to listen to.
export default function PlaceMedia({ place }) {
  const { t } = useLang();
  const [open, setOpen] = useState(null);
  const [broken, setBroken] = useState([]); // photos whose file is missing are hidden
  const photos = (place.photos || []).filter((p) => !broken.includes(p) && !(IS_PREVIEW && p.startsWith("/")));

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
        </div>
        {place.audio ? (
          <>
            <p className="hint">{t("hearOwner")}</p>
            <audio controls src={place.audio} />
          </>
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
