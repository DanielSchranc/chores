export enum Color {
  Red = "#ef4444",
  Orange = "#f97316",
  Yellow = "#eab308",
  Green = "#22c55e",
  Cyan = "#06b6d4",
  Blue = "#3b82f6",
  Purple = "#8b5cf6",
  Pink = "#ec4899",
}

export const COLORS = Object.values(Color) as string[];

export function stringToColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return COLORS[hash % COLORS.length] ?? Color.Blue;
}
