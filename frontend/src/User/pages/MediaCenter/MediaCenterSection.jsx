import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarDays,
  FileText,
  MapPin,
  Newspaper,
  Quote,
  Sparkles,
  Trophy,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";
import apiAdmin from "../../../api/apiAdmin";
import Pagination from "../../../components/Pagination";
import LocationLabel from "../../../components/MediaLocationLabel";

const mediaBackgrounds = {
  news: '/images/media-news.jpg',
  events: '/images/media-events.jpg',
  releases: '/images/media-library.jpg',
  competitions: '/images/media-awards.jpg',
  stories: '/images/media-stories.jpg',
};

const tabs = [
  { id: "news", labelKey: "submenu.media_center.news", icon: Newspaper },
  { id: "events", labelKey: "submenu.media_center.events", icon: CalendarDays },
  { id: "releases", labelKey: "submenu.media_center.releases", icon: FileText },
  { id: "competitions", labelKey: "submenu.media_center.competitions_prizes", icon: Trophy },
  { id: "stories", labelKey: "submenu.media_center.success_stories", icon: Sparkles },
];

const PdfCover3D = ({ url, thumbnailUrl, title }) => {
  if (!thumbnailUrl) {
    return (
      <span className="grid h-52 w-44 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-[#D0F6FF] shadow-2xl">
        <FileText size={38} />
      </span>
    );
  }

  const Cover = url ? "a" : "span";
  return (
    <Cover
      {...(url ? { href: url, target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={title}
      className="group/cover relative mx-auto block h-52 w-44 shrink-0 [perspective:1000px]"
    >
      <span className="absolute bottom-0 left-3 right-0 h-5 rounded-[50%] bg-slate-950/25 blur-md transition-all duration-500 group-hover/cover:scale-110" />
      <span className="absolute inset-y-2 -left-1 w-4 rounded-l-md bg-gradient-to-r from-slate-950 to-[#006176] shadow-lg [transform:rotateY(-18deg)]" />
      <span className="absolute inset-0 overflow-hidden rounded-r-lg border border-slate-200 bg-white shadow-[12px_16px_28px_rgba(15,23,42,0.24)] transition-all duration-500 [transform:rotateY(-12deg)_rotateX(2deg)] [transform-origin:left_center] group-hover/cover:[transform:rotateY(-4deg)_rotateX(0deg)_translateY(-4px)]">
        <img src={thumbnailUrl} alt="" className="pointer-events-none h-full w-full object-contain object-top" />
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/10 via-transparent to-white/10" />
      </span>
    </Cover>
  );
};

const mediaContent = {
  news: [
    {
      id: 1,
      titleAr: "إطلاق المبادرة العربية لدعم ابتكارات الذكاء الاصطناعي في الصناعة",
      titleEn: "Launch of the Arab Initiative to Support AI Innovations in Industry",
      descriptionAr: "مبادرة جديدة تهدف إلى تمويل الشراكات بين مراكز الأبحاث والمصانع لتبني حلول الذكاء الاصطناعي.",
      descriptionEn: "A new initiative aims to fund partnerships between research centers and factories adopting AI solutions.",
      date: "2026-06-15T10:00:00Z",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=85&w=1200",
    },
    {
      id: 2,
      titleAr: "توقيع اتفاقية تعاون لنقل التكنولوجيا بين الجامعات والمنشآت الصناعية",
      titleEn: "Technology Transfer Agreement Between Universities and Industrial Plants",
      descriptionAr: "اتفاقية تضمن حماية الملكية الفكرية وتسهيل انتقال أبحاث الحلول التقنية إلى خطوط الإنتاج.",
      descriptionEn: "An agreement protecting intellectual property and moving technical research to production lines.",
      date: "2026-05-28T14:30:00Z",
      image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=85&w=1200",
    },
    {
      id: 3,
      titleAr: "ندوة افتراضية حول مستقبل الطاقة المستدامة في القطاع الصناعي العربي",
      titleEn: "Virtual Webinar on Sustainable Energy in the Arab Industrial Sector",
      descriptionAr: "خبراء ومستثمرون يناقشون تقليل الانبعاثات الكربونية بالاعتماد على الابتكارات الهندسية المحلية.",
      descriptionEn: "Experts discuss reducing carbon emissions through locally developed engineering innovations.",
      date: "2026-05-10T09:15:00Z",
      image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=85&w=1200",
    },
  ],
  events: [
    {
      id: 4,
      titleAr: "الملتقى العربي الأول للابتكار الصناعي ونقل التكنولوجيا",
      titleEn: "The 1st Arab Forum for Industrial Innovation and Technology Transfer",
      descriptionAr: "ملتقى يجمع نخبة من العلماء والمصنعين لبحث فرص الاستثمار والتعاون المشترك.",
      descriptionEn: "A forum bringing together scientists and manufacturers to discuss joint investment opportunities.",
      date: "2026-07-12T08:00:00Z",
      locationAr: "المملكة العربية السعودية",
      locationEn: "Saudi Arabia",
    },
    {
      id: 5,
      titleAr: "ورشة عمل: صياغة براءات الاختراع وحماية الملكية الفكرية",
      titleEn: "Workshop: Patent Drafting and Intellectual Property Protection",
      descriptionAr: "دورة مكثفة للباحثين والمبتكرين حول الخطوات القانونية لتسجيل براءات الاختراع.",
      descriptionEn: "An intensive course for researchers on the legal steps for patent registration.",
      date: "2026-08-05T09:00:00Z",
      locationAr: "جمهورية مصر العربية",
      locationEn: "Egypt",
    },
  ],
  releases: [
    {
      id: 6,
      titleAr: "التقرير السنوي لواقع البحث العلمي والابتكار في العالم العربي 2025",
      titleEn: "Annual Report on Scientific Research and Innovation in the Arab World 2025",
      descriptionAr: "دراسة إحصائية شاملة تستعرض مؤشرات التطور وأعداد براءات الاختراع المسجلة.",
      descriptionEn: "A comprehensive statistical study of development indicators and registered patents.",
      type: "PDF",
    },
    {
      id: 7,
      titleAr: "دليل المصنعين للوصول إلى مراكز التميز والذكاء الاصطناعي",
      titleEn: "Manufacturers Guide to Centers of Excellence and AI",
      descriptionAr: "خطوات مبسطة لكيفية طرح المشكلات التقنية والوصول إلى الحلول البحثية المناسبة.",
      descriptionEn: "Simplified steps for submitting technical challenges and accessing research solutions.",
      type: "PDF",
    },
  ],
  competitions: [
    {
      id: 8,
      titleAr: "جائزة أفضل ابتكار صناعي مستدام لعام 2026",
      titleEn: "Best Sustainable Industrial Innovation Award 2026",
      descriptionAr: "مسابقة مفتوحة للباحثين العرب لتقديم حلول مبتكرة في ترشيد استهلاك الطاقة بالمصانع.",
      descriptionEn: "An open competition for Arab researchers presenting innovative factory energy solutions.",
      locationAr: "دولة الإمارات العربية المتحدة",
      locationEn: "United Arab Emirates",
    },
    {
      id: 9,
      titleAr: "هاكاثون الذكاء الاصطناعي لحلول خطوط الإنتاج المعقدة",
      titleEn: "AI Hackathon for Complex Production Line Solutions",
      descriptionAr: "تحدٍ تقني لفرق المطورين لابتكار خوارزميات الصيانة التنبؤية للآلات.",
      descriptionEn: "A technical challenge to create predictive maintenance algorithms for machinery.",
      locationAr: "المملكة المغربية",
      locationEn: "Morocco",
    },
  ],
  stories: [
    {
      id: 10,
      titleAr: "د. أحمد السعيد — مركز أبحاث وتطوير المياه",
      titleEn: "Dr. Ahmed Al-Saeed — Water R&D Center",
      descriptionAr: "نجح فريقنا في تحويل براءة اختراع لتنقية المياه العادمة إلى نظام تشغيلي تبنته ثلاثة مصانع كبرى.",
      descriptionEn: "Our team converted a wastewater purification patent into an operational system adopted by three factories.",
    },
    {
      id: 11,
      titleAr: "المهندس خالد منصور — الشركة العربية للصناعات المتقدمة",
      titleEn: "Eng. Khaled Mansour — Arab Advanced Industries Co.",
      descriptionAr: "طرحنا مشكلة الهدر الحراري وتلقينا أربعة حلول بحثية من جامعات مختلفة، ثم نفذنا أفضلها بنجاح.",
      descriptionEn: "We submitted a thermal waste challenge, received four university solutions and deployed the best one.",
    },
  ],
};

const MediaCenterSection = () => {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const locale = isRtl ? "ar-MA" : i18n.language === "fr" ? "fr-FR" : "en-US";
  const [searchParams] = useSearchParams();
  const requestedCategory = searchParams.get("category");
  const requestedItemId = searchParams.get("item") || "";
  const initialTab = tabs.some((tab) => tab.id === requestedCategory) ? requestedCategory : "news";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [newsTypeFilter, setNewsTypeFilter] = useState("all");
  const [selectedMediaItem, setSelectedMediaItem] = useState(null);
  const mediaDialogRef = useRef(null);
  const pendingFocusRef = useRef(null);
  const handledFocusRef = useRef("");
  const resultsRef = useRef(null);
  const pageSize = activeTab === "releases" ? 9 : ["news", "events", "competitions"].includes(activeTab) ? 6 : 2;
  const currentTab = tabs.find((tab) => tab.id === activeTab);
  const CurrentIcon = currentTab.icon;

  useEffect(() => {
    if (!selectedMediaItem) return;
    const dialog = mediaDialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedMediaItem]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiAdmin.get("/media-items", { params: { category: activeTab } })
      .then(async ({ data }) => {
        const remainingPages = await Promise.all(
          Array.from({ length: Math.max(0, Number(data.last_page || 1) - 1) }, (_, index) =>
            apiAdmin.get("/media-items", { params: { category: activeTab, page: index + 2 } })
          )
        );
        if (!mounted) return;
        const allItems = [...(data.data ?? []), ...remainingPages.flatMap((response) => response.data.data ?? [])];
        setItems(allItems.map((item) => ({
          ...item,
          titleAr: item.title_ar,
          titleEn: item.title_en,
          descriptionAr: item.description_ar,
          descriptionEn: item.description_en,
          date: item.event_date,
          locationAr: item.location_ar,
          locationEn: item.location_en,
          organizationAr: item.organization_ar,
          organizationEn: item.organization_en,
          newsType: item.news_type || "organization",
          releaseType: item.release_type || "organization",
          image: item.image_url,
          pdf: item.pdf_url,
          pdfThumbnail: item.image_url || item.pdf_thumbnail_url,
        })));
      })
      .catch(() => { if (mounted) setItems([]); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [activeTab]);

  useEffect(() => { setPage(1); }, [activeTab, newsTypeFilter]);

  const displayedItems = activeTab === "news" && newsTypeFilter !== "all"
    ? items.filter((item) => item.newsType === newsTypeFilter)
    : items;
  const totalPages = Math.max(1, Math.ceil(displayedItems.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = displayedItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const changePage = (nextPage) => {
    setPage(Math.max(1, Math.min(nextPage, totalPages)));
    resultsRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };

  useEffect(() => {
    if (tabs.some((tab) => tab.id === requestedCategory)) {
      setActiveTab(requestedCategory);
    }
  }, [requestedCategory]);

  useEffect(() => {
    if (loading || !requestedItemId) return;
    const focusRequest = `${activeTab}-${requestedItemId}`;
    if (handledFocusRef.current === focusRequest) return;

    const itemIndex = displayedItems.findIndex((item) => String(item.id) === requestedItemId);
    if (itemIndex < 0) return;

    handledFocusRef.current = focusRequest;
    pendingFocusRef.current = requestedItemId;
    setPage(Math.floor(itemIndex / pageSize) + 1);
  }, [activeTab, items, loading, newsTypeFilter, requestedItemId, pageSize]);

  useEffect(() => {
    if (!pendingFocusRef.current || loading) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(`media-item-${pendingFocusRef.current}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      pendingFocusRef.current = null;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [loading, page, paginatedItems]);

  const focusClass = (item) => (
    String(item.id) === requestedItemId ? "ring-4 ring-[#00C9F2]/20 !border-[#00C9F2]" : ""
  );

  const getTitle = (item) => isRtl ? item.titleAr : item.titleEn;
  const getDescription = (item) => isRtl ? item.descriptionAr : item.descriptionEn;
  const getLocation = (item) => isRtl ? item.locationAr : item.locationEn;
  const getOrganization = (item) => isRtl ? item.organizationAr : (item.organizationEn || item.organizationAr);
  const formatDate = (date) => new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-[#F2FCFF]">
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#00313D] to-slate-950 pb-32 pt-20 text-white sm:pb-40 sm:pt-24">
        {mediaBackgrounds[activeTab] ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img key={activeTab} src={mediaBackgrounds[activeTab]} alt="" className="h-full w-full object-cover object-center" />
            <div className="absolute inset-0 bg-black/65" />
          </div>
        ) : (
          <>
        <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#2AD5F5]/20 blur-[100px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#2AD5F5]/15 blur-[110px]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-[80px] border-white/[0.015]" />
          </>
        )}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2AD5F5]/70 to-transparent" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto max-w-7xl px-6 text-center"
        >
          <h1 className="mx-auto max-w-4xl text-5xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {t("menu.media_center")}
          </h1>
          <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-[#63E1FA]/30 bg-[#00C9F2]/10 px-5 py-2.5 text-lg font-bold text-[#A1EDFF] backdrop-blur-sm">
            <CurrentIcon aria-hidden="true" size={23} strokeWidth={1.7} />
            <span>{t(currentTab?.labelKey || "menu.media_center")}</span>
          </div>
          <p className="hero-description mx-auto mt-6 max-w-3xl text-center text-lg leading-9 text-[#ECFCFF]/70">
            {t(`media_page.section_descriptions.${activeTab}`)}
          </p>
        </motion.div>
      </section>

      <main className="relative mx-auto -mt-20 max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <nav className="grid gap-2 rounded-[1.75rem] border border-slate-200 bg-white/95 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.14)] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-5">
          {tabs.map(({ id, labelKey, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-center gap-2.5 rounded-2xl px-4 py-3.5 text-sm font-black transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#00C9F2] to-[#00C9F2] text-white shadow-md shadow-[#00C9F2]/20"
                    : "text-slate-500 hover:bg-[#ECFCFF] hover:text-[#006176]"
                }`}
              >
                <Icon size={17} />
                {t(labelKey)}
              </button>
            );
          })}
        </nav>

        <div className="mb-9 mt-14 flex items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#00C9F2] text-white shadow-lg shadow-[#00C9F2]/20">
            <CurrentIcon size={21} />
          </span>
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#00C9F2]">{t("media_page.browse")}</span>
            <h2 className="mt-1 text-3xl font-black text-slate-950">{t(currentTab.labelKey)}</h2>
          </div>
        </div>

        {activeTab === "news" && !loading && (
          <div className="mb-8 flex flex-wrap gap-3">
            {[
              { value: "all", ar: "كل الأخبار", en: "All news" },
              { value: "organization", ar: "أخبار المنظمة", en: "Organization news" },
              { value: "related", ar: "أخبار ذات علاقة", en: "Related news" },
            ].map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setNewsTypeFilter(type.value)}
                className={`rounded-full border px-5 py-2.5 text-sm font-black transition-colors ${newsTypeFilter === type.value ? "border-[#00C9F2] bg-[#00C9F2] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-[#63E1FA] hover:text-[#007A94]"}`}
              >
                {t(`media_page.${type.value === "all" ? "all_news" : type.value + "_news"}`, { defaultValue: isRtl ? type.ar : type.en })}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.section
            ref={resultsRef}
            className="scroll-mt-32"
            key={activeTab}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            {loading && <div className="flex min-h-64 items-center justify-center text-[#007A94]"><Loader2 size={32} className="animate-spin" /></div>}
            {!loading && items.length === 0 && <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-14 text-center text-slate-500">{t("interface.no_published_content_in_this_section", { defaultValue: isRtl ? "لا يوجد محتوى منشور في هذا القسم." : "No published content in this section." })}</div>}
            {!loading && items.length > 0 && displayedItems.length === 0 && activeTab === "news" && <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white p-14 text-center text-slate-500">{t("interface.no_published_news_of_this_type", { defaultValue: isRtl ? "لا توجد أخبار منشورة من هذا النوع." : "No published news of this type." })}</div>}
            {!loading && displayedItems.length > 0 && activeTab === "news" && (
              <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                {paginatedItems.map((item) => (
                  <article id={`media-item-${item.id}`} key={item.id} className={`group relative flex h-full min-w-0 scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_15px_45px_rgba(15,23,42,0.06)] transition-all duration-500 hover:-translate-y-1 hover:border-[#63E1FA] hover:shadow-[0_24px_55px_rgba(0,201,242,0.13)] ${focusClass(item)}`}>
                    <button
                      type="button"
                      onClick={() => setSelectedMediaItem({ ...item, category: "news" })}
                      aria-haspopup="dialog"
                      aria-label={getTitle(item)}
                      className="absolute inset-0 z-10 rounded-[1.75rem] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00C9F2]"
                    />
                    <div className="relative h-72 shrink-0 overflow-hidden bg-slate-200">
                      <img src={item.image} alt={getTitle(item)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
                        {(getLocation(item) || item.locationAr || item.locationEn) && <LocationLabel item={item} location={getLocation(item) || item.locationAr || item.locationEn} className="rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[#007A94] shadow-sm backdrop-blur-sm" />}
                        <span className="ms-auto rounded-full border border-white/20 bg-slate-950/65 px-3 py-1.5 text-xs font-black text-white backdrop-blur-sm">{item.newsType === "related" ? (t("interface.related_news", { defaultValue: isRtl ? "أخبار ذات علاقة" : "Related news" })) : (t("interface.organization_news", { defaultValue: isRtl ? "أخبار المنظمة" : "Organization news" }))}</span>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                        <span className="flex items-center gap-2 text-xs font-bold text-[#007A94]">
                          <CalendarDays size={14} />
                          {item.date && formatDate(item.date)}
                        </span>
                        <h3 className="mb-3 mt-3 line-clamp-3 text-justify text-base font-black leading-7 text-slate-900">{getTitle(item)}</h3>
                      <p className="line-clamp-2 min-h-14 text-sm leading-7 text-slate-500">{getDescription(item)}</p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-black uppercase tracking-[0.13em] text-[#007A94]">
                        {t("media_page.read_more")}
                        <ArrowLeft size={14} className={isRtl ? "" : "rotate-180"} />
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && items.length > 0 && activeTab === "events" && (
              <div className="grid gap-6 lg:grid-cols-2">
                {paginatedItems.map((item) => {
                  const date = new Date(item.date);
                  return (
                    <article id={`media-item-${item.id}`} key={item.id} className={`group flex scroll-mt-28 flex-col overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#63E1FA] hover:shadow-[0_20px_50px_rgba(0,201,242,0.1)] sm:flex-row ${focusClass(item)}`}>
                      <div className="flex min-w-[150px] flex-col items-center justify-center bg-gradient-to-br from-[#007A94] to-[#00C9F2] p-7 text-white">
                        <strong className="text-5xl font-black">{date.getDate()}</strong>
                        <span className="mt-1 text-xs font-black uppercase tracking-[0.16em]">{new Intl.DateTimeFormat(locale, { month: "long" }).format(date)}</span>
                        <span className="mt-1 text-sm text-white/70">{date.getFullYear()}</span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col p-7">
                        <LocationLabel item={item} location={getLocation(item)} />
                        <h3 className="mt-4 text-2xl font-black leading-9 text-slate-900">{getTitle(item)}</h3>
                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">{getDescription(item)}</p>
                        <button type="button" onClick={() => setSelectedMediaItem(item)} aria-haspopup="dialog" className="mt-auto inline-flex items-center gap-2 self-start pt-5 text-sm font-bold text-[#007A94] hover:text-[#006176]">
                          {t("media_page.read_more")}
                          <ArrowLeft size={15} className={isRtl ? "" : "rotate-180"} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {!loading && items.length > 0 && activeTab === "releases" && (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {paginatedItems.map((item) => (
                  <article id={`media-item-${item.id}`} key={item.id} className={`group relative flex scroll-mt-28 flex-col overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.07)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#63E1FA] hover:shadow-[0_30px_70px_rgba(0,201,242,0.14)] ${focusClass(item)}`}>
                    <div className="relative flex w-full shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-[#00313D] to-[#006176] px-4 py-3">
                      <div className="pointer-events-none absolute -left-14 -top-16 h-48 w-48 rounded-full border-[32px] border-white/[0.035]" />
                      <div className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-[#2AD5F5]/10 blur-2xl" />
                      <div className="pointer-events-none absolute inset-0 opacity-[0.035] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:28px_28px]" />
                      <div className="relative">
                        <PdfCover3D url={item.releaseType === "other" ? (/^https?:\/\//i.test(item.external_url || "") ? item.external_url : null) : item.pdf} thumbnailUrl={item.pdfThumbnail} title={getTitle(item)} />
                        <span className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-[#A1EDFF] backdrop-blur-md">
                          <FileText size={11} />
                          {item.releaseType === "other" ? (isRtl ? "موقع" : "Website") : "PDF"}
                        </span>
                      </div>
                    </div>

                    <div className="relative flex flex-1 flex-col p-5">
                      {(getLocation(item) || item.locationAr || item.locationEn) && (
                        <LocationLabel item={item} location={getLocation(item) || item.locationAr || item.locationEn} className="w-fit rounded-full bg-[#ECFCFF] px-3 py-1.5 text-[#007A94]" />
                      )}
                      {item.date && <span className="text-xs font-bold text-slate-400">{formatDate(item.date)}</span>}

                      <h3 title={getTitle(item)} className="mb-0 mt-3 line-clamp-2 min-h-14 text-lg font-black leading-7 text-slate-950 transition-colors group-hover:text-[#006176]">{getTitle(item)}</h3>
                      <p className="mt-2 line-clamp-3 text-justify text-sm leading-7 text-slate-500">{getDescription(item)}</p>
                      <button type="button" onClick={() => setSelectedMediaItem({ ...item, category: "releases" })} aria-haspopup="dialog" className="mb-3 mt-2 inline-flex items-center gap-2 self-start text-sm font-bold text-[#007A94] hover:text-[#006176]">
                        {t("media_page.read_more")}
                        <ArrowLeft size={15} className={isRtl ? "" : "rotate-180"} />
                      </button>

                      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                        {item.releaseType === "other" && /^https?:\/\//i.test(item.external_url || "") && (
                          <a href={item.external_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#007A94] px-4 py-2.5 text-xs font-black text-white hover:bg-[#006176]">
                            {isRtl ? "زيارة الموقع" : locale.startsWith("fr") ? "Visiter le lien" : "Visit link"}
                            <ExternalLink size={16} />
                          </a>
                        )}
                        {item.releaseType !== "other" && (item.pdf ? (
                          <a href={item.pdf} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-black text-white shadow-lg transition-all hover:bg-[#00C9F2] hover:shadow-[#00C9F2]/20">
                            <BookOpen size={16} />
                            {t("interface.download_publication", { defaultValue: isRtl ? "تحميل الإصدار" : locale.startsWith("fr") ? "Télécharger la publication" : "Download publication" })}
                            <ArrowLeft size={14} className={isRtl ? "" : "rotate-180"} />
                          </a>
                        ) : (
                          <span className="text-xs font-bold text-slate-400">{t("interface.file_unavailable", { defaultValue: isRtl ? "الملف غير متوفر" : "File unavailable" })}</span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && items.length > 0 && activeTab === "competitions" && (
              <div className="grid gap-4 xl:grid-cols-2">
                {paginatedItems.map((item) => (
                  <article id={`media-item-${item.id}`} key={item.id} className={`group relative flex scroll-mt-28 flex-col overflow-hidden rounded-[1.25rem] border border-[#D0F6FF] bg-white shadow-sm sm:flex-row ${focusClass(item)}`}>
                    <div className="relative flex shrink-0 items-center justify-center overflow-hidden bg-[#007A94] p-4 sm:w-[28%]">
                      <div className="pointer-events-none absolute -end-16 -top-20 h-56 w-56 rounded-full border border-white/10" />
                      <div className="pointer-events-none absolute -bottom-32 -start-24 h-80 w-80 rounded-full border-[30px] border-white/[0.04]" />
                      <span className="absolute end-2 top-2 grid h-6 w-6 place-items-center rounded-full border border-amber-300/25 text-amber-300/60"><Trophy size={12} /></span>
                      <div className="relative grid h-36 w-full max-w-36 place-items-center overflow-hidden rounded-xl bg-white p-3">
                        {item.image ? (
                          <img src={item.image} alt="" className="h-full max-h-32 w-full object-contain transition-transform duration-500 group-hover:scale-105" />
                        ) : (
                          <Trophy size={48} strokeWidth={1.5} className="text-[#007A94]" />
                        )}
                      </div>
                    </div>

                    <div className="relative flex min-w-0 flex-1 flex-col p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#c9b66d]/30 bg-[#d8cc95]/15 px-2 py-1 text-[10px] font-black text-[#007A94]">
                          <Trophy size={14} className="text-[#bca44d]" />
                          {t("submenu.media_center.competitions_prizes")}
                        </span>
                        {getLocation(item) && <LocationLabel item={item} location={getLocation(item)} />}
                      </div>

                      <h3 title={getTitle(item)} className="mt-3 line-clamp-2 text-lg font-black leading-7 text-[#004C5D]">{getTitle(item)}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{getDescription(item)}</p>
                      {(getOrganization(item) || item.date) && (
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          {getOrganization(item) && <span className="inline-flex items-center gap-2"><Building2 size={14} />{getOrganization(item)}</span>}
                          {item.date && <span className="inline-flex items-center gap-2"><CalendarDays size={14} />{formatDate(item.date)}</span>}
                        </div>
                      )}
                      <div className="mt-auto pt-3">
                        <button type="button" onClick={() => setSelectedMediaItem({ ...item, category: "competitions" })} aria-haspopup="dialog" className="inline-flex items-center gap-2 rounded-xl bg-[#007A94] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#006176] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007A94]">
                          {isRtl ? "اكتشف المسابقة أو الجائزة" : locale.startsWith("fr") ? "Découvrir le concours ou le prix" : "Explore the competition or award"}
                          <ExternalLink size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && items.length > 0 && activeTab === "stories" && (
              <div className="grid gap-6 lg:grid-cols-2">
                {paginatedItems.map((item) => (
                  <article id={`media-item-${item.id}`} key={item.id} className={`relative scroll-mt-28 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#006176] to-[#007A94] p-8 text-white shadow-[0_24px_60px_rgba(0,201,242,0.16)] sm:p-10 ${focusClass(item)}`}>
                    <Quote size={48} className="text-white/15" />
                    <blockquote className="mt-6 text-xl font-semibold leading-10 text-[#ECFCFF]/90">“{getDescription(item)}”</blockquote>
                    <div className="mt-8 border-t border-white/15 pt-6 text-sm font-black text-white">{getTitle(item)}</div>
                  </article>
                ))}
              </div>
            )}
          </motion.section>
        </AnimatePresence>
        {!loading && displayedItems.length > pageSize && (
          <Pagination page={currentPage} totalPages={totalPages} onPageChange={changePage} className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" />
        )}
      </main>
      {selectedMediaItem && (
        <dialog
          ref={mediaDialogRef}
          aria-labelledby="media-details-title"
          onCancel={() => setSelectedMediaItem(null)}
          onClose={() => setSelectedMediaItem(null)}
          onClick={(event) => { if (event.target === event.currentTarget) setSelectedMediaItem(null); }}
          dir={isRtl ? "rtl" : "ltr"}
          className="m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-3xl border border-[#D0F6FF] bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm"
        >
          <div className="flex items-start justify-between gap-5 border-b border-slate-100 p-6">
            <h2 id="media-details-title" className="text-xl font-black leading-8">{getTitle(selectedMediaItem)}</h2>
            <button type="button" onClick={() => setSelectedMediaItem(null)} aria-label={t("interface.close", { defaultValue: isRtl ? "إغلاق" : "Close" })} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"><X size={20} /></button>
          </div>
          <div className="space-y-6 p-6">
            {selectedMediaItem.image && <img src={selectedMediaItem.image} alt="" className="max-h-72 w-full rounded-2xl object-cover" />}
            {selectedMediaItem.date && <div className="flex items-center gap-2 text-sm font-bold text-[#007A94]"><CalendarDays size={17} />{formatDate(selectedMediaItem.date)}</div>}
            {getLocation(selectedMediaItem) && <LocationLabel item={selectedMediaItem} location={getLocation(selectedMediaItem)} />}
            {selectedMediaItem.category === "releases" && selectedMediaItem.releaseType !== "other" && selectedMediaItem.pdf && <a href={selectedMediaItem.pdf} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl bg-[#007A94] px-5 py-3 text-sm font-bold text-white">{isRtl ? "تحميل" : "Download"}</a>}
            <p className="whitespace-pre-line break-words text-sm leading-8 text-slate-600">{getDescription(selectedMediaItem)}</p>
            {(selectedMediaItem.category !== "releases" || selectedMediaItem.releaseType === "other") && /^https?:\/\//i.test(selectedMediaItem.external_url || "") && (
              <a href={selectedMediaItem.external_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#007A94] px-5 py-3 text-sm font-bold text-white hover:bg-[#006176]">
                {selectedMediaItem.category === "releases" ? (isRtl ? "زيارة الموقع" : locale.startsWith("fr") ? "Visiter le lien" : "Visit link") : selectedMediaItem.category === "competitions" ? (isRtl ? "رابط الجائزة أو المسابقة" : locale.startsWith("fr") ? "Lien du prix ou du concours" : "Award or competition link") : selectedMediaItem.category === "news" ? t("media_page.read_more") : t("media_page.event_link", { defaultValue: isRtl ? "رابط الفعالية" : "Visit event website" })}<ExternalLink size={16} />
              </a>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
};

export default MediaCenterSection;
