import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { PublicNav } from "@/components/PublicNav";
import { PublicFooter } from "@/components/PublicFooter";
import { SubjectIndexGrid, useSubjectIndex } from "@/components/SubjectIndex";
import NotFound from "./NotFound";

/** /appar – every subject page with its grades, the same page the server renders for search engines. */
export default function AppsBySubject() {
  const { data, isLoading, error } = useSubjectIndex();
  if (error) return <NotFound />;
  return (
    <div className="min-h-screen bg-background">
      {data && <SEO title={data.title} description={data.description} url={data.path} />}
      <PublicNav variant="solid" />
      <div className="container mx-auto px-4 py-10">
        {isLoading || !data ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-4 w-full max-w-2xl" />
          </div>
        ) : (
          <>
            <h1 className="text-3xl md:text-4xl font-heading font-black">{data.title}</h1>
            <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{data.intro}</p>
            <div className="mt-8"><SubjectIndexGrid data={data} intros /></div>
            <p className="mt-8 text-sm text-muted-foreground">
              <Link to="/apps" className="font-medium text-primary underline-offset-4 hover:underline">Alla appar</Link>
              {" · "}
              <Link to="/vad-ska-man-kunna" className="font-medium text-primary underline-offset-4 hover:underline">Vad ska man kunna i varje årskurs?</Link>
            </p>
          </>
        )}
      </div>
      <PublicFooter />
    </div>
  );
}
