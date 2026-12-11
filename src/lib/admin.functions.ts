import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { siteSettingsSchema } from "./validation";

/** Server-validated settings update; RLS restricts the write to super admins. */
export const updateSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => siteSettingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("site_settings")
      .update(data)
      .eq("id", 1)
      .select("id")
      .maybeSingle();
    if (error || !row)
      return { ok: false as const, error: "Only a super admin can change these settings." };
    return { ok: true as const };
  });
