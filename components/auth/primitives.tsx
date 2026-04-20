"use client";

import { Eye, EyeOff } from "lucide-react";

export function AuthBanner({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "error" | "success" | "info";
}) {
  const styles: Record<string, React.CSSProperties> = {
    error: {
      background: "var(--risk-high-bg)",
      color: "var(--risk-high)",
      border: "1px solid color-mix(in oklab, var(--risk-high) 25%, transparent)",
    },
    success: {
      background: "var(--risk-low-bg)",
      color: "var(--risk-low)",
      border: "1px solid color-mix(in oklab, var(--risk-low) 25%, transparent)",
    },
    info: {
      background: "var(--info-bg)",
      color: "var(--info)",
      border: "1px solid color-mix(in oklab, var(--info) 25%, transparent)",
    },
  };
  return (
    <div
      className="mb-4"
      style={{
        padding: "10px 14px",
        fontSize: 13.5,
        borderRadius: 4,
        ...styles[tone],
      }}
    >
      {children}
    </div>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label
      className="block"
      style={{
        fontSize: 12.5,
        fontWeight: 500,
        color: "var(--text)",
        letterSpacing: "-0.005em",
      }}
    >
      {children}
    </label>
  );
}

export function EditorialField({
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  required,
  autoComplete,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <div>
      <div className="mb-1.5">
        <FieldLabel>{label}</FieldLabel>
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        className="w-full auth-input"
        style={{
          padding: "10px 12px",
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)",
          borderRadius: 4,
          fontSize: 14.5,
          color: "var(--text)",
          transition: "border-color 140ms, box-shadow 140ms",
          outline: "none",
        }}
      />
    </div>
  );
}

export function PasswordInput({
  value,
  onChange,
  show,
  onToggleShow,
  placeholder,
  autoComplete,
}: {
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div className="relative">
      <input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        autoComplete={autoComplete}
        className="w-full auth-input"
        style={{
          padding: "10px 40px 10px 12px",
          background: "var(--bg-elev-2)",
          border: "1px solid var(--border)",
          borderRadius: 4,
          fontSize: 14.5,
          color: "var(--text)",
          transition: "border-color 140ms, box-shadow 140ms",
          outline: "none",
        }}
      />
      <button
        type="button"
        onClick={onToggleShow}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2"
        style={{ color: "var(--text-faint)" }}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function PrimaryButton({
  children,
  disabled,
  type = "button",
  onClick,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit";
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2 transition-colors mt-1"
      style={{
        padding: "12px 20px",
        background: "var(--primary-bg)",
        color: "var(--primary-fg)",
        borderRadius: 4,
        fontSize: 14.5,
        fontWeight: 500,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-7">
      <div className="flex-1" style={{ height: 1, background: "var(--border)" }} />
      <span
        className="font-mono uppercase"
        style={{
          fontSize: 11,
          letterSpacing: "0.16em",
          color: "var(--text-faint)",
        }}
      >
        {label}
      </span>
      <div className="flex-1" style={{ height: 1, background: "var(--border)" }} />
    </div>
  );
}

export function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className="w-full flex items-center justify-center gap-2 transition-colors"
      style={{
        padding: "12px 20px",
        background: "transparent",
        color: "var(--text)",
        border: "1px solid var(--border-strong)",
        borderRadius: 4,
        fontSize: 14.5,
        fontWeight: 500,
      }}
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
