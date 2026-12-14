import { EventForm } from "@/src/components/admin/event-form";
import { getEvents } from "@/src/db/queries";

export default async function EventsPage() {
  const events = (await getEvents()).slice(0, 3);

  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Agenda</p>
          <h1>Eventos</h1>
          <p className="admin-subtitle">Edita los tres eventos del fin de semana; no se pueden agregar ni quitar. Los datos generales aparecen en ambas invitaciones, y el itinerario y transporte son para la invitación final.</p>
        </div>
      </div>

      <nav className="admin-section-nav" aria-label="Ir a un evento">
        {events.map((event) => <a href={`#evento-${event.slug}`} key={event.id}>{event.title}</a>)}
      </nav>

      <div className="admin-event-list">
        {events.map((event) => (
          <section className="admin-section admin-event-section" id={`evento-${event.slug}`} key={event.id} aria-labelledby={`evento-${event.slug}-titulo`}>
            <div className="admin-section-heading">
              <div>
                <p className="admin-eyebrow">{event.slug}</p>
                <h2 id={`evento-${event.slug}-titulo`}>{event.title}</h2>
              </div>
              <span className={`status-badge ${event.isActive ? "status-badge--yes" : "status-badge--no"}`}>{event.isActive ? "Activo" : "Oculto"}</span>
            </div>
            <EventForm event={event} />
          </section>
        ))}
      </div>
    </div>
  );
}
