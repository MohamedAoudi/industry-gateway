import { Link } from "react-router-dom";
import SectionArrow from "./SectionArrow";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Cpu,
  Database,
  Globe2,
  Lightbulb,
  Network,
  Rocket,
  Sparkles,
} from "lucide-react";

const goalIcons = [Lightbulb, Rocket, Globe2, Network, Cpu, Database];

const CoreGoals = () => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  const goals = goalIcons.map((icon, index) => ({
    icon,
    number: String(index + 1).padStart(2, "0"),
    title: t(`about_sections.goals.g${index + 1}`),
    description: t(`about_sections.goals.g${index + 1}_desc`),
  }));

  return (
    <section
      dir={isRtl ? "rtl" : "ltr"}
      className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#00313D] to-slate-950 py-12 text-white md:py-16"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#2AD5F5]/20 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#2AD5F5]/15 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-[80px] border-white/[0.015]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2AD5F5]/70 to-transparent" />

      <div className="container relative z-10 mx-auto px-6">
        <div className="mb-7 md:mb-9">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl"
          >
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2AD5F5]/20 bg-[#2AD5F5]/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-[#63E1FA]">
              <Sparkles size={14} />
              {t("about_sections.goals.subtitle")}
            </span>
            <div className="flex items-center gap-3">
<h2 className="max-w-4xl text-2xl font-black leading-snug tracking-tight sm:text-3xl lg:text-4xl">
              <Link to="/about" className="rounded-sm transition-colors hover:text-[#007A94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("about_sections.goals.title")}</Link>
            </h2>
<SectionArrow to="/about" label={t("about_sections.goals.title")} />
</div>
          </motion.div>

        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal, index) => {
            const Icon = goal.icon;

            return (
              <motion.article
                key={goal.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.07 }}
                className="group relative min-h-[200px] overflow-hidden rounded-2xl border border-[#2AD5F5]/25 bg-gradient-to-br from-[#00C9F2] to-[#007A94] p-5 shadow-[0_8px_24px_rgba(0,201,242,0.10)] transition-all duration-500 hover:-translate-y-1"
              >
                <div className="pointer-events-none absolute -bottom-16 -right-16 h-44 w-44 rounded-full border-[35px] border-white/[0.035] transition-transform duration-700 group-hover:scale-125" />

                <div className="relative flex h-full flex-col">
                  <div className="flex items-start justify-between gap-5">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/15 text-white">
                      <Icon size={20} strokeWidth={1.8} />
                    </span>
                    <span className="text-2xl font-black leading-none text-white/30">
                      {goal.number}
                    </span>
                  </div>

                  <div className="mt-4 flex-1">
                    <h3 className="text-lg font-bold leading-7 text-white">
                      {goal.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#ECFCFF]/90">
                      {goal.description}
                    </p>
                  </div>


                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoreGoals;
