import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getVisiblePages } from "./paginationPages";

const Pagination = ({ page, totalPages, onPageChange, className = "", disabled = false }) => {
  const { i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  if (totalPages <= 1) return null;

  const goTo = (nextPage) => {
    const safePage = Math.min(Math.max(nextPage, 1), totalPages);
    if (!disabled && safePage !== page) onPageChange(safePage);
  };

  return (
    <nav dir={isRtl ? "rtl" : "ltr"} aria-label={isRtl ? "التنقل بين الصفحات" : "Pagination"} className={`flex flex-wrap items-center justify-center gap-1 sm:gap-2 ${className}`}>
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
    </nav>
  );
};

export default Pagination;
