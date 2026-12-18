import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, UserPlus, X } from "lucide-react";

const ExpertRegistrationPrompt = () => {
  const { i18n } = useTranslation();
  const [dismissed, setDismissed] = useState(false);
  const isRtl = i18n.dir() === "rtl";
  const isFrench = i18n.language.startsWith("fr");
  useEffect(() => {
    if (!dismissed) return undefined;
    const timer = window.setTimeout(() => setDismissed(false), 30000);
    return () => window.clearTimeout(timer);
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <aside aria-label={isRtl ? "التسجيل في المنصة" : isFrench ? "Inscription sur la plateforme" : "Platform registration"} className="fixed left-3 top-1/2 z-[70] flex max-w-[calc(100vw-1.5rem)] -translate-y-1/2 flex-row items-center gap-3 [direction:ltr] sm:left-6">
      <Link to="/register?account_type=expert" aria-label={isRtl ? "التسجيل في المنصة" : isFrench ? "Inscription sur la plateforme" : "Platform registration"} className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#63E1FA] bg-gradient-to-br from-[#00C9F2] to-[#007A94] text-white shadow-[0_8px_25px_rgba(0,122,148,0.25)] transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]"><UserPlus aria-hidden="true" size={26} strokeWidth={1.7} /></Link>
      <div dir={isRtl ? "rtl" : "ltr"} className="relative w-56 max-w-[calc(100vw-6rem)] rounded-2xl border border-[#A1EDFF] bg-white p-4 shadow-[0_12px_40px_rgba(0,122,148,0.18)]">
      <span aria-hidden="true" className="absolute -left-[7px] top-1/2 h-3 w-3 -translate-y-1/2 rotate-45 border-b border-l border-[#A1EDFF] bg-white" />
      <button type="button" onClick={() => setDismissed(true)} aria-label={isRtl ? "إغلاق" : isFrench ? "Fermer" : "Close"} className="absolute end-2 top-2 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00C9F2]"><X size={15} /></button>
      <p className="mb-2 pe-5 text-xs font-bold leading-6 text-[#004C5D]">{isRtl ? "خبير أو مختص؟ انضم إلى شبكة خبراء المنصة." : isFrench ? "Expert ou spécialiste ? Rejoignez le réseau de la plateforme." : "An expert or specialist? Join the platform’s expert network."}</p>
      <Link to="/register?account_type=expert" className="inline-flex items-center gap-2 text-sm font-black leading-6 text-[#007A94] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{isRtl ? "للتسجيل في المنصة، اضغط هنا" : isFrench ? "Cliquez ici pour vous inscrire" : "Click here to register"}<ArrowLeft aria-hidden="true" size={16} className={isRtl ? "shrink-0" : "shrink-0 rotate-180"} /></Link>
      </div>
    </aside>
  );
};

export default ExpertRegistrationPrompt;
