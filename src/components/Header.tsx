"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const nav = [
  { href: "/", label: "Home", mobileOnly: true },
  { href: "/about", label: "About Us" },
  { href: "/events", label: "Events" },
  { href: "/editions", label: "Editions" },
  { href: "/gallery", label: "Gallery" },
  { href: "/outreach", label: "Outreach" },
  { href: "/testimonies", label: "Testimonies" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/partners", label: "Partners", mobileOnly: true },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-20">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="The Worship Convocation – home">
          <Image src="/images/brand/logo.png" alt="" width={696} height={461} priority className="h-10 w-auto lg:h-12" />
          <span className="hidden font-display text-sm leading-tight font-extrabold tracking-wide text-white sm:block lg:hidden xl:block">
            THE WORSHIP
            <br />
            <span className="text-sky-300">CONVOCATION</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {nav.filter((n) => !n.mobileOnly).map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={`rounded-full px-2 py-2 text-sm font-semibold whitespace-nowrap transition-colors xl:px-3 ${
                    isActive(n.href) ? "bg-white/10 text-white" : "text-white/75 hover:text-white"
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/give" className="btn-gold hidden min-h-10 px-5 sm:inline-flex">
            Give
          </Link>
          <Link href="/events#register" className="btn-primary min-h-10 px-5">
            Register
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
          className="smoke h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 lg:hidden"
        >
          <ul className="container-x flex flex-col gap-1 py-6">
            {nav.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`block rounded-xl px-4 py-3.5 font-display text-lg font-bold ${
                    isActive(n.href) ? "bg-white/10 text-white" : "text-white/85"
                  }`}
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/give" className="btn-gold">
                Give
              </Link>
              <Link href="/events#register" className="btn-primary">
                Register
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
