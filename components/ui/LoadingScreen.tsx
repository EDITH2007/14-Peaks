"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    // Disable scrolling on body while loading
    document.body.style.overflow = "hidden";

    const timer = setTimeout(() => {
      setShow(false);
      document.body.style.overflow = "";
    }, 850);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0B0F1A] overflow-hidden px-4"
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Subtle glowing alpenglow background spot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-alpenglow-rose/10 to-alpenglow-amber/10 blur-[120px] pointer-events-none" />

          <div className="relative flex flex-col items-center">
            {/* Animated Mountain Outline */}
            <svg viewBox="0 0 120 70" className="w-48 h-auto overflow-visible">
              <defs>
                <linearGradient id="mountainGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2E6E8E" />     {/* Glacier deep */}
                  <stop offset="60%" stopColor="#D97A6C" />     {/* Alpenglow rose */}
                  <stop offset="100%" stopColor="#E8A75C" />    {/* Alpenglow amber */}
                </linearGradient>
                <linearGradient id="ridgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6FB8D9" />      {/* Glacier bright */}
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>

              {/* Main peak shape */}
              <motion.path
                d="M 10 60 L 50 15 L 62 32 L 76 20 L 110 60 Z"
                fill="none"
                stroke="url(#mountainGrad)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, ease: "easeInOut" }}
              />

              {/* Internal ridge detail */}
              <motion.path
                d="M 50 15 L 53 25 L 48 38 L 54 48 L 56 60"
                fill="none"
                stroke="url(#ridgeGrad)"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.8 }}
                transition={{ delay: 0.25, duration: 0.55, ease: "easeInOut" }}
              />
            </svg>

            {/* Title / Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 font-bebas text-3xl tracking-[0.25em] text-ice text-center uppercase"
            >
              Summit Atlas
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="mt-2 text-center"
            >
              <span className="text-[10px] font-sans tracking-[0.35em] text-glacier-bright uppercase">
                Scaling the 14 Giants
              </span>
            </motion.div>

            {/* Subtle progress bar */}
            <div className="absolute -bottom-16 w-32 h-[1px] bg-white/5 overflow-hidden">
              <motion.div
                initial={{ left: "-100%" }}
                animate={{ left: "100%" }}
                transition={{ duration: 0.85, ease: "easeInOut", repeat: 0 }}
                className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-alpenglow-amber to-transparent h-full"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
