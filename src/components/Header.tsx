import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { useBlackWeekCatalog } from "@/hooks/useBlackWeekCatalog";
import { PriceComparison } from "@/components/product/PriceComparison";
import { chfShort } from "@/lib/livePrice";
import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CartDrawer } from "@/components/CartDrawer";
import { useLanguage } from "@/contexts/LanguageContext";
import { useQuickBuy } from "@/hooks/useQuickBuy";
import { useBlackWeek } from "@/hooks/useBlackWeek";
import "@/styles/black-week.css";
import "@/styles/site-header.css";
import { PRODUCT_LINKS } from "@/content/site-nav";
import logo from "@/assets/logo-new-400w.webp";

const Header = ({ bottomSlot, topSlot }: { bottomSlot?: React.ReactNode; topSlot?: React.ReactNode } = {}) => {
  const blackWeek = useBlackWeek();
  const { nexus: liveNexus, matrix } = useBlackWeekCatalog();
  const nexusNow = chfShort(liveNexus?.price.amount);
  const matrixNow = chfShort(matrix?.price.amount);
  const { quickBuy } = useQuickBuy();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isMobileSupportOpen, setIsMobileSupportOpen] = useState(false);
  const supportCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const { lang, setLang, t } = useLanguage();
  const isNexusPage = location.pathname.startsWith("/nexus");
  const isDarkPage = location.pathname === "/" || location.pathname.startsWith("/about") || location.pathname.startsWith("/nexus");

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let disposed = false;
    const measure = () => {
      if (disposed) return;
      document.documentElement.style.setProperty("--site-header-h", `${header.getBoundingClientRect().height}px`);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(header);
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    document.fonts?.addEventListener("loadingdone", measure);
    void document.fonts?.ready.then(measure);
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      document.fonts?.removeEventListener("loadingdone", measure);
    };
  }, []);

  const supportLinks = [
    { label: t("header.faq"), href: "/faq" },
    { label: t("header.shipping"), href: "/versand" },
    { label: t("header.contact"), href: "#" },
    { label: t("header.manuals"), href: "#" },
  ];

  useEffect(() => {
    let raf = 0;
    const handleScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        // Wide hysteresis so mobile URL-bar collapse (~60–100px jumps) doesn't flicker
        setIsScrolled((prev) => (prev ? y > 4 : y > 200));
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);



  useEffect(() => {
    return () => {
      if (supportCloseTimer.current) clearTimeout(supportCloseTimer.current);
    };
  }, []);

  const handleNavClick = (href: string) => {
    if (href.startsWith("#")) {
      if (window.location.pathname !== "/") {
        window.location.href = "/" + href;
      } else {
        const element = document.querySelector(href);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
    setIsMenuOpen(false);
  };

  const startSupportClose = () => {
    supportCloseTimer.current = setTimeout(() => {
      setIsSupportOpen(false);
    }, 500);
  };

  const cancelSupportClose = () => {
    if (supportCloseTimer.current) {
      clearTimeout(supportCloseTimer.current);
      supportCloseTimer.current = null;
    }
  };

  const handleSupportEnter = () => {
    cancelSupportClose();
    setIsSupportOpen(true);
  };

  const handleSupportLeave = () => {
    startSupportClose();
  };

  const LanguageToggle = () => (
    <div className="flex items-center gap-1 text-xs font-medium">
      {(["de", "fr", "it", "en"] as const).map((code, i) => (
        <span key={code} className="flex items-center gap-1">
          {i > 0 && <span className="text-muted-foreground/40">|</span>}
          <button
            onClick={() => setLang(code)}
            className={`px-1.5 py-0.5 rounded transition-colors ${
              lang === code ? "text-foreground font-bold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {code.toUpperCase()}
          </button>
        </span>
      ))}
    </div>
  );

  return (
    <header
      ref={headerRef}
      data-site-header
      className={`fixed top-0 left-0 right-0 z-50 ${
        isScrolled
          ? isDarkPage
            ? "bg-[#0a0908] shadow-elegant border-b border-white/10"
            : "bg-background shadow-elegant border-b border-border/50"
          : isNexusPage
            ? "bg-transparent lg:bg-white lg:border-b lg:border-black/5 lg:[&_.hdr-text]:!text-[#1a1a1a]"
            : "bg-transparent"
      } ${isDarkPage ? "[&_*]:!text-white" : ""}`}
    >
      {blackWeek && <Button asChild variant="link" className="bw-announcement w-full rounded-none h-auto"><Link to="/#black-week" onClick={event=>{const section=document.getElementById('black-week');if(!section)return;event.preventDefault();const headerHeight=headerRef.current?.getBoundingClientRect().height??0;window.scrollTo({top:window.scrollY+section.getBoundingClientRect().top-headerHeight-8,behavior:'smooth'});}}><span className="bw-desktop"><strong>Black Week</strong> bis 30.11.: MATRIX {matrixNow}<PriceComparison product={matrix} format={chfShort}/> + AirPods Case gratis · NEXUS {nexusNow}<PriceComparison product={liveNexus} format={chfShort}/> · Gratis Versand</span><span className="bw-mobile"><strong>Black Week</strong>: MATRIX {matrixNow} · NEXUS {nexusNow}</span></Link></Button>}
      {/* Optional top strip (e.g. trust ticker) — sits above the logo/nav row */}
      {topSlot && <div className="site-header-trust w-full">{topSlot}</div>}

      <div className="w-full px-2 sm:px-4">

        <div className="site-header-nav flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <a href="https://raj.ch" className="flex items-center gap-2 shrink-0 -ml-2 sm:-ml-1" aria-label="RAJ Home">
            <img
              src={logo}
              alt="RAJ – MagSafe Zubehör aus der Schweiz"
              width={180}
              height={56}
              decoding="async"
              className="h-8 sm:h-12 w-auto select-none"
              draggable={false}
            />
            <span className="hdr-text hidden sm:block text-sm font-medium text-foreground/70 tracking-wide">
              Power. Always There.
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4 lg:gap-10 whitespace-nowrap">
            <div className="relative group">
              <Link
                to="/produkte"
                className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300"
              >
                {t("header.product")}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
              </Link>
              <div className="absolute left-0 top-full hidden pt-4 group-hover:block group-focus-within:block">
                <ul
                  className={`min-w-[200px] rounded-md border py-2 shadow-elegant ${
                    isDarkPage ? "bg-[#0a0908] border-white/10" : "bg-background border-border/50"
                  }`}
                >
                  {PRODUCT_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        to={link.href}
                        className="block px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <a
              href="/#ecosystem"
              onClick={(event) => {
                event.preventDefault();
                handleNavClick("#ecosystem");
              }}
              className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300 group"
            >
              Ecosystem
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </a>

            <Link
              to="/blog"
              className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300 group"
            >
              Blog
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </Link>

            <Link
              to="/faq"
              className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300 group"
            >
              FAQ
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </Link>

            <Link
              to="/about"
              className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300 group"
            >
              {t("header.about")}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </Link>

            <Link
              to="/kontakt"
              className="relative hdr-text text-sm font-medium text-foreground/80 hover:text-foreground transition-colors duration-300 group"
            >
              Kontakt
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </Link>
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <CartDrawer triggerClassName="!h-10 !w-10 !rounded-full !border-black/90 !bg-white hover:!bg-neutral-50 [&_svg]:![color:#111111] shadow-sm" />
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <CartDrawer triggerClassName="!h-10 !w-10 !rounded-full !border-black/90 !bg-white hover:!bg-neutral-50 [&_svg]:![color:#111111] shadow-sm" />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="h-10 w-10 inline-flex items-center justify-center rounded-full border border-white/10 bg-[rgba(30,28,25,0.9)] transition-colors"
              aria-label={isMenuOpen ? "Menü schliessen" : "Menü öffnen"}
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" style={{ color: "#E8DCC4" }} />
              ) : (
                <Menu className="h-5 w-5" style={{ color: "#E8DCC4" }} />

              )}
            </button>
          </div>
        </div>

        {/* Optional bottom strip integrated inside the header chrome (e.g. trust ticker) */}
        {bottomSlot && (
          <div className="-mx-2 sm:-mx-4">
            {bottomSlot}
          </div>
        )}


        {/* Mobile Menu — pure CSS expand */}
        {isMenuOpen && (
          <div
            className="raj-fade md:hidden overflow-hidden border-t border-[#9b6b3f]/30 -mx-2 sm:-mx-4 px-6"
            style={{ animationDuration: "300ms", background: "#0a0a0a" }}
          >
            <div className="py-6 space-y-1">
              {[
                { label: t("header.product"), to: "/produkte", children: PRODUCT_LINKS },
                { label: "Ecosystem", href: "/#ecosystem", action: () => handleNavClick("#ecosystem") },
                { label: "Blog", to: "/blog" },
                { label: "FAQ", to: "/faq" },
                { label: t("header.about"), to: "/about" },
                { label: "Kontakt", to: "/kontakt" },
              ].map((item, i) => (
                <div
                  key={item.label}
                  style={{ animation: `raj-slide-from-left 400ms ${i * 50}ms both` }}
                >
                  {item.to ? (
                    <Link
                      to={item.to}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between py-4 border-b border-white/10 font-light tracking-wide [color:#E8DCC4!important] hover:[color:#c8946b!important] transition-colors text-[18px]"
                    >
                      <span>{item.label}</span>
                      <span style={{ color: "#9b6b3f" }}>→</span>
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(event) => {
                        event.preventDefault();
                        item.action?.();
                      }}
                      className="flex items-center justify-between w-full py-4 border-b border-white/10 font-light tracking-wide [color:#E8DCC4!important] hover:[color:#c8946b!important] transition-colors text-left text-[18px]"
                    >
                      <span>{item.label}</span>
                      <span style={{ color: "#9b6b3f" }}>→</span>
                    </a>
                  )}
                  {item.children?.map((child) => (
                    <Link
                      key={child.href}
                      to={child.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center justify-between py-3 pl-4 border-b border-white/10 font-light tracking-wide [color:#E8DCC4!important] hover:[color:#c8946b!important] transition-colors text-[15px]"
                    >
                      <span>{child.label}</span>
                      <span style={{ color: "#9b6b3f" }}>→</span>
                    </Link>
                  ))}
                </div>
              ))}

            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
