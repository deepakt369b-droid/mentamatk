import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/inquiries")({ component: Inquiries });

function Inquiries() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data;
    },
  });
  return (
    <div>
      <h1 className="display text-4xl">Inquiries</h1>
      {isLoading && <p className="mt-s4 text-muted-foreground">Loading…</p>}
      {error && <p className="mt-s4 text-destructive">Could not load inquiries.</p>}
      {data?.length === 0 && (
        <p className="mt-s4 border-t py-s3 text-muted-foreground">No inquiries yet.</p>
      )}
      <ul className="mt-s4">
        {data?.map((q) => (
          <li key={q.id}>
            <details className="border-t py-s2">
              <summary className="flex cursor-pointer list-none flex-col gap-1 sm:flex-row sm:justify-between">
                <span>
                  <span className="text-lg">{q.full_name}</span>
                  {q.company_name && (
                    <span className="text-muted-foreground"> · {q.company_name}</span>
                  )}
                </span>
                <span className="text-sm text-muted-foreground">
                  {format(new Date(q.created_at), "d MMM yyyy, HH:mm")} · {q.delivery_status}
                </span>
              </summary>
              <dl className="mt-s2 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted-foreground">Email</dt>
                <dd>
                  <a className="link-underline" href={`mailto:${q.email}`}>
                    {q.email}
                  </a>
                </dd>
                {q.phone && (
                  <>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd>{q.phone}</dd>
                  </>
                )}
                {q.sector && (
                  <>
                    <dt className="text-muted-foreground">Sector</dt>
                    <dd>{q.sector}</dd>
                  </>
                )}
                {q.service_interest && (
                  <>
                    <dt className="text-muted-foreground">Service</dt>
                    <dd>{q.service_interest}</dd>
                  </>
                )}
                <dt className="text-muted-foreground">Message</dt>
                <dd className="whitespace-pre-wrap">{q.message}</dd>
              </dl>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
