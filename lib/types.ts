// The shared data contract. Change it only after telling the whole team.

export type Lang = "ar" | "en";
export type VisitorType = "local" | "tourist";

export type Spot = {
  id: string;
  name: Record<Lang, string>;
  lat: number;
  lng: number;
  story: Record<VisitorType, Record<Lang, string>>;
  audio: Record<Lang, string | null>;
  photoOld: string;
  photoNew: string;
  merchant: {
    name: string;
    offer: string;
    code: string;
    distanceM: number;
  };
};

export type Profile = {
  type: VisitorType;
  lang: Lang;
};
