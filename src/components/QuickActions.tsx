import Link from "next/link";

// "What would you like to do?": the main actions, one tap away, right under the homepage hero.
const icons = {
  calendar: <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm4 8h2m4 0h2m-8 3h2" />,
  play: <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-2-12.5v7l6-3.5-6-3.5Z" />,
  pray: <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />,
  gift: <path d="M4 11h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9Zm-1-4h18v4H3V7Zm9 0v14M12 7S10.5 3 8 3a2 2 0 0 0 0 4h4Zm0 0s1.5-4 4-4a2 2 0 0 1 0 4h-4Z" />,
  hands: <path d="M7 11V5a1.5 1.5 0 0 1 3 0v5m0-1V3.5a1.5 1.5 0 0 1 3 0V10m0-5a1.5 1.5 0 0 1 3 0v6m0-3a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 14a1.5 1.5 0 0 1 2.5-1.7L7 14" />,
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z" />,
};

export function QuickActions({ hasEvent }: { hasEvent: boolean }) {
  const actions = [
    { href: hasEvent ? "/events#register" : "/events", icon: icons.calendar, title: hasEvent ? "Register free" : "Next convocation", text: hasEvent ? "Save your seat" : "Date & details" },
    { href: "/#watch", icon: icons.play, title: "Watch", text: "Relive the ministrations" },
    { href: "/prayer", icon: icons.pray, title: "Prayer Wall", text: "Ask for prayer, pray for others" },
    { href: "/give", icon: icons.gift, title: "Give", text: "Support worship & outreach" },
    { href: "/volunteer", icon: icons.hands, title: "Volunteer", text: "Serve on a team" },
    { href: "/invite", icon: icons.send, title: "Invite a friend", text: "Share your own card" },
  ];
  return (
    <section aria-labelledby="quick-actions" className="border-b border-slate-100 bg-white py-10 sm:py-12">
      <div className="container-x">
        <h2 id="quick-actions" className="text-center font-display text-xs font-bold tracking-[0.25em] text-slate-500 uppercase">
          What would you like to do?
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {actions.map((a) => (
            <li key={a.title}>
              <Link
                href={a.href}
                className="group flex h-full flex-col items-center rounded-2xl border border-slate-200 p-4 text-center transition hover:-translate-y-0.5 hover:border-royal-600 hover:shadow-lg"
              >
                <span className="flex size-12 items-center justify-center rounded-full bg-mist text-royal-700 transition-colors group-hover:bg-royal-700 group-hover:text-white">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {a.icon}
                  </svg>
                </span>
                <span className="mt-3 font-display font-bold text-navy-950">{a.title}</span>
                <span className="mt-0.5 text-xs text-slate-500">{a.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
