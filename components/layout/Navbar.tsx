"use client";

import { useEffect, useState } from "react";
import { Compass, Menu, X } from "lucide-react";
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
          isScrolled
            ? "bg-night-sky/80 backdrop-blur-md border-b border-white/5 py-4"
            : "bg-transparent py-6"
        )}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={() => handleNavClick("hero")}
            className="flex items-center space-x-3 text-ice group focus:outline-none"
          >
            <Compass className="w-6 h-6 text-alpenglow-amber transition-transform duration-700 group-hover:rotate-180" />
            <span className="font-bebas text-2xl tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-ice to-white group-hover:text-alpenglow-rose transition-colors duration-300">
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
            className="md:hidden text-ice hover:text-alpenglow-amber transition-colors p-1"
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
              className="absolute top-full left-0 right-0 h-[calc(100vh-100%)] z-40 md:hidden bg-night-sky/95 backdrop-blur-xl border-t border-white/5 flex flex-col px-8 py-12 space-y-6 overflow-y-auto"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "text-left font-bebas text-3xl tracking-widest uppercase py-2 border-b border-white/5",
                    activeSection === item.id ? "text-alpenglow-amber" : "text-ice/70"
                  )}
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => handleNavClick("peaks-grid")}
                className="w-full mt-6 py-4 border border-alpenglow-rose/30 hover:border-alpenglow-rose/80 rounded font-sans tracking-widest text-ice uppercase text-sm bg-gradient-to-r from-alpenglow-rose/10 to-alpenglow-amber/10 shrink-0"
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
