"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

export type ActionState = { error?: string; ok?: string } | null;
type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

export function SubmitButton({ children, className = "btn-primary", pending: pendingLabel = "Saving…", busy }: { children: React.ReactNode; className?: string; pending?: string; busy?: boolean }) {
  const status = useFormStatus();
  const pending = busy ?? status.pending;
  return (
    <button type="submit" disabled={pending} className={`${className} disabled:cursor-wait disabled:opacity-60`}>
      {pending ? pendingLabel : children}
    </button>
  );
}

/**
 * A form wired to a server action, with inline error/success messages.
 * Submits through a transition (not the form's action attribute) so that what the person typed
 * stays in the fields when the server sends back an error.
 */
export function ActionForm({
  action,
  children,
  submit = "Save",
  pending,
  className = "grid gap-5",
  resetOnSuccess = false,
  submitClassName,
  footer,
  confirm,
}: {
  action: Action;
  children: React.ReactNode;
  submit?: string;
  pending?: string;
  className?: string;
  resetOnSuccess?: boolean;
  submitClassName?: string;
  footer?: React.ReactNode;
  /** Asks "are you sure?" before submitting. */
  confirm?: string;
}) {
  const [state, dispatch, isPending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirm && !window.confirm(confirm)) return;
        const fd = new FormData(e.currentTarget);
        startTransition(() => dispatch(fd));
      }}
      className={className}
    >
      {children}
      {state?.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {state.ok}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton className={submitClassName} pending={pending} busy={isPending}>
          {submit}
        </SubmitButton>
        {footer}
      </div>
    </form>
  );
}

/** A one-button form for quick actions (publish, delete…), with an optional "are you sure?" prompt. */
export function QuickAction({
  action,
  label,
  confirm,
  className = "text-sm font-bold text-royal-700 hover:underline",
  fields,
}: {
  action: (fd: FormData) => Promise<void>;
  label: string;
  confirm?: string;
  className?: string;
  fields?: Record<string, string>;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline"
    >
      {fields && Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <QuickButton className={className}>{label}</QuickButton>
    </form>
  );
}

function QuickButton({ children, className }: { children: React.ReactNode; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} disabled:opacity-50`}>
      {pending ? "…" : children}
    </button>
  );
}
