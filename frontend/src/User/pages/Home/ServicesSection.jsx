import SectionArrow from "./SectionArrow";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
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
      className="relative overflow-hidden bg-[#F2FCFF] py-12 md:py-16"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A1EDFF] to-transparent" />
      <div className="container relative mx-auto px-6">
        <div className="flex flex-col gap-6 md:gap-8">
          <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-full max-w-3xl text-center"
          >

            <div className="flex items-center gap-3 justify-center">
<h2 id="home-services-title" className="text-2xl font-black leading-snug tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
              <Link to="/linkingresearcherscompanies" className="rounded-sm transition-colors hover:text-[#007A94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("menu.services")}</Link>
            </h2>
<SectionArrow to="/linkingresearcherscompanies" label={t("menu.services")} />
</div>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              {t("services_section.subtitle")}
            </p>
            <div aria-hidden="true" className="mt-4 flex items-center justify-center gap-2">
              <span className="h-1 w-12 rounded-full bg-[#00C9F2]" />
              <span className="h-1 w-3 rounded-full bg-[#63E1FA]" />
              <span className="h-1 w-3 rounded-full bg-[#A1EDFF]" />
            </div>
          </motion.header>

          <div className="grid w-full gap-3 md:grid-cols-2 xl:grid-cols-3">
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
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#2AD5F5]/25 bg-gradient-to-br from-[#00C9F2] via-[#007A94] to-[#00313D] p-5 transition-[border-color,box-shadow,transform] duration-300 hover:border-[#63E1FA] hover:shadow-[0_16px_40px_-16px_rgba(0,76,93,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00C9F2] focus-visible:ring-offset-4 motion-safe:hover:-translate-y-1"
                  >
                    <span aria-hidden="true" className="absolute inset-x-7 top-0 h-0.5 origin-center scale-x-0 bg-white/60 transition-transform duration-300 group-hover:scale-x-100 group-focus-visible:scale-x-100" />
                    <div className="mb-3 flex items-center justify-between gap-4">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/15 text-white">
                        <Icon aria-hidden="true" size={20} strokeWidth={1.6} />
                      </span>
                      <span aria-hidden="true" className="font-sans text-sm font-semibold tabular-nums tracking-widest text-white/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="text-base font-bold leading-7 text-white">
                      {t(isRtl ? `services_section.items.${index}.title` : service.titleKey)}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#ECFCFF]/90">
                      {t(isRtl ? `services_section.items.${index}.description` : service.descriptionKey)}
                    </p>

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
