import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface SubjectIndexData {
  path: string;
  title: string;
  description: string;
  intro: string;
  subjects: {
    slug: string;
    path: string;
    title: string;
    intro: string;
    count: number;
    ages: { slug: string; path: string; title: string; count: number }[];
  }[];
}

/** The subject pages and their grades (GET /api/landing, server/landing.mjs landingIndex). */
export function useSubjectIndex() {
  return useQuery({ queryKey: ["landing-index"], queryFn: () => api.get<SubjectIndexData>("/api/landing"), staleTime: 5 * 60_000 });
}

/** A card per subject with links to its grades – on the start page and at /appar. */
export function SubjectIndexGrid({ data, intros = false }: { data: SubjectIndexData; intros?: boolean }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.subjects.map((s) => (
        <li key={s.slug} className="rounded-3xl bg-card/80 p-5 shadow-playful">
          <Link to={s.path} className="text-lg font-heading font-bold text-primary underline-offset-4 hover:underline">
            {s.title} <span className="text-sm font-normal text-muted-foreground">({s.count})</span>
          </Link>
          {intros && <p className="mt-2 text-sm text-muted-foreground">{s.intro}</p>}
          {s.ages.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {s.ages.map((g) => (
                <Link key={g.path} to={g.path} className="rounded-full border bg-card px-3 py-1 text-sm hover:bg-muted">
                  {g.title}
                </Link>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
