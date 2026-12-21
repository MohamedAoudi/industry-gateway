import { MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";
import { countryForLocation, normalizeMediaLocation } from "../data/mediaLocation";

const MediaLocationLabel = ({ item, location, className = "text-[#007A94]" }) => {
  const { i18n } = useTranslation();
  const country = countryForLocation(location) || countryForLocation(item.locationAr || item.location_ar) || countryForLocation(item.locationEn || item.location_en);
  const flagUrl = country ? `https://flagcdn.com/w40/${country.code}.png` : null;
  const label = country && item.category === "releases"
    ? (i18n.dir() === "rtl" ? country.nomPays : country.nameEn)
    : normalizeMediaLocation(location);

  return (
    <span className={`inline-flex max-w-full items-center gap-2 text-xs font-bold ${className}`}>
      <MapPin size={14} className="shrink-0" />
      {flagUrl && (
        <img
          src={flagUrl}
          alt=""
          className="h-4 w-6 shrink-0 rounded-sm border border-slate-200 object-cover shadow-sm"
        />
      )}
      <span className="min-w-0 whitespace-normal break-words leading-5">{label}</span>
    </span>
  );
};

export default MediaLocationLabel;
