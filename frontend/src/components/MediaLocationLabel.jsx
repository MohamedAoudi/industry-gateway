import { MapPin } from "lucide-react";
import { countryForLocation, normalizeMediaLocation } from "../data/mediaLocation";

const MediaLocationLabel = ({ item, location, className = "text-[#007A94]" }) => {
  const country = countryForLocation(location) || countryForLocation(item.locationAr || item.location_ar) || countryForLocation(item.locationEn || item.location_en);
  const flagUrl = country ? `https://flagcdn.com/w40/${country.code}.png` : null;

  return (
    <span className={`inline-flex items-center gap-2 text-xs font-bold ${className}`}>
      <MapPin size={14} />
      {flagUrl && (
        <img
          src={flagUrl}
          alt=""
          className="h-4 w-6 rounded-sm border border-slate-200 object-cover shadow-sm"
        />
      )}
      <span>{normalizeMediaLocation(location)}</span>
    </span>
  );
};

export default MediaLocationLabel;
