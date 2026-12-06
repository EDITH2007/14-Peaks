"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Explorer 3D", id: "explorer" },
  { label: "The Fourteen", id: "peaks-grid" },
  { label: "Height Comparison", id: "comparison" },
  { label: "Timeline", id: "timeline" },
];

export default function Navbar() {
  const [activeSection, setActiveSection] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 50;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Setup intersection observer to track current in-view section
    const observerOptions = {
      root: null,
      rootMargin: "-40% 0px -50% 0px", // triggers when section is in middle of viewport
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    // Observe all main sections
    ["hero", "explorer", "peaks-grid", "comparison", "timeline"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled || mobileMenuOpen
            ? "bg-night-sky/90 backdrop-blur-md border-b border-white/5 py-3.5 sm:py-4"
            : "bg-transparent py-4 sm:py-6"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => handleNavClick("hero")}
            className="flex items-center space-x-2.5 sm:space-x-3 text-ice group focus:outline-none"
          >
            <span
              aria-hidden="true"
              className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 bg-alpenglow-amber transition-transform duration-700 group-hover:rotate-180"
              style={{
                maskImage: "url('/images/344485.webp')",
                WebkitMaskImage: "url('/images/344485.webp')",
                maskSize: "contain",
                WebkitMaskSize: "contain",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
              }}
            />
            <span className="font-bebas text-xl sm:text-2xl tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-ice to-white group-hover:text-alpenglow-rose transition-colors duration-300">
              SUMMIT ATLAS
            </span>
          </button>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  "relative text-sm font-sans tracking-widest uppercase transition-colors duration-300 focus:outline-none py-1.5",
                  activeSection === item.id
                    ? "text-alpenglow-amber"
                    : "text-ice/60 hover:text-ice"
                )}
              >
                {item.label}
                {activeSection === item.id && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-alpenglow-amber to-alpenglow-rose"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
            <button
              onClick={() => handleNavClick("peaks-grid")}
              className="px-4 py-2 border border-white/10 hover:border-alpenglow-rose/50 bg-white/[0.02] hover:bg-white/[0.05] rounded text-xs font-sans tracking-widest text-ice uppercase transition-all duration-300"
            >
              Explore Peaks
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="md:hidden text-ice hover:text-alpenglow-amber transition-colors -mr-2 min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="absolute top-full left-0 right-0 h-[calc(100dvh-100%)] z-40 md:hidden bg-night-sky/95 backdrop-blur-xl border-t border-white/5 flex flex-col justify-between px-6 sm:px-8 py-8 pb-[max(2.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
            >
              <div className="flex flex-col space-y-4">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      "text-left font-bebas text-3xl tracking-widest uppercase py-3 border-b border-white/5 touch-manipulation",
                      activeSection === item.id ? "text-alpenglow-amber" : "text-ice/75 active:text-ice"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                onClick={() => handleNavClick("peaks-grid")}
                className="w-full mt-8 py-4 border border-alpenglow-rose/30 hover:border-alpenglow-rose/80 rounded font-sans tracking-widest text-ice uppercase text-sm bg-gradient-to-r from-alpenglow-rose/10 to-alpenglow-amber/10 shrink-0 touch-manipulation"
              >
                Explore Peaks
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
}
