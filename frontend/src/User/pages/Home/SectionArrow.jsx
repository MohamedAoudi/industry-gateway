import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function SectionArrow({ to, label, onClick }) {
  const { i18n } = useTranslation();
  const className = "inline-grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#A1EDFF] bg-[#ECFCFF] text-[#007A94] transition-colors hover:border-[#00C9F2] hover:bg-[#00C9F2] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2] md:h-12 md:w-12";
  const icon = <ArrowLeft aria-hidden="true" size={19} className={i18n.dir() === "rtl" ? "" : "rotate-180"} />;
  return onClick ? (
    <button type="button" onClick={onClick} aria-label={label} className={className}>{icon}</button>
  ) : (
    <Link to={to} aria-label={label} className={className}>{icon}</Link>
  );
}
