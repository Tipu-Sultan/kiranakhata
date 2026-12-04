/** Keep editable decimal strings (including `0.` and `1.`) intact while typing. */
export function sanitizeNumericInput(value, { maxDecimals = 2, allowNegative = false } = {}) {
  let raw = String(value ?? "").replace(/,/g, "");
  const sign = allowNegative && raw.startsWith("-") ? "-" : "";
  raw = raw.replace(/-/g, "");
  let out = "";
  let dotSeen = false;
  for (const char of raw) {
    if (char >= "0" && char <= "9") {
      const decimals = dotSeen ? out.split(".")[1]?.length ?? 0 : 0;
      if (!dotSeen || decimals < maxDecimals) out += char;
    } else if (char === "." && maxDecimals > 0 && !dotSeen) {
      dotSeen = true;
      out += ".";
    }
  }
  return sign + out;
}
export function validateNumericInput(value, options = {}) {
  const sanitized = sanitizeNumericInput(value, options);
  return { value: sanitized, valid: sanitized === String(value ?? "").replace(/,/g, ""), complete: sanitized !== "" && sanitized !== "-" && !sanitized.endsWith(".") };
}
export function parseNumeric(value, fallback = 0) {
  if (value === "" || value === null || value === undefined || value === "." || value === "-" || value === "-.") return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
export function formatDecimalInput(rawValue, maxDecimals = 2) { return sanitizeNumericInput(rawValue, { maxDecimals }); }
