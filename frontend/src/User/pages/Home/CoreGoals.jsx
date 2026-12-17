import "./CoreGoals.css";
import { Link } from "react-router-dom";
import SectionArrow from "./SectionArrow";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Cpu,
  Database,
  Globe2,
  Lightbulb,
  Network,
  Rocket,
  Sparkles,
  Network as OrbitIcon,
} from "lucide-react";

const goalIcons = [Lightbulb, Rocket, Globe2, Network, Cpu, Database];

const CoreGoals = () => {
  const { t, i18n } = useTranslation();
  const reduceMotion = useReducedMotion();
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
      aria-labelledby="strategic-goals-title"
      className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#00313D] to-slate-950 py-16 text-white md:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="container relative z-10 mx-auto px-6">
        <div className="mb-7 md:mb-9">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#2AD5F5]/20 bg-[#2AD5F5]/10 px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] text-[#63E1FA]">
              <Sparkles size={14} />
              {t("about_sections.goals.subtitle")}
            </span>
            <div className="flex items-center justify-center gap-3">
<h2 id="strategic-goals-title" className="max-w-4xl text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              <Link to="/about" className="rounded-sm transition-colors hover:text-[#63E1FA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("about_sections.goals.title")}</Link>
            </h2>
<SectionArrow to="/about" label={t("about_sections.goals.title")} />
</div>
          </motion.div>

        </div>

        <div className="goals-orbit">
          <svg aria-hidden="true" className="goals-orbit__connections" viewBox="0 0 1000 800" fill="none">
            <defs>
              <linearGradient id="goal-orbit-line" x1="180" y1="110" x2="820" y2="690" gradientUnits="userSpaceOnUse"><stop stopColor="#00C9F2" stopOpacity=".2" /><stop offset=".5" stopColor="#63E1FA" /><stop offset="1" stopColor="#00C9F2" stopOpacity=".2" /></linearGradient>
            </defs>
            <ellipse cx="500" cy="400" rx="330" ry="285" stroke="#00C9F2" strokeOpacity=".08" strokeWidth="22" />
            <path d="M500 112 L830 256 L830 544 L500 688 L170 544 L170 256 Z" stroke="url(#goal-orbit-line)" strokeWidth="2" />
            <ellipse cx="500" cy="400" rx="330" ry="285" stroke="#63E1FA" strokeOpacity=".3" strokeDasharray="4 9" />
            {[[500,112],[830,256],[830,544],[500,688],[170,544],[170,256]].map(([x,y]) => <path key={x+","+y} d={`M500 400 L${x} ${y}`} stroke="#00C9F2" strokeOpacity=".18" strokeDasharray="3 7" />)}
          </svg>
          <div className="goals-orbit__hub" aria-hidden="true">
            <span className="goals-orbit__hub-ring" />
            <span className="goals-orbit__hub-icon"><OrbitIcon size={43} strokeWidth={1.2} /></span>
            <span className="goals-orbit__hub-title">{t("about_sections.goals.title")}</span>
            <span className="goals-orbit__hub-dots"><i /><i /><i /></span>
          </div>
          {goals.map((goal, index) => {
            const Icon = goal.icon;
            return (
              <motion.article key={goal.number} initial={reduceMotion ? false : { opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.45, delay: reduceMotion ? 0 : index * 0.06 }} className={`goals-orbit__node goals-orbit__node--${index + 1}`}>
                <div className="goals-orbit__card">
                  <div className="goals-orbit__card-top">
                    <span aria-hidden="true" className="goals-orbit__icon"><Icon size={24} strokeWidth={1.6} /></span>
                    <span aria-hidden="true" className="goals-orbit__number">{goal.number}</span>
                  </div>
                  <h3>{goal.title}</h3>
                  <p>{goal.description}</p>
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
