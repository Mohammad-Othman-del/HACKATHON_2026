import { useEffect, useState } from "react";
import { IS_PREVIEW } from "../store.js";
import Icon from "./Icon.jsx";

// Shows the place photo. With no photo yet, it draws a stone tile with the category icon.
export default function PlaceImage({ place, className = "" }) {
  const [failed, setFailed] = useState(false);
  const src = IS_PREVIEW && place.image?.startsWith("/") ? null : place.image;
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) {
    return (
      <div className={`img-fallback ${className}`}>
        <Icon name={place.category} size={44} />
      </div>
    );
  }
  return <img src={src} alt="" className={className} loading="lazy" onError={() => setFailed(true)} />;
}
