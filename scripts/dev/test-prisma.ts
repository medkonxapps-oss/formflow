import prisma from './src/lib/prisma';
console.log("KEYS:", Object.keys(prisma));
console.log("WorkspaceTransferToken defined:", !!prisma.workspaceTransferToken);
