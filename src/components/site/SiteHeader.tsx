import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Headphones, Menu } from "lucide-react";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@/components/ui/navigation-menu";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { CONTACT } from "@/lib/content";
import colorLogo from "@/assets/agurman-color-logo.png.asset.json";
import { ContactForm } from "./ContactForm";

const about = [{ label: "Our Process", href: "https://agurman.com/our-process/" }];
const events = [
  { label: "Board Meetings", href: "https://agurman.com/events/board-meetings/" },
  { label: "Corporate Events", href: "https://agurman.com/events/corporate-events/" },
  { label: "Entertainment Events", href: "https://agurman.com/events/entertainment-events/" },
];
const photography = [
  { label: "Headshot Photography", href: "https://agurman.com/services/headshot-photography/" },
  { label: "Corporate Photography", href: "https://agurman.com/services/corporate-photography/" },
  { label: "Event Photography", href: "https://agurman.com/services/event-photography/" },
  { label: "Product Photography", href: "https://agurman.com/services/product-photography/" },
  { label: "Fashion Photography", href: "https://agurman.com/services/fashion-photography/" },
  { label: "Food & Restaurant Photography", href: "https://agurman.com/services/food-restaurant-photography/" },
];
const videography = [
  { label: "Live Stream Video Production", href: "https://agurman.com/services/live-stream-video-production/" },
  { label: "Corporate Video Production", href: "https://agurman.com/services/corporate-video-production/" },
  { label: "Event Video Production", href: "https://agurman.com/services/event-video-production/" },
  { label: "Commercial Video Production", href: "https://agurman.com/services/commercial-video-production/" },
];

export function SiteHeader() {
  const [menu, setMenu] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const groups = [{ title: "About Us", links: about }, { title: "Events", links: events }];
  const serviceGroups = [{ title: "Photography", links: photography }, { title: "Videography", links: videography }];
  return <header className="lens-header">
    <div className="header-glass-bar" onPointerMove={(event) => {
      if (event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty("--header-x", `${event.clientX - box.left}px`);
      event.currentTarget.style.setProperty("--header-y", `${event.clientY - box.top}px`);
    }} onPointerLeave={(event) => {
      event.currentTarget.style.removeProperty("--header-x");
      event.currentTarget.style.removeProperty("--header-y");
    }}>
    <Link to="/" aria-label="AGURMAN home"><img src={colorLogo.url} alt="AGURMAN" width={1644} height={362} className="lens-logo" /></Link>
    <div className="lens-header-right">
      <NavigationMenu className="header-navigation" aria-label="Main" value={menu} onValueChange={setMenu} delayDuration={100} viewport={false}>
        <NavigationMenuList>
          <NavigationMenuItem><NavigationMenuLink asChild><Link to="/" className="header-nav-link">Home</Link></NavigationMenuLink></NavigationMenuItem>
          {groups.map(group => <NavigationMenuItem className="header-menu-item" key={group.title}>
            <NavigationMenuTrigger className="header-nav-trigger">{group.title}</NavigationMenuTrigger>
            <NavigationMenuContent className="header-dropdown"><ul>{group.links.map(link => <li key={link.href}><NavigationMenuLink asChild><a href={link.href} onClick={() => setMenu("")}>{link.label}</a></NavigationMenuLink></li>)}</ul></NavigationMenuContent>
          </NavigationMenuItem>)}
          <NavigationMenuItem className="header-menu-item header-menu-item-services">
            <NavigationMenuTrigger className="header-nav-trigger">Services</NavigationMenuTrigger>
            <NavigationMenuContent className="header-dropdown header-services-menu">
              {serviceGroups.map(group => <div key={group.title}><h3>{group.title}</h3><ul>{group.links.map(link => <li key={link.href}><NavigationMenuLink asChild><a href={link.href} onClick={() => setMenu("")}>{link.label}</a></NavigationMenuLink></li>)}</ul></div>)}
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem><NavigationMenuLink asChild><a className="header-nav-link" href="https://agurman.com/blog/">Blog</a></NavigationMenuLink></NavigationMenuItem>
          <NavigationMenuItem><NavigationMenuLink asChild><a className="header-nav-link" href="#portfolio">Portfolio</a></NavigationMenuLink></NavigationMenuItem>
          <NavigationMenuItem><NavigationMenuLink asChild><a className="header-nav-link" href="#testimonials">Testimonials</a></NavigationMenuLink></NavigationMenuItem>
          <NavigationMenuItem><ContactForm /></NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <a className="lens-talk" href={CONTACT.booking} target="_blank" rel="noreferrer"><Headphones size={17} />FREE CONSULTATION</a>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild><button type="button" className="header-menu-toggle" aria-label="Open menu"><Menu size={22} /></button></SheetTrigger>
        <SheetContent side="top" className="header-mobile-panel">
          <SheetTitle><img src={colorLogo.url} alt="AGURMAN" width={1644} height={362} className="header-mobile-logo" /></SheetTitle><SheetDescription>Explore our work and services.</SheetDescription>
          <nav aria-label="Mobile menu">
            <Link to="/" onClick={() => setMobileOpen(false)}>Home</Link>
            {groups.map(group => <details key={group.title}><summary>{group.title}</summary>{group.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</details>)}
            <details><summary>Services</summary>{serviceGroups.map(group => <div key={group.title}><h3>{group.title}</h3>{group.links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</div>)}</details>
            <a href="https://agurman.com/blog/">Blog</a>
            <a href="#portfolio" onClick={() => setMobileOpen(false)}>Portfolio</a>
            <a href="#testimonials" onClick={() => setMobileOpen(false)}>Testimonials</a>
            <ContactForm />
            <a className="header-mobile-booking" href={CONTACT.booking} target="_blank" rel="noreferrer"><Headphones size={17} />FREE CONSULTATION</a>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
    </div>
  </header>;
}