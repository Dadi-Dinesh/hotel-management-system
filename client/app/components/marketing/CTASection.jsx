"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, PlayCircle } from "lucide-react";
import Button from "../ui/Button";

export default function CTASection({
  title = "Ready to run your restaurant smarter?",
  subtitle = "Explore the live demo, or apply to get your own restaurant reviewed and set up on ServeSync.",
}) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.section
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div
        className="rounded-[var(--ss-radius-modal)] p-8 sm:p-16 text-center relative overflow-hidden"
        style={{
          background: "var(--ss-primary)",
          boxShadow: "var(--ss-shadow-lg)",
        }}
      >
        <h2 className="ss-h2 mb-3 relative" style={{ color: "var(--ss-surface)" }}>
          {title}
        </h2>
        <p className="ss-body mb-8 max-w-lg mx-auto relative" style={{ color: "color-mix(in srgb, var(--ss-surface) 85%, transparent)" }}>
          {subtitle}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 relative">
          <Button href="/demo" variant="primary" size="lg" icon={PlayCircle} fullWidthOnMobile>
            Explore Live Demo
          </Button>
          <Button
            href="/apply"
            variant="secondary-light"
            size="lg"
            icon={ArrowRight}
            iconPosition="right"
            fullWidthOnMobile
          >
            Register Restaurant
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
