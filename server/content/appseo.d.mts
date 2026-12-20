// Types for appseo.mjs, used by src/pages/AppDetail.tsx.
interface SeoApp {
  title: string;
  description?: string | null;
  long_description?: string | null;
  creator_name?: string | null;
  profile?: { display_name?: string | null } | null;
  categories?: { type: string; slug: string; name: string }[];
  curriculum?: { subject_name: string; stage: string; area: string }[] | null;
}
export const TITLE_MAX: number;
export function appSeoTitle(app: SeoApp): string;
export function appSeoDescription(app: SeoApp): string;
export function appAbout(app: SeoApp): string[];
export function appLandingPath(app: SeoApp): string | null;
export function appLaroplanPath(app: SeoApp): { path: string; subject: string; grade: string } | null;
