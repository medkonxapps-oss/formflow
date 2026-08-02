import { PrismaClient } from "@prisma/client"
import crypto from "crypto"

const prisma = new PrismaClient()

async function main() {
  // Only process keys that haven't been hashed yet
  const keys = await prisma.apiKey.findMany({
    where: { keyHash: null } 
  })

  console.log(`Found ${keys.length} keys to backfill.`)

  for (const k of keys) {
    // Generate SHA-256 hash
    // Adjust this logic if you are using bcrypt or a different hashing method in your actual app!
    const hash = crypto.createHash("sha256").update(k.key).digest("hex")
    
    await prisma.apiKey.update({
      where: { id: k.id },
      data: { keyHash: hash }
    })
    console.log(`Updated key ${k.id}`)
  }
  
  console.log("Backfill complete!")
}

main().catch(console.error).finally(() => prisma.$disconnect())
