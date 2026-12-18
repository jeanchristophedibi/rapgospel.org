import Link from "next/link";
import type { Event } from "@/data/home-data";
import { usePreferences } from "@/components/ui/preferences-provider";
import { ImageWithFallback } from "@/components/ui/image-with-fallback";

export function HomeEventsSection({ events }: { events: Event[] }) {
  const { locale } = usePreferences();
  const copy = locale === "fr"
    ? {
        title: "Événements a venir",
        subtitle: "Découvrez les événements de notre communauté",
        cta: "Voir tout",
        online: "En ligne",
      }
    : {
        title: "Upcoming Events",
        subtitle: "Discover events from our community",
        cta: "See All",
        online: "Online",
      };
  const eventDateFormatter = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <section className="px-4 sm:px-8 py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <div className="space-y-2 animate-[rg-card-rise_720ms_ease-out_both]">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-foreground">{copy.title}</h2>
            <p className="text-lg text-muted-foreground">{copy.subtitle}</p>
          </div>
          <Link href="/events" className="group animate-[rg-card-rise_820ms_ease-out_both] rounded-md border border-border px-5 py-2.5 text-sm text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-foreground hover:text-background">{copy.cta}</Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event, index) => (
            <div
              key={event.id}
              className="group"
              style={{ animation: `rg-card-rise 760ms ease-out ${index * 90}ms both` }}
            >
              <Link href={`/events/${event.slug}`}>
                <div className="relative h-full overflow-hidden rounded-[28px] border border-black/10 bg-secondary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-black/15 group-hover:shadow-[0_22px_44px_-34px_rgba(0,0,0,0.35)] dark:border-white/10 dark:group-hover:border-white/15 dark:group-hover:shadow-[0_24px_48px_-34px_rgba(0,0,0,0.7)]">
                  <div className="overflow-hidden">
                    <ImageWithFallback src={event.cover_url.medium} alt={event.title} width={600} height={300} className="h-48 w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]" />
                  </div>
                  <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/20 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-75" />
                  <div className="p-6">
                    {event.online && <span className="mb-3 inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300">{copy.online}</span>}
                    <h3 className="mb-2 line-clamp-2 text-xl font-bold text-foreground transition-colors duration-300 group-hover:text-foreground/85 dark:text-muted dark:group-hover:text-white">{event.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{event.description}</p>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <time>{eventDateFormatter.format(new Date(event.event_start))}</time>
                      {!event.online && (event.venue || event.city) && <span className="text-sm truncate ml-2">{event.venue || event.city}</span>}
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
