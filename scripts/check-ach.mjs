import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const [user] = await p.user.findMany({ where: { isSynthetic: false } });
const achs = await p.userAchievement.findMany({ where: { userId: user.id }, include: { achievement: true } });
console.log("unlocked:", achs.map(a => `${a.achievementId}(${a.achievement.tier},+${a.achievement.xp}xp)`).join(", ") || "none");
const ledger = await p.xpLedger.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'asc' } });
console.log("ledger:", ledger.map(l => `${l.idemKey}:+${l.amount}`).join(" | "));
console.log("user xp:", user.xp);
await p.$disconnect();
