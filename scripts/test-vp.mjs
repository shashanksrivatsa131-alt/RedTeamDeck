import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const bugs = await p.bountyBug.findMany({ where: { programSlug: "vaultpay" }, select: { key: true, bugType: true, disposition: true, evidenceHint: true, endpoint: true } });
console.log(JSON.stringify(bugs, null, 1));
await p.$disconnect();
