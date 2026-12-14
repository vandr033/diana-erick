import Image from "next/image";
import Link from "next/link";
import { getEvents, getSettings } from "@/src/db/queries";

const inspirationByEvent = {
  viernes: {
    shape: "square",
    looks: [
      {
        label: "Para ellas",
        src: "/images/dress codes/Women’s Maxi Dress Lookbook Collage.png",
        alt: "Ideas de vestidos maxi con estampados y colores vivos.",
      },
      {
        label: "Para ellos",
        src: "/images/dress codes/Luxury Linen Resort Menswear.png",
        alt: "Ideas de conjuntos de lino ligeros en tonos claros y alegres.",
      },
    ],
  },
  sabado: {
    shape: "landscape",
    looks: [
      {
        label: "Para ellas",
        src: "/images/dress codes/Couture Gown Editorial Grid.png",
        alt: "Ideas de vestidos largos de gala en distintos tonos y estilos.",
      },
      {
        label: "Para ellos",
        src: "/images/dress codes/Sunglasses and Suits_ A Wedding Style Grid.png",
        alt: "Ideas de trajes para una boda en tonos oscuros y neutros.",
      },
    ],
  },
  domingo: {
    shape: "landscape",
    looks: [
      {
        label: "Para ellas",
        src: "/images/dress codes/Resort Swimwear Editorial Grid.png",
        alt: "Ideas de trajes de baño con salidas de playa y túnicas ligeras.",
      },
      {
        label: "Para ellos",
        src: "/images/dress codes/Resort Menswear Runway Grid.png",
        alt: "Looks masculinos de resort con camisas ligeras y pantalones cortos.",
      },
    ],
  },
} as const;

function formatEventDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("es-BO", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}

export async function DressInspirationGuide({ invitationPath }: { invitationPath: string }) {
  const [events, settings] = await Promise.all([getEvents(true), getSettings()]);
  const days = events.flatMap((event) => {
    const inspiration = inspirationByEvent[event.slug as keyof typeof inspirationByEvent];
    return inspiration ? [{ event, inspiration }] : [];
  });

  return (
    <main className="rsvp-section wedding-guide-page wedding-guide-page--dress" aria-labelledby="dress-guide-title">
      <div className="dress-guide">
        <header className="dress-guide__header">
          <p className="eyebrow">Diana &amp; Erick · Santa Cruz</p>
          <h1 id="dress-guide-title">Inspiración de vestimenta</h1>
          <p>Ideas para elegir qué llevar a cada celebración.</p>
          <Image className="dress-guide__flower" src="/images/hero-flower-placeholder.png" alt="" aria-hidden="true" width={280} height={294} />
        </header>

        <p className="dress-guide__route-label">
          <span>Ruta de celebraciones</span>
          <span>{String(days.length).padStart(2, "0")} paradas · Santa Cruz</span>
        </p>

        <ol className="dress-guide__route">
          {days.map(({ event, inspiration }, index) => (
            <li className="dress-guide__stop" key={event.slug} aria-labelledby={`dress-guide-${event.slug}`}>
              <span className="dress-guide__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <div className="dress-guide__stop-info">
                <p className="dress-guide__date">{formatEventDate(event.date)}</p>
                <h2 id={`dress-guide-${event.slug}`}>{event.title}</h2>
                <p className="dress-guide__subtitle">{event.subtitle}</p>
                <div className="dress-guide__code">
                  <p className="dress-guide__code-label">{event.dressCodeTitle || "Vestimenta"}</p>
                  {event.dressCodeDescription && <p className="dress-guide__code-value">{event.dressCodeDescription}</p>}
                  {event.additionalNote && <p className="dress-guide__note">{event.additionalNote}</p>}
                </div>
              </div>

              <div className={`dress-guide__looks dress-guide__looks--${inspiration.shape}`}>
                {inspiration.looks.map((look) => (
                  <figure className="dress-guide__look" key={look.src}>
                    <a className="dress-guide__look-link" href={look.src} target="_blank" rel="noreferrer" aria-label={`Ampliar inspiración ${event.title} · ${look.label}`}>
                      <Image src={look.src} alt={look.alt} fill sizes="(max-width: 720px) 80vw, (max-width: 1080px) 35vw, 400px" />
                      <span aria-hidden="true">Ampliar ↗</span>
                    </a>
                    <figcaption>{look.label}</figcaption>
                  </figure>
                ))}
              </div>
            </li>
          ))}
        </ol>

        <section className="dress-guide__contact" aria-label="Contacto">
          <p>Cualquier duda, escribirle a Diana.</p>
          {settings.dianaContactUrl && <a href={settings.dianaContactUrl} target="_blank" rel="noreferrer">Escribirle a Diana ↗</a>}
        </section>

        <footer className="dress-guide__footer">
          <p>Ideas de estilo para acompañar el código de cada evento.</p>
          <Link className="dress-guide__back" href={`${invitationPath}?confirmar=1#guia`}><span aria-hidden="true">←</span> Volver a la invitación</Link>
        </footer>
      </div>
    </main>
  );
}
