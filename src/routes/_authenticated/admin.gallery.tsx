import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadMedia } from "@/lib/admin-hooks";

export const Route = createFileRoute("/_authenticated/admin/gallery")({ component: GalleryAdmin });

function GalleryAdmin() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-gallery"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-gallery"] });
    qc.invalidateQueries({ queryKey: ["gallery"] });
  };
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("gallery_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Image removed");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("file") as File | null;
    if (!file || !file.size) {
      toast.error("Choose an image");
      return;
    }
    setBusy(true);
    try {
      const url = await uploadMedia(file, "gallery");
      const caption = String(f.get("caption") ?? "").slice(0, 200);
      const alt = String(f.get("alt") ?? "").slice(0, 200);
      const { error } = await supabase
        .from("gallery_items")
        .insert({ image_url: url, caption, alt, sort_order: Number(f.get("sort_order") || 0) });
      if (error) throw error;
      toast.success("Image added");
      form.reset();
      refresh();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const label = "eyebrow mb-2 block text-muted-foreground";
  return (
    <div>
      <h1 className="display text-4xl">Gallery</h1>
      <form
        onSubmit={onSubmit}
        className="mt-s4 grid max-w-3xl gap-s2 border-t pt-s3 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <label className={label} htmlFor="file">
            Image
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept="image/*"
            disabled={busy}
            className="text-sm"
          />
        </div>
        <div>
          <label className={label} htmlFor="caption">
            Caption
          </label>
          <input id="caption" name="caption" className="field" disabled={busy} />
        </div>
        <div>
          <label className={label} htmlFor="alt">
            Alt text (accessibility)
          </label>
          <input id="alt" name="alt" className="field" disabled={busy} />
        </div>
        <div>
          <label className={label} htmlFor="sort_order">
            Order
          </label>
          <input
            id="sort_order"
            name="sort_order"
            type="number"
            defaultValue={0}
            className="field"
            disabled={busy}
          />
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn btn-primary" disabled={busy} aria-busy={busy}>
            {busy ? "Uploading…" : "Add image"}
          </button>
        </div>
      </form>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      <ul className="mt-s5 grid gap-s3 sm:grid-cols-2 lg:grid-cols-4">
        {data?.map((g) => (
          <li key={g.id}>
            <img
              src={g.image_url}
              alt={g.alt}
              className="aspect-[4/3] w-full rounded-sm object-cover"
            />
            <p className="mt-1 truncate text-sm">{g.caption || "—"}</p>
            <button
              className="link-underline text-sm text-destructive"
              disabled={del.isPending}
              onClick={() => {
                if (confirm("Remove this image?")) del.mutate(g.id);
              }}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
