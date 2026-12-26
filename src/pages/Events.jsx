import { useQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, ExternalLink } from "lucide-react";
import { supabase } from "@/api/supabaseClient";
import PageHeader from "@/components/PageHeader";
import { WHATSAPP } from "@/lib/brand";

const fmt = (d) => new Date(d).toLocaleString("en-KE", { weekday: "short", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });

// Events are added by the Berille team in the dashboard.
export default function Events() {
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events-public"],
    queryFn: async () => {
      if (!supabase) return [];
      const { data } = await supabase.from("events").select("*").eq("published", true).gte("starts_at", new Date(Date.now() - 864e5).toISOString()).order("starts_at");
      return data || [];
    },
  });
  return (
    <div className="bg-[#FAF7F2]">
      <PageHeader kicker="Events" title="Upcoming events" text="Book launches, readings, conferences and church events with Berille." image="/merch/giftbag-2.webp" />
      <section className="mx-auto max-w-[1000px] px-5 lg:px-10 py-16">
        {isLoading ? <p className="text-foreground/60">Loading…</p> : events.length === 0 ? (
          <div className="bg-white border border-[#ece6da] p-10 text-center">
            <h2 className="font-heading text-3xl text-primary font-semibold">No upcoming events right now</h2>
            <p className="mt-2 text-foreground/65">Check back soon, or <a href={WHATSAPP} target="_blank" rel="noreferrer" className="underline">message us</a> to have Berille at your event.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((e) => (
              <article key={e.id} className="bg-white border border-[#ece6da] p-7 grid sm:grid-cols-[120px_1fr] gap-6">
                <div className="bg-primary text-white text-center py-4">
                  <div className="text-[11px] uppercase tracking-[0.2em] text-accent">{new Date(e.starts_at).toLocaleString("en-KE", { month: "short" })}</div>
                  <div className="font-heading text-5xl leading-none mt-1">{new Date(e.starts_at).getDate()}</div>
                </div>
                <div>
                  <h2 className="text-2xl font-medium text-primary">{e.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-foreground/65">
                    <span className="inline-flex items-center gap-1.5"><CalendarDays className="w-4 h-4" />{fmt(e.starts_at)}</span>
                    {e.venue && <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" />{e.venue}</span>}
                  </div>
                  {e.description && <p className="mt-3 text-foreground/75 whitespace-pre-line">{e.description}</p>}
                  {e.link && /^https?:\/\//.test(e.link) && <a href={e.link} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-2">More details <ExternalLink className="w-3.5 h-3.5" /></a>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
