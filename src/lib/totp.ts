import crypto from "crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(encoded: string): Buffer {
  let bits = 0;
  let value = 0;
  let index = 0;
  const decoded = Buffer.alloc(Math.ceil((encoded.length * 5) / 8));
  
  for (let i = 0; i < encoded.length; i++) {
    const val = BASE32_ALPHABET.indexOf(encoded[i].toUpperCase());
    if (val === -1) continue;
    value = (value << 5) | val;
    bits += 5;
    if (bits >= 8) {
      decoded[index++] = (value >>> (bits - 8)) & 255;
      bits -= 8;
    }
  }
  return decoded.subarray(0, index);
}

function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

/**
 * Generates a TOTP Base32 Secret
 */
export function generateTOTPSecret(length = 20): string {
  return base32Encode(crypto.randomBytes(length));
}

/**
 * Generates the expected 6-digit TOTP code for a given secret and counter
 */
function generateHOTP(secret: Buffer, counter: number): string {
  const buffer = Buffer.alloc(8);
  for (let i = 7; i >= 0; i--) {
    buffer[i] = counter & 0xff;
    counter = counter >> 8;
  }
  
  const hmac = crypto.createHmac("sha1", secret);
  hmac.update(buffer);
  const digest = hmac.digest();
  
  const offset = digest[digest.length - 1] & 0xf;
  const code = (
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff)
  ) % 1000000;
  
  return code.toString().padStart(6, "0");
}

/**
 * Verifies a 6-digit code against the Base32 Secret
 */
export function verifyTOTP(token: string, secretStr: string, window = 1): boolean {
  if (!token || token.length !== 6) return false;
  
  const secret = base32Decode(secretStr);
  const timeStep = 30; // standard 30 seconds
  const counter = Math.floor(Date.now() / 1000 / timeStep);
  
  for (let i = -window; i <= window; i++) {
    const generated = generateHOTP(secret, counter + i);
    if (generated === token) {
      return true;
    }
  }
  
  return false;
}

/**
 * Helper to generate the otpauth:// URI for QR codes
 */
export function getTOTPAuthUri(secret: string, accountName: string, issuer = "FormFlow"): string {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(
    accountName
  )}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;
}
