const { PrismaClient } = require('@prisma/client')
const crypto = require('crypto')

const prisma = new PrismaClient()

async function main() {
  console.log("Starting migration: hashing existing API keys...")
  const apiKeys = await prisma.apiKey.findMany({
    where: { keyHash: null }
  })

  console.log(`Found ${apiKeys.length} keys without a keyHash.`)

  let updated = 0
  for (const apiKey of apiKeys) {
    const hashedKey = crypto.createHash('sha256').update(apiKey.key).digest('hex')
    await prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { keyHash: hashedKey }
    })
    updated++
  }

  console.log(`Successfully migrated ${updated} API keys.`)
}

main()
  .catch((e) => {
    console.error("Error during migration:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
