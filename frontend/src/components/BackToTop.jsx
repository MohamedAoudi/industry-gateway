import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

const BackToTop = () => {
  const { i18n } = useTranslation();
  const { pathname, search } = useLocation();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const scrollTarget = useRef(null);
  const label = i18n.dir() === 'rtl' ? 'العودة إلى أعلى الصفحة' : i18n.language.startsWith('fr') ? 'Retour en haut' : 'Back to top';

  useEffect(() => {
    const target = document.querySelector('[data-page-scroll]') || window;
    scrollTarget.current = target;
    const update = () => setVisible((target === window ? window.scrollY : target.scrollTop) > 500);
    update();
    target.addEventListener('scroll', update, { passive: true });
    return () => target.removeEventListener('scroll', update);
  }, [pathname, search]);

  return <AnimatePresence>
    {visible && <motion.button
      type="button"
      onClick={() => scrollTarget.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
      initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.85 }}
      whileHover={reduceMotion ? undefined : { y: -4, scale: 1.05 }}
      whileTap={reduceMotion ? undefined : { scale: 0.92 }}
      transition={{ duration: reduceMotion ? 0 : 0.25 }}
      aria-label={label}
      title={label}
      className={`group fixed bottom-6 z-50 flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-[#00C9F2] to-[#007A94] text-white shadow-[0_12px_35px_rgba(0,201,242,0.38)] backdrop-blur-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00C9F2] sm:bottom-8 sm:h-14 sm:w-14 ${pathname.startsWith('/admin/') || i18n.dir() !== 'rtl' ? 'left-5 sm:left-8' : 'right-5 sm:right-8'}`}
    ><span className="absolute inset-0 translate-y-full bg-white/15 transition-transform duration-300 group-hover:translate-y-0" /><ArrowUp size={22} strokeWidth={2.4} className="relative" /></motion.button>}
  </AnimatePresence>;
};

export default BackToTop;
