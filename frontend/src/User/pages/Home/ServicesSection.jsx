import { useState } from "react";
import SectionArrow from "./SectionArrow";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  ArrowUpLeft,
  Database,
  Network,
  Cpu,
  Handshake,
  ClipboardList,
  FlaskConical,
  Megaphone,
  Presentation,
  UsersRound,
} from "lucide-react";

const legacyServiceConfig = [
  {
    id: "linking",
    titleKey: "submenu.services.linking_researchers_industrial_companies",
    descriptionKey: "services_section.descriptions.linking",
    to: "/linkingresearcherscompanies",
    icon: UsersRound,
    layout: "lg:col-span-7 lg:min-h-[330px]",
    featured: true,
  },
  {
    id: "database",
    titleKey: "submenu.services.database_research_technologies_available_industrial_application",
    descriptionKey: "services_section.descriptions.database",
    to: "/researchDatabase",
    icon: Database,
    layout: "lg:col-span-5 lg:min-h-[330px]",
  },
  {
    id: "workshops",
    titleKey: "submenu.services.joint_workshops_seminars",
    descriptionKey: "services_section.descriptions.workshops",
    to: "/workshopsseminars",
    icon: Presentation,
    layout: "lg:col-span-6",
  },
  {
    id: "marketing",
    titleKey: "submenu.services.supporting_marketing_investment_scientific_research_outputs",
    descriptionKey: "services_section.descriptions.marketing",
    to: "/services/marketing",
    icon: Megaphone,
    layout: "lg:col-span-6",
  },
];

const serviceConfig = [
  { id: 'linking', to: '/linkingresearcherscompanies', icon: Network, layout: 'lg:col-span-7 lg:min-h-[330px]', featured: true },
  { id: 'database', to: '/researchDatabase', icon: Database, layout: 'lg:col-span-5 lg:min-h-[330px]' },
  { id: 'cooperation', to: '/linkingresearchersindustrial', icon: Handshake, layout: 'lg:col-span-6' },
  { id: 'programs', to: '/countryDatabase', icon: ClipboardList, layout: 'lg:col-span-6' },
  { id: 'digital', to: '/centersExcellenceAI', icon: Cpu, layout: 'lg:col-span-6' },
  { id: 'outputs', to: '/researchDatabase', icon: FlaskConical, layout: 'lg:col-span-6' },
];

const ServicesSection = () => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const reduceMotion = useReducedMotion();
  const services = isRtl ? serviceConfig : legacyServiceConfig;
  const [selectedId, setSelectedId] = useState("linking");
  const selectedIndex = Math.max(0, services.findIndex((service) => service.id === selectedId));
  const selected = services[selectedIndex];
  const SelectedIcon = selected.icon;
  const title = (service, index) => t(isRtl ? `services_section.items.${index}.title` : service.titleKey);
  const description = (service, index) => t(isRtl ? `services_section.items.${index}.description` : service.descriptionKey);
  const actionLabel = isRtl ? "اكتشف الخدمة" : i18n.language.startsWith("fr") ? "Découvrir le service" : "Explore service";

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      aria-labelledby="home-services-title"
      className="relative overflow-hidden bg-[#F2FCFF] py-10 md:py-14"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A1EDFF] to-transparent" />
      <div className="home-section-content relative">
        <div className="flex flex-col">
          <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="home-section-heading"
          >

            <div className="flex items-center gap-3 justify-center">
<h2 id="home-services-title" className="home-section-title text-slate-950">
              <Link to="/linkingresearcherscompanies" className="rounded-sm transition-colors hover:text-[#007A94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("menu.services")}</Link>
            </h2>
<SectionArrow to="/linkingresearcherscompanies" label={t("menu.services")} />
</div>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#4C707B]">
              {t("services_section.subtitle")}
            </p>
            <div aria-hidden="true" className="mt-4 flex items-center justify-center gap-2">
              <span className="h-1 w-12 rounded-full bg-[#00C9F2]" />
              <span className="h-1 w-3 rounded-full bg-[#63E1FA]" />
              <span className="h-1 w-3 rounded-full bg-[#A1EDFF]" />
            </div>
          </motion.header>

          <div className="overflow-hidden rounded-[2rem] border border-[#CDEFF7] bg-white p-3 shadow-[0_20px_65px_rgba(0,122,148,0.08)] sm:p-5 lg:grid lg:grid-cols-[1.05fr_1fr] lg:gap-5">
            <div className="space-y-2 lg:py-2">
              {services.map((service, index) => {
                const Icon = service.icon;
                const active = service.id === selected.id;
                return (
                  <div key={service.id}>
                    <h3>
                      <button type="button" aria-pressed={active} onClick={() => setSelectedId(service.id)} className={`group flex w-full items-center gap-3 rounded-2xl border p-4 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C9F2] sm:gap-4 ${active ? "border-[#A1EDFF] bg-[#ECFCFF]" : "border-transparent hover:border-[#DDF3F8] hover:bg-[#F6FCFE]"}`}>
                        <span aria-hidden="true" className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors ${active ? "bg-[#007A94] text-white shadow-md shadow-[#007A94]/15" : "bg-[#F0F9FC] text-[#007A94]"}`}><Icon size={23} strokeWidth={1.7} /></span>
                        <span className={`flex-1 text-sm font-bold leading-7 sm:text-base ${active ? "text-[#006176]" : "text-[#365C66]"}`}>{title(service, index)}</span>
                        <span aria-hidden="true" className={`font-sans text-xs tabular-nums ${active ? "text-[#007A94]" : "text-[#9CBBC3]"}`}>{String(index + 1).padStart(2, "0")}</span>
                      </button>
                    </h3>
                    {active && <div className="px-5 pb-5 pt-3 lg:hidden">
                      <p className="text-sm leading-8 text-slate-500">{description(service, index)}</p>
                      <Link to={service.to} className="mt-4 inline-flex items-center gap-3 rounded-xl bg-[#007A94] px-5 py-3 text-sm font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{actionLabel}<ArrowUpLeft size={18} className={isRtl ? "" : "rotate-90"} /></Link>
                    </div>}
                  </div>
                );
              })}
            </div>
            <div className="relative hidden min-h-[520px] flex-col overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#004C5D] via-[#005F74] to-[#00313D] p-9 text-white lg:flex xl:p-11">
              <div aria-hidden="true" className="pointer-events-none absolute -end-24 -top-28 h-96 w-96 rounded-full border-[55px] border-[#00C9F2]/10" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -start-24 h-80 w-80 rounded-full bg-[#00C9F2]/10 blur-3xl" />
              <div aria-hidden="true" className="relative flex items-center justify-between">
                <span className="h-1 w-14 rounded-full bg-[#00C9F2]" />
                <span className="font-sans text-xs tracking-widest text-[#A1EDFF]">{String(selectedIndex + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}</span>
              </div>
              <motion.div key={selected.id} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="relative flex flex-1 flex-col items-start pt-10">
                <span aria-hidden="true" className="mb-8 grid h-24 w-24 place-items-center rounded-[1.75rem] border border-[#63E1FA]/40 bg-gradient-to-br from-[#00C9F2]/30 to-[#00C9F2]/5 text-[#A1EDFF] shadow-[0_8px_0_rgba(0,24,33,0.2),inset_0_1px_0_rgba(255,255,255,0.2)]"><SelectedIcon size={44} strokeWidth={1.3} /></span>
                <h3 className="text-2xl font-black leading-[1.7] xl:text-3xl">{title(selected, selectedIndex)}</h3>
                <p className="mb-8 mt-4 text-sm leading-8 text-[#CFECF3]">{description(selected, selectedIndex)}</p>
                <Link to={selected.to} className="group mt-auto inline-flex items-center gap-5 rounded-xl bg-white px-6 py-3.5 text-sm font-black text-[#007A94] shadow-lg shadow-[#00313D]/10 transition-colors hover:bg-[#DFF9FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#63E1FA]">{actionLabel}<ArrowUpLeft size={20} className={isRtl ? "" : "rotate-90"} /></Link>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
