import { MapPin } from "lucide-react";
import { arabCountries } from "../data/arabCountries";

const countryAliases = [
  { code: "ae", names: ["united arab emirates", "uae", "الإمارات"] },
  { code: "sa", names: ["saudi arabia", "السعودية"] },
  { code: "eg", names: ["egypt", "مصر"] },
  { code: "ma", names: ["morocco", "المغرب"] },
  { code: "jo", names: ["jordan", "الأردن"] },
  { code: "bh", names: ["bahrain", "البحرين"] },
  { code: "tn", names: ["tunisia", "تونس", "التونسية"] },
  { code: "dz", names: ["algeria", "الجزائر"] },
  { code: "dj", names: ["djibouti", "جيبوتي"] },
  { code: "sd", names: ["sudan", "السودان"] },
  { code: "sy", names: ["syria", "سوريا", "السورية"] },
  { code: "so", names: ["somalia", "الصومال"] },
  { code: "iq", names: ["iraq", "العراق"] },
  { code: "om", names: ["oman", "عمان", "عُمان"] },
  { code: "ps", names: ["palestine", "فلسطين"] },
  { code: "qa", names: ["qatar", "قطر"] },
  { code: "kw", names: ["kuwait", "الكويت"] },
  { code: "lb", names: ["lebanon", "لبنان", "اللبنانية"] },
  { code: "ly", names: ["libya", "ليبيا"] },
  { code: "mr", names: ["mauritania", "موريتانيا", "الموريتانية"] },
  { code: "ye", names: ["yemen", "اليمن", "اليمنية"] },
];

const getCountryFlagUrl = (item) => {
  const location = `${item.locationEn ?? ""} ${item.locationAr ?? ""}`.toLocaleLowerCase();
  const country = arabCountries.find(({ nomPays, nameEn }) =>
    [nomPays, nameEn].some((name) => location.includes(name.toLocaleLowerCase()))
  ) || countryAliases.find(({ names }) => names.some((name) => location.includes(name)));
  return country ? `https://flagcdn.com/w40/${country.code}.png` : null;
};

const MediaLocationLabel = ({ item, location, className = "text-[#007A94]" }) => {
  const flagUrl = getCountryFlagUrl(item);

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
      <span>{location}</span>
    </span>
  );
};

export default MediaLocationLabel;
