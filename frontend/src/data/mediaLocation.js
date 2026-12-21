import { arabCountries } from "./arabCountries.js";

// Match the portal's country list while retaining the city and venue text.
const aliases = {
  jo: ["الأردن", "الاردن", "Jordan"],
  ae: ["دولة الامارات العربية المتحدة", "دولة الإمارات العربية المتحدة", "دولة الامارات العربية", "دولة الإمارات العربية", "دولة الامارات المتحدة", "دولة الامارات", "الإمارات", "الامارات", "UAE"],
  bh: ["مملكة الحرين", "البحرين", "Bahrain"],
  tn: ["تونس", "Tunisia"],
  dz: ["الجزائر", "Algeria"],
  dj: ["جمهورية جبوتي", "جيبوتي", "جبوتي", "Djibouti"],
  sa: ["السعودية", "Saudi Arabia"],
  sd: ["دولة السودان", "السودان", "Sudan"],
  sy: ["سوريا", "سورية", "Syria"],
  so: ["جمهورية الصومال", "الصومال", "Somalia"],
  iq: ["العراق", "Iraq"],
  om: ["سلطنة عُمان", "عُمان", "عمان", "Oman"],
  ps: ["فلسطين", "Palestine"],
  qa: ["قطر", "Qatar"],
  km: ["جزر القمر", "Comoros"],
  kw: ["الكويت", "Kuwait"],
  lb: ["لبنان", "Lebanon"],
  ly: ["ليبيا", "Libya"],
  eg: ["دولة مصر العربية", "مصر", "Egypt"],
  ma: ["المغرب", "Morocco"],
  mr: ["موريتانيا", "مورتانيا", "Mauritania"],
  ye: ["اليمن", "Yemen"],
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matches = arabCountries.flatMap((country) =>
  [country.nomPays, country.nameEn, ...(aliases[country.code] || [])].map((name) => ({
    country,
    name,
    pattern: new RegExp(`(?<![\\p{L}\\p{M}])${escapeRegex(name)}(?![\\p{L}\\p{M}])`, "iu"),
  }))
).sort((a, b) => b.name.length - a.name.length);

export const countryForLocation = (location) => {
  const text = (location || "").normalize("NFKC");
  return matches.find(({ pattern }) => pattern.test(text))?.country || null;
};

export const normalizeMediaLocation = (location) => {
  if (!location || !/[\u0600-\u06ff]/u.test(location)) return location;
  const text = location.normalize("NFKC");
  const match = matches.find(({ name, pattern }) => {
    if (!/[\u0600-\u06ff]/u.test(name)) return false;
    const found = pattern.exec(text);
    if (!found) return false;
    // "الجزائر العاصمة" names the city, rather than a country label.
    return !(name === "الجزائر" && /^\s+العاصمة/u.test(text.slice(found.index + found[0].length)));
  });
  return match ? text.replace(match.pattern, match.country.nomPays) : location;
};
