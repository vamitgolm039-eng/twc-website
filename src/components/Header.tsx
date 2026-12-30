"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { WhatsAppInBar } from "@/components/WhatsAppButton";

type Item = { href: string; label: string; hint?: string };
type Entry = Item | { label: string; items: Item[] };

// Main menu: a few clear choices, with related pages grouped so nothing is more than two clicks away.
const nav: Entry[] = [
  { href: "/about", label: "Our story" },
  {
    label: "Convocations",
    items: [
      { href: "/events", label: "Next convocation", hint: "Date, venue & free registration" },
      { href: "/editions", label: "Past editions", hint: "Ministers, ministrations & photos" },
      { href: "/albums", label: "Albums", hint: "Every year in photos and videos" },
      { href: "/ministers", label: "Ministers", hint: "Everyone who has ministered at TWC" },
      { href: "/watch", label: "TWC TV", hint: "Every video, searchable" },
      { href: "/gallery", label: "Gallery", hint: "Photos and videos from every night" },
      { href: "/moments", label: "Find yourself", hint: "Were you there? Find your photo" },
      { href: "/invite#frame", label: "Photo frame", hint: "“I was there” frame for your photo" },
    ],
  },
  { href: "/outreach", label: "Outreach" },
  { href: "/prayer", label: "Prayer Wall" },
  { href: "/testimonies", label: "Testimonies" },
  {
    label: "Get involved",
    items: [
      { href: "/volunteer", label: "Volunteer", hint: "Serve on one of our teams" },
      { href: "/invite", label: "Invite a friend", hint: "Your own card for your status" },
      { href: "/give", label: "Give", hint: "Support the convocation & outreach" },
      { href: "/contact", label: "Contact us", hint: "Ask us anything" },
    ],
  },
  { href: "/partners", label: "Partner with us" },
];

const isGroup = (e: Entry): e is { label: string; items: Item[] } => "items" in e;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden="true">
      <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
    </svg>
  );
}

export function Header({ registerLabel }: { registerLabel: string }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // Close everything when the page changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state after the page loads
    setOpen(false);
    setMenu(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Close a dropdown on Escape or a click outside it.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onClick = (e: MouseEvent) => !navRef.current?.contains(e.target as Node) && setMenu(null);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [menu]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const groupActive = (items: Item[]) => items.some((i) => isActive(i.href));
  const pill = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-[5px] py-2 text-[13px] font-semibold whitespace-nowrap transition-colors xl:px-2 xl:text-sm 2xl:px-3 ${
      active ? "bg-white/10 text-white" : "text-white/80 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between gap-3 lg:h-20 xl:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="The Worship Convocation – home">
          <Image src="/images/brand/logo.png" alt="" width={696} height={461} priority className="h-10 w-auto lg:h-12" />
          <span className="hidden font-display text-sm leading-tight font-extrabold tracking-wide text-white sm:block lg:text-xs xl:text-sm">
            THE WORSHIP
            <br />
            <span className="text-sky-300">CONVOCATION</span>
          </span>
        </Link>

        <nav ref={navRef} aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {nav.map((n) =>
              isGroup(n) ? (
                <li key={n.label} className="relative" onMouseEnter={() => setMenu(n.label)} onMouseLeave={() => setMenu(null)}>
                  <button
                    type="button"
                    aria-expanded={menu === n.label}
                    aria-haspopup="true"
                    onClick={() => setMenu((m) => (m === n.label ? null : n.label))}
                    className={pill(groupActive(n.items))}
                  >
                    {n.label}
                    <Chevron open={menu === n.label} />
                  </button>
                  {menu === n.label && (
                    // pt-2 bridges the gap so the menu stays open while the mouse moves down to it
                    <div className="absolute top-full left-1/2 w-72 -translate-x-1/2 pt-2">
                      <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                        {n.items.map((i) => (
                          <li key={i.href}>
                            <Link
                              href={i.href}
                              aria-current={isActive(i.href) ? "page" : undefined}
                              className={`block rounded-xl px-4 py-3 transition-colors hover:bg-mist ${isActive(i.href) ? "bg-mist" : ""}`}
                            >
                              <span className="block font-display text-sm font-bold text-navy-950">{i.label}</span>
                              {i.hint && <span className="mt-0.5 block text-xs text-slate-500">{i.hint}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ) : (
                <li key={n.href}>
                  <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined} className={pill(isActive(n.href))}>
                    {n.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <WhatsAppInBar />
          <Link href="/give" className="btn-gold hidden min-h-10 px-5 sm:inline-flex lg:hidden xl:inline-flex">
            Give
          </Link>
          <Link href="/events#register" className="btn-primary min-h-10 px-4 whitespace-nowrap sm:px-5">
            {registerLabel}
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
            {[{ href: "/", label: "Home" } as Entry, ...nav].map((n) =>
              isGroup(n) ? (
                <li key={n.label} className="mt-3 mb-1">
                  <p className="px-4 pb-1 font-display text-xs font-bold tracking-[0.2em] text-sky-300 uppercase">{n.label}</p>
                  <ul className="grid gap-1">
                    {n.items.map((i) => (
                      <li key={i.href}>
                        <Link
                          href={i.href}
                          className={`block rounded-xl px-4 py-3 ${isActive(i.href) ? "bg-white/10" : ""}`}
                        >
                          <span className="block font-display text-lg font-bold text-white">{i.label}</span>
                          {i.hint && <span className="block text-sm text-white/60">{i.hint}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`block rounded-xl px-4 py-3.5 font-display text-lg font-bold ${isActive(n.href) ? "bg-white/10 text-white" : "text-white/85"}`}
                  >
                    {n.label}
                  </Link>
                </li>
              ),
            )}
            <li className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/give" className="btn-gold">
                Give
              </Link>
              <Link href="/events#register" className="btn-primary">
                {registerLabel}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
