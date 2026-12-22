

import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { 
  ChevronDown, Search, Home, Menu as MenuIcon, X, 
  Zap, Database, LogOut, User, Layers, Info, Handshake, Library,
  Presentation, Megaphone, Microscope,
  GraduationCap, FlaskConical, Workflow, FileBadge, UsersRound, HandCoins, Factory,
  Newspaper, Mail, CircleHelp, LayoutDashboard, MessagesSquare
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useSearchPopup } from "./SearchPopup";
import { communityCopy } from "../../data/adminCommunityCopy";

import aidsmoLogo from '../assets/images/logos/aidsmo_logo.png';
import { getPortalLogo, getPortalLogoAlt } from '../assets/portalLogo';

const activeMenuStyle = "!bg-[#ECFCFF] !text-[#007A94] ring-1 ring-[#A1EDFF] [&_span]:!text-[#007A94]";

const HeaderLink = ({ to, className = "", children, ...props }) => {
  const { pathname, search } = useLocation();
  const [targetPath, targetSearch = ""] = to.split("?");
  const category = new URLSearchParams(targetSearch).get("category");
  const isActive = pathname.toLowerCase() === targetPath.toLowerCase()
    && (!category || new URLSearchParams(search).get("category") === category);
  return <Link {...props} to={to} aria-current={isActive ? "page" : undefined} className={`${className || "block rounded-xl"} ${isActive ? activeMenuStyle : ""}`}>{children}</Link>;
};

const SubLinkCard = ({ label, href, icon: Icon = Zap }) => {
  const { t } = useTranslation();
  const Wrapper = href ? HeaderLink : "div";

  return (
    <Wrapper
      {...(href ? { to: href } : {})}
      className="group flex items-center gap-3 rounded-xl border border-transparent p-2.5 transition-all duration-200 hover:border-[#D0F6FF] hover:bg-[#ECFCFF]/70"
    >
      <div className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg bg-[#ECFCFF] text-[#00C9F2] group-hover:bg-[#00C9F2] group-hover:text-white transition-colors duration-200">
        <Icon size={14} />
      </div>
      <span className="text-[13px] font-semibold text-slate-600 group-hover:text-[#004C5D] transition-colors leading-tight">
        {t(label)}
      </span>
    </Wrapper>
  );
};

const portalServices = [
  { icon: Handshake, to: '/linkingresearcherscompanies', title: 'Connecting researchers, industry, support and funding' },
  { icon: Library, to: '/researchDatabase', title: 'Industry, research and innovation stakeholders database' },
  { icon: UsersRound, to: '/linkingresearchersindustrial', title: 'Cooperation, partnership and integration' },
  { icon: Presentation, to: '/researchDatabase?category=programs-initiatives-strategies', title: 'Joint programs and initiatives' },
  { icon: Zap, to: '/centersExcellenceAI', title: 'Digital transformation, innovation and technological development' },
  { icon: Microscope, to: '/researchDatabase', title: 'Scientific research outputs relevant to industry' },
];

const PortalServiceLinks = ({ onNavigate }) => {
  const { t } = useTranslation();
  return portalServices.map((service, index) => (
    <HeaderLink key={service.to + index} to={service.to} onClick={onNavigate}>
      <SubLinkCard icon={service.icon} label={t(`services_section.items.${index}.title`, { defaultValue: service.title })} />
    </HeaderLink>
  ));
};

const MegaMenu = ({ label, icon: Icon, children, width = "w-[550px]" }) => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isActive = label === "database"
    ? ["/researchdatabase", "/countrydatabase"].includes(pathname.toLowerCase())
    : portalServices.some(({ to }) => to.split("?")[0].toLowerCase() === pathname.toLowerCase() && !pathname.toLowerCase().includes("researchdatabase"));
  return (
    <div className="relative group">
      <button className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-1.5 py-2.5 text-[13px] font-bold text-slate-700 transition-all duration-200 hover:bg-[#ECFCFF] hover:text-[#007A94] ${isActive ? activeMenuStyle : ""}`}>
        {Icon && (
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#ECFCFF] text-[#00C9F2] ring-1 ring-[#D0F6FF] transition-colors group-hover:bg-[#00C9F2] group-hover:text-white">
            <Icon size={14} />
          </span>
        )}
        <span>{t(`menu.${label}`)}</span>
        <ChevronDown size={12} className="text-slate-400 group-hover:rotate-180 group-hover:text-[#00C9F2] transition-all duration-300" />
      </button>
      <div className={`absolute top-full ltr:left-0 rtl:right-0 ${width} opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-3 group-hover:translate-y-0 transition-all duration-300 z-50 pt-3`}>
        <div className="relative grid grid-cols-2 gap-1.5 overflow-hidden rounded-[1.5rem] border border-white bg-white/95 p-4 shadow-[0_24px_65px_rgba(15,23,42,0.18)] backdrop-blur-2xl">
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#2AD5F5] to-transparent" />
          {children}
        </div>
      </div>
    </div>
  );
};

const NavDropdownNews = ({ label, children }) => {
  const { t } = useTranslation();
  return (
    <div className="relative group">
      <button className="flex items-center gap-1.5 px-3 py-2 text-[14px] font-semibold text-slate-700 hover:text-[#00C9F2] transition-all duration-200">
        <span>{t(`menu.${label}`)}</span>
        <ChevronDown size={11} className="opacity-40 group-hover:rotate-180 transition-transform duration-300" />
      </button>
      <div className="absolute top-full ltr:left-0 rtl:right-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-2 group-hover:translate-y-0 transition-all duration-300 z-50">
        <div className="w-[220px] bg-white rounded-2xl p-2 shadow-xl border border-slate-100 flex flex-col gap-0.5">
          {children}
        </div>
      </div>
    </div>
  );
};

const MenuItem = ({ label }) => {
  const { t } = useTranslation();
  return (
    <div className="group flex items-center w-full p-2.5 rounded-xl hover:bg-slate-50 transition-all duration-200">
      <span className="text-[13px] font-medium text-slate-600 group-hover:text-slate-900 transition-colors leading-tight">
        {t(label)}
      </span>
    </div>
  );
};

const UserHeader = () => {
  const { t, i18n } = useTranslation();
  const { openSearch } = useSearchPopup();
  const { pathname } = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const showHeaderSearch = pathname !== "/" || isScrolled;
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userData, setUserData] = useState({ prenom: "", nom: "" });
  const [userRole, setUserRole] = useState("");

  useEffect(() => {
    const checkAuth = () => {
      const role = localStorage.getItem('role');
      const prenom = localStorage.getItem('prenomUtilisateur');
      const nom = localStorage.getItem('nomUtilisateur');
      setIsLoggedIn(!!localStorage.getItem('auth_token') && !!role);
      setUserRole(role || "");
      setUserData({ prenom: prenom || "", nom: nom || "" });
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => { window.removeEventListener("scroll", handleScroll); window.removeEventListener('storage', checkAuth); };
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setUserRole("");
    window.location.href = '/login'; 
  };

  const switchLang = (lng) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
  };

  const handleOpenSearch = () => {
    setIsMobileMenuOpen(false);
    openSearch();
  };

  return (
    <header className={`fixed top-0 z-50 flex w-full flex-col items-center transition-[padding,transform] duration-300 motion-reduce:transition-none ${isScrolled ? "translate-y-3 px-3 sm:px-6 lg:px-10" : "translate-y-0 px-0"}`}>
      
      {/* 1. TOP HEADER */}
      <div className={`flex w-full items-center justify-between border-b border-white/60 bg-white/90 px-4 backdrop-blur-2xl transition-all duration-300 motion-reduce:transition-none min-[1700px]:hidden ${isScrolled ? "h-16 rounded-2xl shadow-md" : "h-20 rounded-none shadow-[0_1px_0_rgba(15,23,42,0.04)]"}`}>
        <div className="flex-shrink-0">
          <img src={getPortalLogo(i18n.language)} alt={getPortalLogoAlt(i18n.language)} className={`w-auto max-w-[min(32vw,18rem)] object-contain transition-all duration-300 motion-reduce:transition-none ${isScrolled ? "h-12" : "h-16"}`} />
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden">
            <input 
              type="text" 
              placeholder={t('search')} 
              className="bg-transparent border-none text-[13px] outline-none w-64 focus:w-72 transition-all duration-300 px-1 text-slate-700 placeholder:text-slate-400" 
            />
            <Search size={15} className="text-slate-400 transition-colors group-focus-within:text-[#00C9F2]" />
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="flex rounded-xl border border-slate-200/60 bg-slate-100/80 p-1">
            {['ar', 'en', 'fr'].map(lng => (
              <button 
                key={lng} 
                onClick={() => switchLang(lng)} 
                className={`px-3 py-1 text-[12px] font-bold rounded-lg transition-all duration-200 ${
                  i18n.language === lng ? "bg-white text-[#00C9F2] shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {lng.toUpperCase()}
              </button>
            ))}
          </div>
          <img src={aidsmoLogo} alt="Logo Right" className={`hidden w-auto object-contain transition-all duration-300 motion-reduce:transition-none sm:block ${isScrolled ? "h-10" : "h-14"}`} />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
            aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMobileMenuOpen}
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white transition-colors hover:bg-[#007A94] min-[1700px]:hidden"
          >
            {isMobileMenuOpen ? <X size={19} /> : <MenuIcon size={19} />}
          </button>
        </div>
      </div>

      {/* 2. MAIN HEADER */}
      <div className="hidden w-full transition-all duration-300 min-[1700px]:flex">
        <nav className={`site-menu relative flex w-full items-center justify-between gap-3 overflow-visible border-b bg-white px-5 transition-all duration-300 motion-reduce:transition-none ${
          isScrolled 
          ? "h-16 rounded-2xl border-slate-200 py-1 shadow-[0_10px_30px_rgba(15,23,42,0.1)]"
          : "h-20 rounded-none border-slate-100 py-2 shadow-[0_8px_24px_rgba(15,23,42,0.07)]"
        }`}>
          <div className="flex shrink-0 items-center">
            <img src={getPortalLogo(i18n.language)} alt={getPortalLogoAlt(i18n.language)} className={`w-auto object-contain transition-all duration-300 motion-reduce:transition-none ${isScrolled ? "h-12" : "h-16"}`} />
          </div>
          
          <div className="flex min-w-0 flex-1 items-center justify-center gap-1">
            <HeaderLink to="/" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]">
              <Home size={17} />
              <span>{t("menu.home")}</span>
            </HeaderLink>
            
            <HeaderLink to="/about" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]">
              <Info size={15} className="text-[#00C9F2]" />
              {t("menu.about")}
            </HeaderLink>

            <MegaMenu label="services" icon={Layers}>
              <PortalServiceLinks />
            </MegaMenu>

            <MegaMenu label="database" icon={Database}>
              <HeaderLink to="/researchDatabase?category=research-innovation-ai"><SubLinkCard icon={Microscope} label="submenu.database.research_innovation_ai_centers" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=universities"><SubLinkCard icon={GraduationCap} label="submenu.database.universities_academic_scientific_institutions" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=incubators-technology-labs"><SubLinkCard icon={FlaskConical} label="submenu.database.incubators_technology_poles_laboratories" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=programs-initiatives-strategies"><SubLinkCard icon={Workflow} label="submenu.database.programs_initiatives_strategies" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=industrial-property-patents"><SubLinkCard icon={FileBadge} label="submenu.database.industrial_property_patent_offices" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=industrial-institutions"><SubLinkCard icon={Factory} label="submenu.database.industrial_institutions" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=supporting-bodies"><SubLinkCard icon={HandCoins} label="submenu.database.supporting_bodies_scientific_research" /></HeaderLink>
              <HeaderLink to="/researchDatabase?category=experts-specialists"><SubLinkCard icon={UsersRound} label="submenu.database.experts_specialists_database" /></HeaderLink>
            </MegaMenu>

            <HeaderLink to="/mediaCenter" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]">
              <Newspaper size={15} className="text-[#00C9F2]" />
              {t("menu.media_center")}
            </HeaderLink>

            {isLoggedIn && userRole === "superviseur" && <HeaderLink to="/admin-community" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]"><MessagesSquare size={15} className="text-[#00C9F2]" />{communityCopy(i18n.language).nav}</HeaderLink>}
            <HeaderLink to="/faq" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]">
              <CircleHelp size={15} className="text-[#00C9F2]" />
              {t("footer.faq")}
            </HeaderLink>

            <HeaderLink to="/contact" className="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-[13px] font-bold text-slate-700 transition-all hover:bg-[#ECFCFF] hover:text-[#007A94]">
              <Mail size={15} className="text-[#00C9F2]" />
              {t("menu.contact")}
            </HeaderLink>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {showHeaderSearch && <button type="button" onClick={handleOpenSearch} aria-label={t("hero.search_btn")} aria-haspopup="dialog" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#D0F6FF] bg-[#ECFCFF] text-[#00C9F2] transition-colors hover:bg-[#D0F6FF]">
              <Search size={15} />
            </button>}

            <div className="flex shrink-0 rounded-xl border border-slate-200/60 bg-slate-100/80 p-1">
              {['ar', 'en', 'fr'].map(lng => (
                <button
                  key={lng}
                  onClick={() => switchLang(lng)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all duration-200 ${
                    i18n.language === lng ? "bg-white text-[#00C9F2] shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {lng.toUpperCase()}
                </button>
              ))}
            </div>

            <img src={aidsmoLogo} alt="AIDSMO" className={`w-auto shrink-0 object-contain transition-all duration-300 motion-reduce:transition-none ${isScrolled ? "h-10" : "h-14"}`} />

            {/* SÉPARATEUR DE COMPTE */}
            <div className="flex items-center gap-2 border-slate-200 ltr:ml-1 ltr:border-l ltr:pl-3 rtl:mr-1 rtl:border-r rtl:pr-3">
            {isLoggedIn ? (
              <div className="relative group">
                <button className="flex items-center gap-2 rounded-xl border border-[#D0F6FF] bg-[#ECFCFF] p-1 ltr:pr-3 rtl:pl-3 transition-colors duration-200 hover:bg-[#D0F6FF]">
                  <div className="w-7 h-7 rounded-lg bg-[#00C9F2] flex items-center justify-center text-white font-bold text-[11px] shrink-0 shadow-sm">
                    {userData.prenom.charAt(0).toUpperCase()}{userData.nom.charAt(0).toUpperCase()}
                  </div>
                  <p className="hidden max-w-40 truncate text-[12px] font-bold text-[#004C5D] capitalize sm:block" title={userData.prenom}>
                    {userData.prenom}
                  </p>
                  <ChevronDown size={11} className="text-[#007A94]/50 group-hover:rotate-180 transition-transform duration-300" />
                </button>

                {/* MENU USER DROPDOWN */}
                <div className="absolute ltr:right-0 rtl:left-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-2 group-hover:translate-y-0 transition-all duration-200 z-50 p-1.5">
                  <HeaderLink
                    to="/profile"
                    className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-slate-700 rounded-xl hover:bg-[#ECFCFF] hover:text-[#007A94] transition-colors"
                  >
                    <User size={15} />
                    {t("menu.profile") || "Mon Profil"}
                  </HeaderLink>

                  {userRole === "superviseur" && (
                    <HeaderLink
                      to="/admin/dashboard"
                      className="flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-slate-700 rounded-xl hover:bg-[#ECFCFF] hover:text-[#007A94] transition-colors"
                    >
                      <LayoutDashboard size={15} />
                      {t("common.admin_dashboard", { defaultValue: i18n.language === "ar" ? "لوحة الإدارة" : "Admin dashboard" })}
                    </HeaderLink>
                  )}

                  <div className="h-px bg-slate-100 my-1 mx-1.5"></div>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={15} />
                    {t("menu.logout") || "Déconnexion"}
                  </button>
                </div>
              </div>
            ) : (
              <HeaderLink
                to="/login" 
                aria-label={t("menu.login")}
                className="group/login flex h-10 w-10 items-center justify-center gap-0 overflow-hidden rounded-xl bg-gradient-to-l from-[#00C9F2] to-[#00C9F2] px-0 text-[13px] font-bold text-white shadow-[0_8px_20px_rgba(0,201,242,0.25)] transition-all duration-300 hover:w-36 hover:gap-2 hover:px-4 hover:from-[#00C9F2] hover:to-[#2AD5F5] hover:shadow-[0_10px_26px_rgba(0,201,242,0.4)]"
              >
                <User size={15} className="shrink-0" />
                <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover/login:max-w-24 group-hover/login:opacity-100">
                  {t("menu.login")}
                </span>
              </HeaderLink>
            )}
            </div>
          </div>
        </nav>
      </div>

      {/* 3. MENU MOBILE */}
      <div
        className={`site-menu w-[calc(100%-1.5rem)] overflow-hidden rounded-b-[1.5rem] border-x border-b border-white/70 bg-white/95 shadow-[0_22px_55px_rgba(15,23,42,0.2)] backdrop-blur-2xl transition-all duration-300 min-[1700px]:hidden ${
          isMobileMenuOpen ? "max-h-[calc(100vh-5rem)] translate-y-0 opacity-100" : "pointer-events-none max-h-0 -translate-y-3 border-transparent opacity-0"
        }`}
      >
        <div className="max-h-[calc(100vh-6rem)] space-y-1 overflow-y-auto p-3" dir={i18n.language === "ar" ? "rtl" : "ltr"}>
          {showHeaderSearch && <button type="button" onClick={handleOpenSearch} aria-haspopup="dialog" className="mb-3 flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600">
            <Search size={17} className="text-[#00C9F2]" />
            {t("hero.search_btn")}
          </button>}
          <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-[#ECFCFF]">
            <Home size={17} />
            {t("menu.home")}
          </HeaderLink>
          <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/about" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <Info size={17} className="text-[#00C9F2]" />
            {t("menu.about")}
          </HeaderLink>

          <details className="group/mobile rounded-xl open:bg-slate-50">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-700">
              <span className="flex items-center gap-3"><Layers size={17} className="text-[#00C9F2]" />{t("menu.services")}</span>
              <ChevronDown size={15} className="text-slate-400 transition-transform group-open/mobile:rotate-180" />
            </summary>
            <div className="space-y-1 px-2 pb-2">
              <PortalServiceLinks onNavigate={() => setIsMobileMenuOpen(false)} />
            </div>
          </details>

          <details className="group/mobile rounded-xl open:bg-slate-50">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-700">
              <span className="flex items-center gap-3"><Database size={17} className="text-[#00C9F2]" />{t("menu.database")}</span>
              <ChevronDown size={15} className="text-slate-400 transition-transform group-open/mobile:rotate-180" />
            </summary>
            <div className="space-y-1 px-2 pb-2">
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=research-innovation-ai"><SubLinkCard icon={Microscope} label="submenu.database.research_innovation_ai_centers" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=universities"><SubLinkCard icon={GraduationCap} label="submenu.database.universities_academic_scientific_institutions" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=incubators-technology-labs"><SubLinkCard icon={FlaskConical} label="submenu.database.incubators_technology_poles_laboratories" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=programs-initiatives-strategies"><SubLinkCard icon={Workflow} label="submenu.database.programs_initiatives_strategies" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=industrial-property-patents"><SubLinkCard icon={FileBadge} label="submenu.database.industrial_property_patent_offices" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=industrial-institutions"><SubLinkCard icon={Factory} label="submenu.database.industrial_institutions" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=supporting-bodies"><SubLinkCard icon={HandCoins} label="submenu.database.supporting_bodies_scientific_research" /></HeaderLink>
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/researchDatabase?category=experts-specialists"><SubLinkCard icon={UsersRound} label="submenu.database.experts_specialists_database" /></HeaderLink>
            </div>
          </details>

          <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/mediaCenter" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <Newspaper size={17} className="text-[#00C9F2]" />
            {t("menu.media_center")}
          </HeaderLink>
          <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/faq" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <CircleHelp size={17} className="text-[#00C9F2]" />
            {t("footer.faq")}
          </HeaderLink>
          <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/contact" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
            <Mail size={17} className="text-[#00C9F2]" />
            {t("menu.contact")}
          </HeaderLink>
          {isLoggedIn && (
            <>
              {userRole === "superviseur" && <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/admin-community" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-[#007A94] hover:bg-[#ECFCFF]"><MessagesSquare size={17} />{communityCopy(i18n.language).nav}</HeaderLink>}
              <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/profile" className="mt-2 flex items-center gap-3 rounded-xl bg-[#ECFCFF] px-4 py-3 text-sm font-bold text-[#006176]">
                <User size={17} />
                {t("menu.profile")}
              </HeaderLink>
              {userRole === "superviseur" && (
                <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/admin/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 hover:bg-[#ECFCFF] hover:text-[#007A94]">
                  <LayoutDashboard size={17} />
                  {t("common.admin_dashboard", { defaultValue: i18n.language === "ar" ? "لوحة الإدارة" : "Admin dashboard" })}
                </HeaderLink>
              )}
              <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50">
                <LogOut size={17} />
                {t("menu.logout")}
              </button>
            </>
          )}
          {!isLoggedIn && (
            <HeaderLink onClick={() => setIsMobileMenuOpen(false)} to="/login" className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#00C9F2] to-[#00C9F2] px-4 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(0,201,242,0.25)] transition-all hover:from-[#00C9F2] hover:to-[#2AD5F5]">
              <User size={16} />
              {t("menu.login")}
            </HeaderLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default UserHeader;















