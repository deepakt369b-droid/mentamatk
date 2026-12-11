import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { mediaProvider } from "@/lib/media";

export const Route = createFileRoute("/_authenticated/admin/team")({ component: TeamAdmin });

type TeamMember = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  photo_key: string | null;
  sort_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
};

const teamSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  role: z.string().trim().min(1, "Role is required").max(80),
  bio: z.string().max(5000),
  sort_order: z.coerce.number().default(0),
  published: z.boolean().default(false),
});

function TeamAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-team"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("team_members")
        .select("*")
        .order("sort_order")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as TeamMember[];
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("team_members").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Team member removed");
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-team"] });
    qc.invalidateQueries({ queryKey: ["team"] });
  };

  if (editing)
    return <TeamEditor member={editing === "new" ? null : editing} onDone={() => setEditing(null)} />;

  return (
    <div>
      <div className="flex items-end justify-between gap-s2">
        <h1 className="display text-4xl">Team</h1>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          New member
        </button>
      </div>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading...</p>}
      {!isLoading && data && data.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">No team members yet.</p>
      )}
      <ul className="mt-s4 divide-y">
        {data?.map((m) => (
          <li
            key={m.id}
            className="flex flex-col gap-2 border-t py-s2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              {m.photo_url ? (
                <img src={mediaProvider.url(m.photo_url)} alt={m.name} className="size-10 rounded-full object-cover" />
              ) : (
                <div className="size-10 rounded-full bg-muted" />
              )}
              <div>
                <p className="text-lg">{m.name}</p>
                <p className="text-sm text-muted-foreground">
                  {m.role} / {m.published ? "Published" : "Draft"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-outline min-h-10" onClick={() => setEditing(m)}>
                Edit
              </button>
              <button
                className="btn btn-outline min-h-10 text-destructive"
                disabled={del.isPending}
                onClick={() => {
                  if (confirm("Remove team member?")) del.mutate(m.id);
                }}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeamEditor({ member, onDone }: { member: TeamMember | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(member?.name ?? "");
  const [role, setRole] = useState(member?.role ?? "");
  const [bio, setBio] = useState(member?.bio ?? "");
  const [photoKey, setPhotoKey] = useState<string | null>(member?.photo_key ?? null);
  const [sortOrder, setSortOrder] = useState(member?.sort_order ?? 0);
  const [published, setPublished] = useState(member?.published ?? false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const label = "eyebrow mb-2 block text-muted-foreground";

  async function onPhotoUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const result = await mediaProvider.upload(file, "team");
      setPhotoKey(result.key);
      toast.success("Photo uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = teamSchema.safeParse({ name, role, bio, sort_order: sortOrder, published });
    if (!v.success) {
      const errs: Record<string, string> = {};
      v.error.issues.forEach((i) => {
        errs[String(i.path[0])] = i.message;
      });
      setErrors(errs);
      return;
    }
    setErrors({});
    setSaving(true);

    let res: { error?: unknown };
    if (member) {
      res = await supabase
        .from("team_members")
        .update({
          name: v.data.name,
          role: v.data.role,
          bio: v.data.bio,
          photo_url: photoKey ? mediaProvider.url(photoKey) : null,
          photo_key: photoKey,
          sort_order: v.data.sort_order,
          published: v.data.published,
        })
        .eq("id", member.id);
    } else {
      const { data: u } = await supabase.auth.getUser();
      res = await supabase.from("team_members").insert({
        name: v.data.name,
        role: v.data.role,
        bio: v.data.bio,
        photo_url: photoKey ? mediaProvider.url(photoKey) : null,
        photo_key: photoKey,
        sort_order: v.data.sort_order,
        published: v.data.published,
        author_id: u.user?.id ?? null,
      });
    }

    setSaving(false);
    if (res.error) {
      toast.error((res.error as Error).message);
      return;
    }
    toast.success("Team member saved");
    qc.invalidateQueries({ queryKey: ["admin-team"] });
    qc.invalidateQueries({ queryKey: ["team"] });
    onDone();
  }

  const err = (k: string) => errors[k] && <p className="mt-1 text-sm text-destructive">{errors[k]}</p>;

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-s3" noValidate>
      <div className="flex items-end justify-between">
        <h1 className="display text-4xl">{member ? "Edit team member" : "New team member"}</h1>
        <button type="button" className="link-underline text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>

      <div>
        <label className={label} htmlFor="name">Name</label>
        <input id="name" className="field" value={name} aria-invalid={!!errors.name} onChange={(e) => setName(e.target.value)} />
        {err("name")}
      </div>

      <div>
        <label className={label} htmlFor="role">Role</label>
        <input id="role" className="field" value={role} aria-invalid={!!errors.role} onChange={(e) => setRole(e.target.value)} />
        {err("role")}
      </div>

      <div>
        <label className={label} htmlFor="bio">Bio</label>
        <textarea id="bio" className="field" rows={6} value={bio} onChange={(e) => setBio(e.target.value)} />
        {err("bio")}
      </div>

      <div>
        <p className={label}>Photo</p>
        {photoKey && (
          <img src={mediaProvider.url(photoKey)} alt="" className="mb-2 aspect-square w-32 rounded-full object-cover" />
        )}
        <div className="flex gap-2">
          <input type="file" accept="image/*" disabled={uploading || saving} onChange={(e) => onPhotoUpload(e.target.files?.[0])} className="text-sm" />
          {photoKey && (
            <button type="button" className="btn btn-outline min-h-10" onClick={() => setPhotoKey(null)} disabled={saving}>
              Remove
            </button>
          )}
        </div>
        {uploading && <p className="mt-1 text-sm text-muted-foreground">Uploading...</p>}
      </div>

      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="sort_order">Sort order</label>
          <input id="sort_order" type="number" className="field" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <div className="flex items-center pt-6">
          <input
            id="published"
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            disabled={saving}
            className="mr-2 h-4 w-4"
          />
          <label htmlFor="published">Published</label>
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
        {saving ? "Saving..." : "Save member"}
      </button>
    </form>
  );
}
