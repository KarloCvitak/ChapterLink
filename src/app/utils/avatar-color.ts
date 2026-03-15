const AVATAR_COLORS = [
  '#C0392B', // red
  '#16A085', // teal
  '#8E44AD', // purple
  '#2980B9', // blue
  '#D35400', // orange
  '#27AE60', // green
  '#2C3E50', // dark navy
  '#F39C12', // amber
];

export function getAvatarColor(username: string): string {
  if (!username) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}
