"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export function AdminButton({
  children,
  tone = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "danger" | "ghost";
}) {
  const tones = {
    primary: "bg-[#9D3F5B] text-white hover:bg-[#81344B]",
    secondary: "border border-[#F28B82] bg-white text-[#9D3F5B] hover:bg-[#FDECEB]",
    danger: "bg-[#B42318] text-white hover:bg-[#912018]",
    ghost: "bg-transparent text-[#5B1D48] hover:bg-[#FDECEB]",
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-semibold tracking-normal transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminField({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold tracking-normal text-[#5B1D48]">
        {label}
        {required ? <span className="text-[#9D3F5B]"> *</span> : null}
      </span>
      {children}
      {hint ? <span className="mt-1 block text-xs tracking-normal text-[#5E5668]">{hint}</span> : null}
    </label>
  );
}

const fieldClass =
  "w-full rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-base tracking-normal text-[#1E1B24] outline-none focus:border-[#AA4465]";

export function AdminInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldClass} ${className}`} {...props} />;
}

export function AdminTextarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${fieldClass} min-h-28 ${className}`} {...props} />;
}

export function AdminCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl bg-white p-4 shadow-sm md:p-6 ${className}`}>{children}</section>;
}

export function LocaleTabs({
  locale,
  onChange,
}: {
  locale: "th" | "en";
  onChange: (locale: "th" | "en") => void;
}) {
  return (
    <div className="inline-flex rounded-full bg-[#FDECEB] p-1">
      {(["th", "en"] as const).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`min-h-10 rounded-full px-4 text-sm font-semibold tracking-normal ${
            locale === item ? "bg-[#5B1D48] text-white" : "text-[#5B1D48]"
          }`}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "ยืนยันการลบ",
  cancelLabel = "ยกเลิก",
  tone = "danger",
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-sm md:p-6">
        <h2 className="text-lg font-bold tracking-normal text-[#5B1D48]">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed tracking-normal text-[#1E1B24]">{body}</p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AdminButton type="button" tone="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </AdminButton>
          <AdminButton type="button" tone={tone} onClick={onConfirm} disabled={busy}>
            {busy ? "กำลังทำรายการ..." : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

export function StatusMessage({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <p
      className={`rounded-xl px-3 py-2 text-sm tracking-normal ${
        error ? "bg-[#FDECEC] text-[#B42318]" : "bg-[#E8F6EE] text-[#17663A]"
      }`}
    >
      {error || success}
    </p>
  );
}
