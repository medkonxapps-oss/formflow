import { logger } from "@/lib/logger"
import crypto from 'crypto'

// The encryption key should be 32 bytes (256 bits)
const IV_LENGTH = 16

function getEncryptionKey() {
  const key = process.env.ENCRYPTION_KEY
  if (!key && process.env.NODE_ENV === "production") {
    throw new Error("ENCRYPTION_KEY is required in production")
  }
  return (key || "development_secret_key_only").padEnd(32, "0").slice(0, 32)
}

export function encrypt(text: string): string {
  try {
    const iv = crypto.randomBytes(IV_LENGTH)
    const cipher = crypto.createCipheriv('aes-256-gcm', Buffer.from(getEncryptionKey()), iv)
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    const authTag = cipher.getAuthTag().toString('hex')
    return `${iv.toString('hex')}:${authTag}:${encrypted}`
  } catch (error) {
    logger.error("Encryption failed", error)
    throw new Error("Encryption failed")
  }
}

export function decrypt(text: string): string {
  if (!text) return text
  if (!text.includes(':')) return text // Handle unencrypted legacy data gracefully if needed
  
  try {
    const parts = text.split(':')
    if (parts.length !== 3) return text // Probably not our encrypted format

    const iv = Buffer.from(parts[0], 'hex')
    const authTag = Buffer.from(parts[1], 'hex')
    const encryptedText = Buffer.from(parts[2], 'hex')
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', Buffer.from(getEncryptionKey()), iv)
    decipher.setAuthTag(authTag)
    
    let decrypted = decipher.update(encryptedText, undefined, 'utf8')
    decrypted += decipher.final('utf8')
    
    return decrypted
  } catch (error) {
    logger.error("Decryption failed", error)
    return "{}" // Fallback for invalid decryption
  }
}
