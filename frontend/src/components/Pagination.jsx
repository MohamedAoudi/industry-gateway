import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getVisiblePages } from "./paginationPages";

const Pagination = ({ page, totalPages, onPageChange, className = "", disabled = false, showBoundaryButtons = false }) => {
  const { i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const isFrench = i18n.language.startsWith("fr");
  const firstLabel = isRtl ? "الأولى" : isFrench ? "Première" : "First";
  const lastLabel = isRtl ? "الأخيرة" : isFrench ? "Dernière" : "Last";
  const boundaryClass = "inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-600 transition hover:border-[#63E1FA] hover:text-[#007A94] disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:px-3 sm:text-sm";

  if (totalPages <= 1) return null;

  const goTo = (nextPage) => {
    const safePage = Math.min(Math.max(nextPage, 1), totalPages);
    if (!disabled && safePage !== page) onPageChange(safePage);
  };

  return (
    <nav dir={isRtl ? "rtl" : "ltr"} aria-label={isRtl ? "التنقل بين الصفحات" : "Pagination"} className={`flex flex-wrap items-center justify-center gap-1 sm:gap-2 ${className}`}>
      {showBoundaryButtons && <button type="button" onClick={() => goTo(1)} disabled={disabled || page <= 1} className={boundaryClass}>
        {isRtl ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}{firstLabel}
      </button>}
      <button type="button" onClick={() => goTo(page - 1)} disabled={disabled || page <= 1} aria-label={isRtl ? "الصفحة السابقة" : "Previous page"} className="grid h-9 w-9 shrink-0 sm:h-10 sm:w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#63E1FA] hover:text-[#007A94] disabled:cursor-not-allowed disabled:opacity-40">
        {isRtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
      {getVisiblePages(page, totalPages).map((pageNumber) => typeof pageNumber === "string" ? (
        <span key={pageNumber} aria-hidden="true" className="grid h-9 w-5 place-items-center text-slate-400 sm:h-10">…</span>
      ) : (
        <button key={pageNumber} type="button" disabled={disabled} onClick={() => goTo(pageNumber)} aria-current={pageNumber === page ? "page" : undefined} className={`h-9 min-w-8 rounded-xl px-2 text-xs font-black transition disabled:opacity-40 sm:h-10 sm:min-w-10 sm:px-3 sm:text-sm ${pageNumber === page ? "bg-[#00C9F2] text-white shadow-md shadow-[#00C9F2]/20" : "border border-slate-200 bg-white text-slate-600 hover:border-[#63E1FA] hover:text-[#007A94]"}`}>
          {pageNumber}
        </button>
      ))}
      <button type="button" onClick={() => goTo(page + 1)} disabled={disabled || page >= totalPages} aria-label={isRtl ? "الصفحة التالية" : "Next page"} className="grid h-9 w-9 shrink-0 sm:h-10 sm:w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-[#63E1FA] hover:text-[#007A94] disabled:cursor-not-allowed disabled:opacity-40">
        {isRtl ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
      </button>
      {showBoundaryButtons && <button type="button" onClick={() => goTo(totalPages)} disabled={disabled || page >= totalPages} className={boundaryClass}>
        {lastLabel}{isRtl ? <ChevronsLeft size={17} /> : <ChevronsRight size={17} />}
      </button>}
    </nav>
  );
};

export default Pagination;
