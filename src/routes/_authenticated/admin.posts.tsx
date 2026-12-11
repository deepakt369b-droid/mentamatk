import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { slugify } from "@/lib/validation";
import { uploadMedia } from "@/lib/admin-hooks";

type Post = Database["public"]["Tables"]["posts"]["Row"];

export const Route = createFileRoute("/_authenticated/admin/posts")({ component: PostsAdmin });

const postSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(80),
  excerpt: z.string().trim().max(400),
  body: z.string().max(50000),
  seo_title: z.string().trim().max(70),
  seo_description: z.string().trim().max(170),
  status: z.enum(["draft", "published"]),
});

function PostsAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Post | "new" | null>(null);
  const {
    data: posts,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Post deleted");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (editing)
    return <PostEditor post={editing === "new" ? null : editing} onDone={() => setEditing(null)} />;

  return (
    <div>
      <div className="flex items-end justify-between gap-s2">
        <h1 className="display text-4xl">Blogs</h1>
        <button className="btn btn-primary" onClick={() => setEditing("new")}>
          New post
        </button>
      </div>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      {error && <p className="mt-s4 text-destructive">Could not load posts.</p>}
      {posts && posts.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">No posts yet.</p>
      )}
      <ul className="mt-s4">
        {posts?.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-2 border-t py-s2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-lg">{p.title}</p>
              <p className="text-sm text-muted-foreground">
                /{p.slug} ·{" "}
                <span className={p.status === "published" ? "text-primary" : ""}>{p.status}</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-outline min-h-10" onClick={() => setEditing(p)}>
                Edit
              </button>
              <button
                className="btn btn-outline min-h-10"
                disabled={del.isPending}
                onClick={() => {
                  if (confirm(`Delete "${p.title}"?`)) del.mutate(p.id);
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PostEditor({ post, onDone }: { post: Post | null; onDone: () => void }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [cover, setCover] = useState<string | null>(post?.cover_url ?? null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      setCover(await uploadMedia(file, "posts"));
      toast.success("Image uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = postSchema.safeParse({ ...f, title, slug });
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
    const v = parsed.data;
    const { data: u } = await supabase.auth.getUser();
    const row = {
      ...v,
      seo_title: v.seo_title || null,
      seo_description: v.seo_description || null,
      cover_url: cover,
      published_at:
        v.status === "published"
          ? (post?.published_at ?? new Date().toISOString())
          : (post?.published_at ?? null),
    };
    const res = post
      ? await supabase.from("posts").update(row).eq("id", post.id)
      : await supabase.from("posts").insert({ ...row, author_id: u.user?.id ?? null });
    setSaving(false);
    if (res.error) {
      toast.error(res.error.code === "23505" ? "That slug is already used." : res.error.message);
      return;
    }
    toast.success("Post saved");
    qc.invalidateQueries({ queryKey: ["admin-posts"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
    onDone();
  }

  const err = (k: string) =>
    errors[k] && <p className="mt-1 text-sm text-destructive">{errors[k]}</p>;
  const label = "eyebrow mb-2 block text-muted-foreground";

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-s3" noValidate>
      <div className="flex items-end justify-between">
        <h1 className="display text-4xl">{post ? "Edit post" : "New post"}</h1>
        <button type="button" className="link-underline text-sm" onClick={onDone}>
          Cancel
        </button>
      </div>
      <div>
        <label className={label} htmlFor="title">
          Title
        </label>
        <input
          id="title"
          className="field"
          value={title}
          aria-invalid={!!errors["title"]}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!post) setSlug(slugify(e.target.value));
          }}
        />
        {err("title")}
      </div>
      <div>
        <label className={label} htmlFor="slug">
          Slug
        </label>
        <input
          id="slug"
          className="field"
          value={slug}
          aria-invalid={!!errors["slug"]}
          onChange={(e) => setSlug(e.target.value)}
        />
        {err("slug")}
      </div>
      <div>
        <label className={label} htmlFor="excerpt">
          Excerpt
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          className="field"
          defaultValue={post?.excerpt ?? ""}
        />
        {err("excerpt")}
      </div>
      <div>
        <p className={label}>Cover image</p>
        {cover && (
          <img
            src={cover}
            alt=""
            className="mb-2 aspect-[16/9] w-full max-w-md rounded-sm object-cover"
          />
        )}
        <div className="flex gap-2">
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => onUpload(e.target.files?.[0])}
            className="text-sm"
            aria-label="Upload cover image"
          />
          {cover && (
            <button
              type="button"
              className="btn btn-outline min-h-10"
              onClick={() => setCover(null)}
            >
              Remove
            </button>
          )}
        </div>
        {uploading && <p className="mt-1 text-sm text-muted-foreground">Uploading…</p>}
      </div>
      <div>
        <label className={label} htmlFor="body">
          Body
        </label>
        <p className="mb-2 text-xs text-muted-foreground">
          Separate paragraphs with a blank line. Use "## " for headings and "- " for list items.
        </p>
        <textarea
          id="body"
          name="body"
          rows={16}
          className="field font-mono text-sm"
          defaultValue={post?.body ?? ""}
        />
        {err("body")}
      </div>
      <div className="grid gap-s2 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="seo_title">
            SEO title (≤70)
          </label>
          <input
            id="seo_title"
            name="seo_title"
            className="field"
            defaultValue={post?.seo_title ?? ""}
          />
          {err("seo_title")}
        </div>
        <div>
          <label className={label} htmlFor="seo_description">
            SEO description (≤170)
          </label>
          <input
            id="seo_description"
            name="seo_description"
            className="field"
            defaultValue={post?.seo_description ?? ""}
          />
          {err("seo_description")}
        </div>
      </div>
      <div>
        <label className={label} htmlFor="status">
          Status
        </label>
        <select id="status" name="status" className="field" defaultValue={post?.status ?? "draft"}>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>
      <button
        type="submit"
        className="btn btn-primary"
        disabled={saving || uploading}
        aria-busy={saving}
      >
        {saving ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
