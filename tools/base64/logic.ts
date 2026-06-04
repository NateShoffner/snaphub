export type Direction = "encode" | "decode";
export type Variant = "standard" | "url-safe";

export interface ConvertResult {
  output: string;
  error?: string;
}

export function convertBase64(input: string, direction: Direction, variant: Variant): ConvertResult {
  if (!input) return { output: "" };

  if (direction === "encode") {
    try {
      const bytes = new TextEncoder().encode(input);
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      let encoded = btoa(binary);
      if (variant === "url-safe") {
        encoded = encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
      }
      return { output: encoded };
    } catch {
      return { output: "", error: "Failed to encode input." };
    }
  } else {
    try {
      let b64 = input.trim();
      if (variant === "url-safe") {
        b64 = b64.replace(/-/g, "+").replace(/_/g, "/");
      }
      // Restore padding regardless of variant
      while (b64.length % 4) b64 += "=";
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return { output: new TextDecoder().decode(bytes) };
    } catch {
      return { output: "", error: "Invalid base64 — check that the input is properly encoded." };
    }
  }
}
