// Types for embed.mjs, used by src/components/EmbedButton.tsx.
interface EmbedApp { id: string; slug?: string | null; title: string }
export const EMBED_HEIGHT: number;
export function embedPath(app: EmbedApp): string;
export function appPagePath(app: EmbedApp): string;
export function embedCode(app: EmbedApp, siteUrl: string): string;
