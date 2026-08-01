import prisma from './src/lib/prisma'

async function main() {
  await prisma.account.deleteMany({})
  console.log("Cleared all linked OAuth accounts")
}

main()
  .catch(console.error)
  .finally(() => process.exit(0))
