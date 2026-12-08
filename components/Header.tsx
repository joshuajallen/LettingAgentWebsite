import Link from "next/link";
import { site } from "@/site.config";
import { whatsapp } from "@/lib/format";
import { Icon } from "./Icon";
import { SavedCount } from "./SaveButton";
import { MenuPanel } from "./MenuPanel";

const main = [
  { href: "/rent", label: "Rent" },
  { href: "/buy", label: "Buy" },
  { href: "/let", label: "Let your property" },
  { href: "/sell", label: "Sell your property" },
];
const more = [
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/enquire", label: "Tell me what you need" },
];

export function Wordmark() {
  return site.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={site.logo} alt={site.businessName} className="wordmark__img" />
  ) : (
    <span className="wordmark">{site.businessName}</span>
  );
}

export function Header() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="site-header__home" aria-label={`${site.businessName}, home`}>
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="nav">
          {main.map((l) => (
            <Link key={l.href} href={l.href} className="nav__link">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="site-header__tools">
          <Link href="/saved" className="icon-button" aria-label="Saved homes">
            <Icon name="heart" />
            <SavedCount />
          </Link>
          <a className="btn btn--sm site-header__wa" href={whatsapp("Hi, I found you through your website.")}>
            <Icon name="chat" size={18} />
            <span>WhatsApp</span>
          </a>
          {/* Native popover; MenuPanel closes it when a link is tapped. */}
          <button type="button" className="icon-button menu-button" popoverTarget="menu" aria-label="Menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M4 8h16M4 16h16" />
            </svg>
          </button>
        </div>
      </div>
      <MenuPanel>
        <nav aria-label="Menu" className="menu__nav">
          {[...main, ...more].map((l) => (
            <Link key={l.href} href={l.href} className="menu__link">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="menu__contact">
          <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <button type="button" className="icon-button menu__close" popoverTarget="menu" popoverTargetAction="hide" aria-label="Close menu">
          <Icon name="close" />
        </button>
      </MenuPanel>
    </header>
  );
}
