import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

// Version stamp — bump this any time the schema changes to force a fresh client
const SCHEMA_VERSION = "v8"

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    // Build-time fallback — will fail at runtime without DATABASE_URL
    return new PrismaClient() as InstanceType<typeof PrismaClient>
  }
  const pool = new Pool({ connectionString })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: undefined | { version: string; client: ReturnType<typeof createPrismaClient> }
}

// Bust the cache if the schema version changed (new models added, etc.)
if (
  process.env.NODE_ENV !== "production" &&
  globalThis.prismaGlobal?.version !== SCHEMA_VERSION
) {
  globalThis.prismaGlobal = undefined
}

const prisma =
  globalThis.prismaGlobal?.client ??
  (() => {
    const client = createPrismaClient()
    if (process.env.NODE_ENV !== "production") {
      globalThis.prismaGlobal = { version: SCHEMA_VERSION, client }
    }
    return client
  })()

export default prisma
