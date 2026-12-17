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

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      aria-labelledby="home-services-title"
      className="relative overflow-hidden bg-[#F2FCFF] py-16 md:py-24"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A1EDFF] to-transparent" />
      <div className="container relative mx-auto px-6">
        <div className="flex flex-col gap-9 md:gap-12">
          <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-full max-w-3xl text-center"
          >

            <div className="flex items-center gap-3 justify-center">
<h2 id="home-services-title" className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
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

          <div className="grid w-full gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.article
                  key={service.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.4, delay: reduceMotion ? 0 : index * 0.04 }}
                  className="h-full"
                >
                  <Link
                    to={service.to}
                    className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition-[border-color,box-shadow,transform] duration-300 hover:border-[#63E1FA] hover:shadow-[0_24px_55px_rgba(0,201,242,0.13)] motion-safe:hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C9F2] focus-visible:ring-offset-4 sm:p-7"
                  >
                    <div className="mb-6 flex items-center justify-between gap-4">
                      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-2xl border border-[#A1EDFF] bg-[#ECFCFF] text-[#007A94] transition-colors group-hover:border-[#00C9F2] group-hover:bg-[#00C9F2] group-hover:text-[#00313D]"><Icon size={26} strokeWidth={1.7} /></span>
                      <span aria-hidden="true" className="font-sans text-sm font-bold text-[#007A94]/40">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="text-lg font-black leading-8 text-slate-900 transition-colors group-hover:text-[#007A94]">{t(isRtl ? `services_section.items.${index}.title` : service.titleKey)}</h3>
                    <p className="mb-6 mt-3 text-sm leading-7 text-slate-500">{t(isRtl ? `services_section.items.${index}.description` : service.descriptionKey)}</p>
                    <span aria-hidden="true" className="mt-auto flex justify-end border-t border-[#ECFCFF] pt-4 text-[#007A94]"><span className="grid h-9 w-9 place-items-center rounded-full border border-[#A1EDFF] bg-[#ECFCFF] transition-colors group-hover:border-[#00C9F2] group-hover:bg-[#00C9F2]"><ArrowUpLeft size={18} className={isRtl ? "" : "rotate-90"} /></span></span>
                  </Link>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
