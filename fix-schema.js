const fs = require('fs');
let text = fs.readFileSync('prisma/schema.prisma');
// The file is corrupted with UTF-16 LE at the end. We will read it as utf-8, but replace everything after line 297.
let textStr = text.toString('utf8');
const lines = textStr.split('\n');
const goodLines = lines.slice(0, 298); // keeping up to line 297

const append = `
// ─── Webhooks ──────────────────────────────────────────────────────

model Webhook {
  id          String   @id @default(cuid())
  tenantId    String
  name        String
  url         String
  secret      String   // For signing payload (HMAC SHA-256)
  active      Boolean  @default(true)
  events      Json     @default("[]") // Events to subscribe to
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  tenant     Tenant            @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  deliveries WebhookDelivery[]
}

model WebhookDelivery {
  id           String   @id @default(cuid())
  webhookId    String
  event        String
  url          String
  requestBody  Json
  responseBody String?  @db.Text
  statusCode   Int?
  success      Boolean
  duration     Int      // milliseconds
  createdAt    DateTime @default(now())

  webhook      Webhook  @relation(fields: [webhookId], references: [id], onDelete: Cascade)
}
`;

fs.writeFileSync('prisma/schema.prisma', goodLines.join('\n') + append);
console.log('Fixed schema.prisma');
