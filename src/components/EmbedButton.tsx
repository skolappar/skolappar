import { useState } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { embedCode } from '../../server/content/embed.mjs';

/** "Bädda in": the code a teacher pastes into the school's page or blog (server/content/embed.mjs). */
export function EmbedButton({ app, siteUrl }: { app: { id: string; slug?: string | null; title: string }; siteUrl: string }) {
  const [copied, setCopied] = useState(false);
  const code = embedCode(app, siteUrl || window.location.origin);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success('Koden är kopierad – klistra in den på skolans sida');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Kunde inte kopiera – markera koden och kopiera den själv');
    }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm" className="gap-2"><Code2 className="w-4 h-4" /> Bädda in</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Lägg {app.title} på er egen sida</DialogTitle>
          <DialogDescription>
            Klistra in koden på skolans webbplats, i lärplattformen eller i en blogg. Eleverna spelar direkt där – gratis, utan inloggning och utan reklam.
            Appen laddas först när någon trycker på Spela.
          </DialogDescription>
        </DialogHeader>
        <textarea
          readOnly
          value={code}
          rows={6}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Koden att klistra in"
          className="w-full rounded-lg border bg-muted p-3 font-mono text-xs"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={copy} className="gap-2">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Kopiera koden
          </Button>
          <p className="text-xs text-muted-foreground">Fungerar där man kan lägga in HTML, till exempel WordPress, Google Sites och de flesta lärplattformar.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
