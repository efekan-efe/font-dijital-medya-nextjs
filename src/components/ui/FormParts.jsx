"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { HONEYPOT_FIELD, KVKK_FIELD } from "@/lib/forms";

// Formun açılmasından gönderime kadar geçen süreyi ölçer (bot tespiti için sunucuya gönderilir)
export function useFormTimer() {
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  return () => (startedAt.current ? Date.now() - startedAt.current : 0);
}

// İlk hatalı alana odaklan
export function focusFirstError(form, errors) {
  const first = Object.keys(errors)[0];
  const field = first && form?.elements?.namedItem(first);
  if (field && typeof field.focus === "function") field.focus();
}

// Botların doldurduğu, insanların görmediği tuzak alan
export function HoneypotField() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden">
      <label>
        Firma
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-red-600">
      {message}
    </p>
  );
}

export function KvkkConsent({ idPrefix, error, className = "", textClassName = "text-sm text-primaryBlack" }) {
  const inputId = `${idPrefix}-kvkk`;
  const errorId = `${inputId}-error`;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className="flex items-start gap-2">
        <input
          id={inputId}
          name={KVKK_FIELD}
          type="checkbox"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 w-5 h-5 shrink-0 cursor-pointer accent-primaryColor"
        />
        <label htmlFor={inputId} className={`cursor-pointer leading-snug ${textClassName}`}>
          <Link href="/kvkk" target="_blank" rel="noopener" className="text-primaryColor font-medium underline underline-offset-2">
            KVKK Aydınlatma Metni
          </Link>
          &apos;ni okudum, iletişim amacıyla kişisel verilerimin işlenmesini kabul ediyorum.
        </label>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
