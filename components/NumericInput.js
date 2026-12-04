"use client";
import { useRef } from "react";
import { sanitizeNumericInput } from "@/lib/inputValidator";
export default function NumericInput({ value, onChange, maxDecimals = 2, allowNegative = false, integer = false, className = "field", ...props }) {
  const options = { maxDecimals: integer ? 0 : maxDecimals, allowNegative };
  const inputRef = useRef(null);
  return <input ref={inputRef} {...props} type="text" inputMode={integer ? "numeric" : "decimal"} autoComplete="off" className={className} value={value ?? ""}
    onChange={e => onChange?.(sanitizeNumericInput(e.target.value, options))}
    onPaste={e => { e.preventDefault(); const pasted = e.clipboardData.getData("text"); const el=inputRef.current; const start=el?.selectionStart??String(value??"").length; const end=el?.selectionEnd??start; const next=String(value??"").slice(0,start)+pasted+String(value??"").slice(end); onChange?.(sanitizeNumericInput(next, options)); }} />;
}
