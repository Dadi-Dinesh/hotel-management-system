"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ArrowRight, ChefHat, LayoutDashboard, QrCode, Users } from "lucide-react";
import styles from "./landing.module.css";

const views = [
  { label: "Guest", icon: QrCode, title: "Order from the table", copy: "Guests scan a QR code, choose their dishes, and place an order from their phone.", image: "guest-menu", width: 390, height: 900 },
  { label: "Kitchen", icon: ChefHat, title: "Work from the kitchen board", copy: "The kitchen sees incoming tickets, quantities, and preparation status.", image: "kitchen", width: 1366, height: 610 },
  { label: "Captain", icon: Users, title: "Keep table service moving", copy: "Captains follow orders, respond to table requests, and handle bills.", image: "captain", width: 1366, height: 610 },
  { label: "Admin", icon: LayoutDashboard, title: "See how service is running", copy: "Restaurant admins monitor orders and manage menus, tables, and staff.", image: "restaurant-admin", width: 1366, height: 610 },
];

function ProductImage({ view, className, sizes, priority = false }) {
  return <Image className={className} src={`/product/${view.image}.webp`} alt={`ServeSync ${view.label.toLowerCase()} interface`} width={view.width} height={view.height} sizes={sizes} loading={priority ? "eager" : "lazy"} />;
}

export default function ProductShowcase() {
  const [selected, setSelected] = useState(1);
  const buttons = useRef([]);
  const id = useId();
  const view = views[selected];

  function onKeyDown(event, index) {
    const offsets = { ArrowRight: (index + 1) % views.length, ArrowLeft: (index + views.length - 1) % views.length, Home: 0, End: views.length - 1 };
    const next = offsets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    buttons.current[next]?.focus();
  }

  return (
    <section className={styles.showcase} aria-label="One connected workflow">
      <div className={styles.showcaseTop}>
        <p>One connected workflow</p>
        <span>Screens from the app · demo fixtures</span>
      </div>
      <div className={styles.tabs} role="tablist" aria-label="Explore the restaurant workflow">
        {views.map(({ label, icon: Icon }, index) => (
          <button key={label} ref={(element) => { buttons.current[index] = element; }}
            id={`${id}-tab-${index}`} type="button" role="tab" aria-selected={selected === index}
            aria-controls={`${id}-panel`} tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)} onKeyDown={(event) => onKeyDown(event, index)}>
            <Icon size={17} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${selected}`} tabIndex={0}>
        <div className={styles.stage} data-view={view.image}>
          {view.image === "guest-menu" ? (
            <ProductImage className={styles.phone} view={view} sizes="(max-width: 480px) 75vw, 280px" priority />
          ) : (
            <>
              <div className={styles.workstation}>
                <div className={styles.screenBar}><span>ServeSync</span><span>{view.label} workspace</span></div>
                <ProductImage view={view} sizes="(max-width: 768px) 90vw, 940px" priority />
              </div>
              <ProductImage className={styles.phone} view={views[0]} sizes="(max-width: 768px) 29vw, 175px" priority />
            </>
          )}
        </div>
        <div className={styles.showcaseFoot}>
          <div><h2>{view.title}</h2><p>{view.copy}</p></div>
          <button type="button" onClick={() => setSelected((selected + 1) % views.length)}>
            {views[(selected + 1) % views.length].label} <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
