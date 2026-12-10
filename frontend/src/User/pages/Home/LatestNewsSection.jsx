import SectionArrow from "./SectionArrow";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { ArrowLeft, Newspaper } from "lucide-react";

import apiAdmin from "../../../api/apiAdmin";
import MediaLocationLabel from "../../../components/MediaLocationLabel";

const fallbackNewsItems = [
  {
    id: 1,
    date: "2026-06-15T10:00:00Z",
    image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=85&w=1000",
  },
  {
    id: 2,
    date: "2026-05-28T14:30:00Z",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=85&w=1000",
  },
  {
    id: 3,
    date: "2026-05-10T09:15:00Z",
    image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=85&w=1000",
  },
];

const LatestNewsSection = () => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const [publishedNews, setPublishedNews] = useState(null);

  useEffect(() => {
    let mounted = true;
    apiAdmin.get("/media-items", { params: { category: "news" } })
      .then(({ data }) => {
        if (mounted) setPublishedNews((data.data ?? []).slice(0, 3).map((item) => ({
          ...item,
          locationAr: item.location_ar,
          locationEn: item.location_en,
          image: item.image_url,
        })));
      })
      .catch(() => { if (mounted) setPublishedNews(null); });
    return () => { mounted = false; };
  }, []);

  const newsItems = publishedNews?.length ? publishedNews : fallbackNewsItems;
  const localized = (item, field) => isRtl
    ? item[`${field}_ar`] || item[`${field}_en`]
    : item[`${field}_en`] || item[`${field}_ar`];

  return (
    <section dir={isRtl ? "rtl" : "ltr"} className="relative overflow-hidden bg-slate-50 py-20 md:py-28">
      <div className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full bg-[#D0F6FF]/70 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-[#D0F6FF]/60 blur-[110px]" />

      <div className="container relative z-10 mx-auto px-6">
        <motion.header
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex flex-col gap-7 md:mb-14 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A1EDFF] bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-[#007A94] shadow-sm">
              <Newspaper size={14} />
              {t("menu.media_center")}
            </span>
            <div className="flex items-center gap-3">
<h2 className="text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              <Link to="/mediaCenter" className="rounded-sm transition-colors hover:text-[#007A94] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2]">{t("latest_news.title")}</Link>
            </h2>
<SectionArrow to="/mediaCenter" label={t("latest_news.title")} />
</div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
              {t("latest_news.subtitle")}
            </p>
          </div>

          <Link
            to="/mediaCenter"
            className="group inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-800 shadow-sm transition-all hover:border-[#63E1FA] hover:text-[#007A94] hover:shadow-md"
          >
            {t("latest_news.view_all")}
            <ArrowLeft size={16} className={`transition-transform ${isRtl ? "group-hover:-translate-x-1" : "rotate-180 group-hover:translate-x-1"}`} />
          </Link>
        </motion.header>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newsItems.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: index * 0.09 }}
              className="group overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_14px_40px_rgba(15,23,42,0.06)] transition-all duration-500 hover:-translate-y-1 hover:border-[#63E1FA] hover:shadow-[0_24px_55px_rgba(0,201,242,0.13)]"
            >
              <Link to="/mediaCenter" className="flex h-full flex-col">
                <div className="relative h-56 overflow-hidden bg-slate-200">
                  <img
                    src={item.image || fallbackNewsItems[index % fallbackNewsItems.length].image}
                    alt={(localized(item, "title") || t(`latest_news.items.n${item.id}.title`))}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent" />
                  <span className="absolute bottom-4 right-4 rounded-full border border-white/25 bg-slate-950/45 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.13em] text-white backdrop-blur-md rtl:left-4 rtl:right-auto">
                    {t("latest_news.category")}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  {(item.locationAr || item.locationEn) && (
                    <MediaLocationLabel
                      item={item}
                      location={localized(item, "location")}
                      className="mb-3 w-fit rounded-full border border-[#A1EDFF] bg-[#ECFCFF] px-3 py-1.5 text-[#007A94]"
                    />
                  )}
                  <h3 className="text-xl font-black leading-8 text-slate-900 transition-colors group-hover:text-[#007A94]">
                    {(localized(item, "title") || t(`latest_news.items.n${item.id}.title`))}
                  </h3>
                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">
                    {(localized(item, "description") ?? t(`latest_news.items.n${item.id}.description`))}
                  </p>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-xs font-black uppercase tracking-[0.14em] text-[#007A94]">
                    {t("latest_news.read_more")}
                    <ArrowLeft size={15} className={`transition-transform ${isRtl ? "group-hover:-translate-x-1" : "rotate-180 group-hover:translate-x-1"}`} />
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LatestNewsSection;
