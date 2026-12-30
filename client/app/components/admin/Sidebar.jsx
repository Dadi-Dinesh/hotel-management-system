"use client";

import { useEffect, useState } from "react";
import BrandMark from "../ui/BrandMark";
import WorkspaceNav from "../ui/WorkspaceNav";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronsLeft, ChevronsRight, LogOut } from "lucide-react";
import { ADMIN_NAV_ITEMS } from "./adminNavConfig";
import { useRestaurant } from "../RestaurantContext";
import { clearAuth } from "../../lib/auth";
import { PLATFORM_NAME } from "../../lib/branding";

const COLLAPSE_KEY = "servesync-admin-sidebar-collapsed";

/**
 * Persistent left navigation for the /admin/* suite. Desktop: fixed,
 * collapsible column. Mobile: hidden behind a hamburger, opens as an
 * overlay drawer. Owns logout + the platform-owner-only nav so individual
 * pages no longer each re-render their own copy.
 */
export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { restaurant } = useRestaurant();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // The login page renders inside this same layout (Next.js layouts wrap
  // every nested route) but shouldn't show authenticated nav chrome.
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      return next;
    });
  };

  const handleLogout = () => {
    clearAuth();
    router.push("/admin/login");
  };

  if (isLoginPage) return null;

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="lg:hidden fixed top-3 left-3 z-40 w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: "var(--ss-surface)", border: "1px solid var(--ss-border)", color: "var(--ss-primary)", boxShadow: "var(--ss-shadow-sm)" }}
      >
        <Menu size={18} />
      </button>

      {/* Desktop sidebar */}
      <aside
        className="workspace-sidebar hidden lg:flex flex-col flex-shrink-0 h-dvh sticky top-0 border-r transition-[width] duration-200"
        style={{ width: collapsed ? 76 : 248, borderColor: "var(--workspace-line)" }}
      >
        <div className="flex items-center gap-2.5 px-4 h-16 border-b flex-shrink-0" style={{ borderColor: "var(--ss-border)" }}>
          <BrandMark />
          {!collapsed && (
            <div className="min-w-0">
              <p className="workspace-brand-title text-sm font-bold truncate" style={{ fontFamily: "var(--font-heading)" }}>
                {PLATFORM_NAME}
              </p>
              <p className="workspace-brand-detail ss-caption truncate">{restaurant?.name ? `${restaurant.name} Management` : "Restaurant Admin"}</p>
            </div>
          )}
        </div>

        <WorkspaceNav items={ADMIN_NAV_ITEMS} label="Restaurant navigation" pathname={pathname} collapsed={collapsed} />

        <div className="p-2 border-t space-y-0.5 flex-shrink-0" style={{ borderColor: "var(--ss-border)" }}>
          <button
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            onClick={toggleCollapsed}
            className="workspace-sidebar-action w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold"
            style={{ color: "var(--ss-secondary)" }}
          >
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
            {!collapsed && <span>Collapse</span>}
          </button>
          <button
            aria-label="Log out"
            onClick={handleLogout}
            className="workspace-sidebar-action w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold"
            style={{ color: "var(--ss-danger)" }}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40"
              style={{ background: "var(--ss-overlay)" }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
              animate={{ x: 0, opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="workspace-sidebar lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] flex flex-col"
              style={{ boxShadow: "var(--ss-shadow-lg)" }}
            >
              <div className="flex items-center justify-between px-4 h-16 border-b flex-shrink-0" style={{ borderColor: "var(--ss-border)" }}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <BrandMark />
                  <p className="workspace-brand-title text-sm font-bold truncate" style={{ fontFamily: "var(--font-heading)" }}>
                    {PLATFORM_NAME}
                  </p>
                </div>
                <button onClick={() => setMobileOpen(false)} aria-label="Close navigation" style={{ color: "var(--ss-primary)" }}>
                  <X size={20} className="text-white" />
                </button>
              </div>
              <WorkspaceNav items={ADMIN_NAV_ITEMS} label="Restaurant navigation" pathname={pathname} collapsed={false} onNavigate={() => setMobileOpen(false)} />
              <div className="p-2 border-t flex-shrink-0" style={{ borderColor: "var(--ss-border)" }}>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold"
                  style={{ color: "var(--ss-danger)" }}
                >
                  <LogOut size={18} /> Logout
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
