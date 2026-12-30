"use client";

import Link from "next/link";

export default function WorkspaceNav({ items, pathname, label, collapsed = false, onNavigate, badges }) {
  return (
    <nav className="workspace-nav" aria-label={label}>
      {items.map(({ href, label: name, icon: Icon, exact }) => {
        const active = pathname === href || (!exact && pathname?.startsWith(`${href}/`));
        const badge = badges?.[href];
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            aria-label={collapsed ? name : undefined}
            title={collapsed ? name : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            {!collapsed && <span className="truncate flex-1">{name}</span>}
            {!collapsed && badge > 0 && <span className="workspace-nav-count">{badge}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
