import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SiteSettings = Record<string, string>;

export function useSiteSettings() {
  const { data } = useQuery({
    queryKey: ["site-settings"],
    queryFn: async (): Promise<SiteSettings> => {
      const { data } = await supabase.from("site_settings").select("key,value");
      const map: SiteSettings = {};
      (data ?? []).forEach((r: any) => { map[r.key] = r.value ?? ""; });
      return map;
    },
    staleTime: 60_000,
  });
  return data ?? {};
}

export function s(map: SiteSettings, key: string, fallback = "") {
  const v = map[key];
  return v && v.length > 0 ? v : fallback;
}