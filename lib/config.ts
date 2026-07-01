export type DataMode = "local" | "supabase";

export function getDataMode(): DataMode {
  const value = process.env.NEXT_PUBLIC_USTA_DEFTERI_DATA_MODE;
  return value === "supabase" || value === "local" ? value : "local";
}
