import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { siteSettingsSchema } from "@/lib/validation";
import { updateSiteSettings } from "@/lib/admin.functions";
import { useMyRoles } from "@/lib/admin-hooks";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: Settings });

const fields = [
  { k: "site_title", label: "Site title", ph: "" },
  { k: "site_description", label: "Site description", ph: "" },
  { k: "contact_recipient_email", label: "Contact recipient email", ph: "info@mentamark.com" },
  { k: "gtm_id", label: "Google Tag Manager ID", ph: "GTM-XXXXXXX" },
  { k: "ga4_id", label: "Google Analytics 4 ID", ph: "G-XXXXXXXXXX" },
  { k: "meta_pixel_id", label: "Meta Pixel ID", ph: "123456789012345" },
  { k: "google_verification", label: "Google site verification code", ph: "" },
  { k: "bing_verification", label: "Bing Webmaster verification code", ph: "" },
  {
    k: "google_maps_embed_url",
    label: "Google Maps embed URL",
    ph: "https://www.google.com/maps/embed?pb=…",
  },
] as const;

function Settings() {
  const qc = useQueryClient();
  const { data: roles } = useMyRoles();
  const isSuper = roles?.includes("super_admin");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data;
    },
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = siteSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const res = await updateSiteSettings({ data: raw });
      if (!res.ok) toast.error(res.error);
      else {
        toast.success("Settings saved — live on the next page load");
        qc.invalidateQueries({ queryKey: ["admin-settings"] });
      }
    } catch {
      toast.error("Could not save settings");
    } finally {
      setSaving(false);
    }
  }

  if (isLoading || !data) return <p className="text-muted-foreground">Loading…</p>;
  return (
    <div className="max-w-2xl">
      <h1 className="display text-4xl">SEO & Tracking</h1>
      {!isSuper && (
        <p className="mt-s2 text-sm text-muted-foreground">
          Only super admins can change these settings.
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-s4 space-y-s2" noValidate>
        <fieldset disabled={!isSuper || saving} className="space-y-s2">
          {fields.map((f) => (
            <div key={f.k}>
              <label htmlFor={f.k} className="eyebrow mb-2 block text-muted-foreground">
                {f.label}
              </label>
              <input
                id={f.k}
                name={f.k}
                className="field"
                placeholder={f.ph}
                defaultValue={(data[f.k] as string | null) ?? ""}
                aria-invalid={!!errors[f.k]}
              />
              {errors[f.k] && <p className="mt-1 text-sm text-destructive">{errors[f.k]}</p>}
            </div>
          ))}
        </fieldset>
        <p className="text-xs text-muted-foreground">
          Only IDs are accepted — scripts are never pasted. The site loads the official tags from
          these IDs.
        </p>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!isSuper || saving}
          aria-busy={saving}
        >
          {saving ? "Saving…" : "Save settings"}
        </button>
      </form>
    </div>
  );
}
