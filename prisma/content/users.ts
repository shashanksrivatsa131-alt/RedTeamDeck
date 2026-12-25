/** Seed users: the shared operator profile plus synthetic leaderboard rivals.
 *  RedTeamDeck is login-free — a single shared operator identity is auto-provisioned. */
export const OPERATOR = {
  username: "operator",
  displayName: "operator",
  xp: 0,
};

export const RIVALS: { username: string; displayName: string; xp: number }[] = [
  { username: "nullbyte", displayName: "nullbyte", xp: 12450 },
  { username: "4rg0n4ut", displayName: "4rg0n4ut", xp: 10815 },
  { username: "segfault", displayName: "segfault", xp: 9420 },
  { username: "hexwitch", displayName: "hexwitch", xp: 8130 },
  { username: "phrynosoma", displayName: "phrynosoma", xp: 6890 },
  { username: "uvindex", displayName: "uvindex", xp: 5125 },
  { username: "quietwire", displayName: "quietwire", xp: 3960 },
  { username: "dz0", displayName: "dz0", xp: 2410 },
  { username: "kr4ken", displayName: "kr4ken", xp: 1275 },
];
