// Small presentational pieces shared by admin pages (server-safe).

export function AdminHeader({ title, intro, actions }: { title: string; intro?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-black text-navy-950">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-slate-600">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 ${className}`}>{children}</div>;
}

const tones = {
  green: "bg-emerald-100 text-emerald-800",
  gray: "bg-slate-100 text-slate-600",
  gold: "bg-gold-400/30 text-navy-950",
  blue: "bg-sky-100 text-royal-700",
  red: "bg-red-100 text-red-700",
} as const;

export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${tones[tone]}`}>{children}</span>;
}

const flashes: Record<string, string> = {
  saved: "Saved. The website has been updated.",
  created: "Created. The website has been updated.",
  deleted: "Deleted.",
  imported: "The existing content was copied into the dashboard. You can now edit it.",
  "admins-only": "Only admins can open that page.",
  password: "Your password has been changed.",
};

/** Shows a short confirmation passed as ?msg=… after a redirect. Only known codes are shown. */
export function Flash({ code }: { code?: string | string[] }) {
  const text = typeof code === "string" ? flashes[code] : undefined;
  if (!text) return null;
  const warn = code === "admins-only";
  return (
    <p role="status" className={`mb-6 rounded-xl border px-4 py-3 text-sm font-semibold ${warn ? "border-gold-400 bg-gold-400/15 text-navy-950" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
      {text}
    </p>
  );
}

export function Field({ label, htmlFor, hint, children, className = "" }: { label: string; htmlFor: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Check({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  return (
    <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-4 accent-royal-600" />
      <span>
        <span className="font-semibold text-navy-950">{label}</span>
        {hint && <span className="block text-sm text-slate-500">{hint}</span>}
      </span>
    </label>
  );
}
