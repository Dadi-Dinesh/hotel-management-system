"use client";


import Link from "next/link";
import {
  ArrowRight, Check, ChefHat, ClipboardList, LayoutGrid,
  MenuSquare, QrCode, ReceiptText, Utensils,
} from "lucide-react";
import MarketingNav from "./components/marketing/MarketingNav";
import MarketingFooter from "./components/marketing/MarketingFooter";
import ProductShowcase from "./components/marketing/ProductShowcase";
import FAQAccordion from "./components/marketing/FAQAccordion";
import Button from "./components/ui/Button";
import { FAQ_ITEMS } from "./lib/marketing/publicContent";
import styles from "./components/marketing/landing.module.css";

const capabilities = [
  [QrCode, "QR ordering", "Guests open your menu from the table and order in their browser."],
  [MenuSquare, "Menu management", "Update categories, prices, photos, portions, and availability."],
  [ClipboardList, "Live order tracking", "See each order move from the table to preparation and service."],
  [ChefHat, "Kitchen display", "Work from tickets or group outstanding quantities by dish."],
  [LayoutGrid, "Table management", "See active tables, manage dining sessions, and generate table QR codes."],
  [ReceiptText, "Billing", "Review a table’s orders, respond to bill requests, and close the session."],
];

const onboarding = [
  ["Apply for your restaurant", "Tell ServeSync about your restaurant, your contact details, and your tables."],
  ["Set up your service", "After approval, set up staff access and the menu, then put a QR code on each table."],
  ["Run a shift", "Guests order from their phones. Your kitchen prepares the tickets and your floor team handles service and billing."],
];

export default function HomePageClient() {
  return (
    <div className={styles.landing}>
      <MarketingNav skipTo="#main-content" />
      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.intro}>
            <p className={styles.kicker}>Restaurant operations software</p>
            <h1 id="hero-title">One platform. Every restaurant <em>operation connected.</em></h1>
            <p className={styles.lede}>From customer QR ordering to kitchen tickets, table service and billing, manage your restaurant from one connected workspace.</p>
            <div className={styles.actions}>
              <Button href="/demo" icon={ArrowRight} iconPosition="right" fullWidthOnMobile>Explore Live Demo</Button>
              <Button href="/apply" variant="secondary" fullWidthOnMobile>Register Your Restaurant</Button>
            </div>
            <p className={styles.trust}><Check size={16} aria-hidden="true" /> Guests order in their browser. No app required.</p>
          </div>
          <ProductShowcase />
        </section>

        <section className={styles.problem}>
          <div className={styles.wrap}>
            <Utensils size={26} aria-hidden="true" />
            <h2>One order shouldn’t mean four separate handoffs.</h2>
            <p>When orders, kitchen tickets, and bills live in separate places, staff have to carry every update between them. ServeSync lets each team work from the same order, with a view suited to their role.</p>
          </div>
        </section>

        <section id="features" className={`${styles.wrap} ${styles.section} ${styles.capabilities}`}>
          <div>
            <p className={styles.kicker}>Capabilities</p>
            <h2>From the menu to the final bill.</h2>
          </div>
          <dl className={styles.featureList}>
            {capabilities.map(([Icon, title, copy]) => (
              <div key={title}>
                <dt><Icon size={20} aria-hidden="true" />{title}</dt>
                <dd>{copy}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="how-it-works" className={styles.setup}>
          <div className={`${styles.wrap} ${styles.section}`}>
            <p className={styles.kicker}>How it works</p>
            <h2>Get from registration to your first service.</h2>
            <ol className={styles.steps}>
              {onboarding.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}
            </ol>
            <Link className={styles.textLink} href="/application-status">Check application status <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="faq" className={`${styles.wrap} ${styles.section} ${styles.questions}`}>
          <div><p className={styles.kicker}>FAQ</p><h2>Before you get started.</h2></div>
          <FAQAccordion items={FAQ_ITEMS} />
        </section>

        <section id="contact" className={`${styles.wrap} ${styles.final}`}>
          <h2>See how ServeSync fits your service.</h2>
          <div className={styles.actions}>
            <Button href="/demo" icon={ArrowRight} iconPosition="right" fullWidthOnMobile>Explore Live Demo</Button>
            <Button href="/apply" variant="secondary-light" fullWidthOnMobile>Register Your Restaurant</Button>
          </div>
          <Link className={styles.contact} href="/contact">Contact ServeSync <ArrowRight size={15} aria-hidden="true" /></Link>
        </section>
      </main>
      <MarketingFooter />
    </div>
  );
}
