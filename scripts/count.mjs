import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const m = ['Path','Course','Lesson','Assessment','Exam','ExamQuestion','CtfChallenge','CtfMachine','BountyProgram','BountyBug','GauntletItem','WorkbenchTask','IntelCase','IntelQuiz','LabModule','User','XpLedger','VaptPhase','BountyPlaybook'];
const out = {};
for (const x of m) out[x] = await p[x].count();
console.log(JSON.stringify(out, null, 1));
await p.$disconnect();
