import "./CoreGoals.css";
import { Link } from "react-router-dom";
import SectionArrow from "./SectionArrow";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import {
  Factory,
  PackageCheck,
  Handshake,
  Workflow,
  MonitorCog,
  LibraryBig,
} from "lucide-react";

const goalIcons = [Factory, PackageCheck, Handshake, Workflow, MonitorCog, LibraryBig];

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
      className="relative py-10 text-slate-950 md:py-14"
    >
      <div className="home-section-content relative z-10">
        <div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="home-section-heading"
          >
            <div className="flex items-center justify-center gap-3">
<h2 id="strategic-goals-title" className="home-section-title text-slate-950">
              <Link to="/about" className="rounded-sm transition-colors hover:text-[#007A94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("about_sections.goals.title")}</Link>
            </h2>
<SectionArrow to="/about" label={t("about_sections.goals.title")} />
</div>
            <p className="max-w-2xl text-sm leading-7 text-slate-500">
              {t("about_sections.goals.count_label")}
            </p>
          </motion.div>

        </div>

        <div className="strategic-goals-grid">
          {goals.map((goal, index) => {
            const Icon = goal.icon;
            return (
              <motion.article key={goal.number} initial={reduceMotion ? false : { opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.4, delay: reduceMotion ? 0 : index * 0.04 }} className="strategic-goal">
                <Icon aria-hidden="true" className="strategic-goal__watermark" strokeWidth={1.2} />
                <div className="strategic-goal__heading">
                  <span aria-hidden="true" className="strategic-goal__icon"><Icon size={24} strokeWidth={1.5} /></span>
                  <span aria-hidden="true" className="strategic-goal__number">{goal.number}</span>
                </div>
                <h3>{goal.title}</h3>
                <p>{goal.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoreGoals;
