import Link from "next/link";
import { getDashboardStats } from "@/src/db/queries";
import { formatDateTime } from "@/src/lib/dates";
import type { Attendance } from "@/src/db/schema";

const saveTheDateCards = [
  ["total", "Respuestas recibidas"],
  ["confirmations", "Confirman al menos un día"],
  ["friday", "Asisten el viernes"],
  ["saturday", "Asisten el sábado"],
  ["sunday", "Asisten el domingo"],
  ["none", "No asisten a ningún evento"],
] as const;

const finalInvitationCards = [
  ["guests", "Invitados con enlace"],
  ["opened", "Enlaces abiertos"],
  ["responses", "Respuestas recibidas"],
] as const;

const quickLinks = [
  {
    stage: "Save the Date",
    title: "Respuestas iniciales",
    description: "Filtra las confirmaciones de la primera invitación, agrega una respuesta y exporta la lista.",
    href: "/admin/responses",
  },
  {
    stage: "Save the Date",
    title: "WhatsApp del Save the Date",
    description: "Prepara y abre los mensajes con el enlace para compartir las fechas.",
    href: "/admin/whatsapp",
  },
  {
    stage: "Invitación final",
    title: "Invitados y enlaces personales",
    description: "Crea invitaciones individuales, prepara mensajes y registra los envíos.",
    href: "/admin/invitaciones",
  },
  {
    stage: "Invitación final",
    title: "Confirmaciones de boda",
    description: "Consulta las respuestas y los detalles compartidos para la celebración.",
    href: "/admin/responses?phase=final",
  },
  {
    stage: "Ambas invitaciones",
    title: "Eventos",
    description: "Edita título, fecha, horario, lugar, dirección, descripción y vestimenta en ambas invitaciones. El itinerario y transporte son exclusivos de la final.",
    href: "/admin/events",
  },
  {
    stage: "Ambas invitaciones",
    title: "Contenido",
    description: "Edita la bienvenida del Save the Date, los textos de RSVP compartidos y los detalles propios de la invitación final.",
    href: "/admin/content",
  },
] as const;

const attendanceShortLabel: Record<Attendance, string> = { yes: "Sí", maybe: "Tal", no: "No" };

function AttendanceSummary({ row }: { row: { attendsFriday: Attendance; attendsSaturday: Attendance; attendsSunday: Attendance } }) {
  const item = (day: string, value: Attendance) => <span className={`is-${value}`} key={day}>{day} {attendanceShortLabel[value]}</span>;
  return <div className="admin-attendance-summary">{item("V", row.attendsFriday)}{item("S", row.attendsSaturday)}{item("D", row.attendsSunday)}</div>;
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="admin-page admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">Diana & Erick · Panel privado</p>
          <h1>Todo para la boda</h1>
          <p className="admin-subtitle">Organiza el Save the Date y la invitación final desde un solo lugar.</p>
        </div>
        <div className="admin-actions">
          <Link className="admin-button admin-button--primary" href={"/admin/responses/new" as never}>Agregar respuesta al Save the Date</Link>
          <Link className="admin-button admin-button--secondary" href={"/api/admin/responses/export" as never}>Exportar Save the Date</Link>
        </div>
      </div>

      <section className="dashboard-overview" aria-label="Resumen de invitaciones">
        <div className="dashboard-phase">
          <div className="dashboard-phase__heading">
            <div>
              <p className="admin-eyebrow">Primera etapa</p>
              <h2>Save the Date</h2>
              <p>Respuestas para compartir las fechas y los eventos del fin de semana.</p>
            </div>
            <Link className="admin-text-link" href={"/admin/responses" as never}>Ver respuestas →</Link>
          </div>
          <div className="admin-stats-grid" aria-label="Estadísticas del Save the Date">
            {saveTheDateCards.map(([key, label]) => <div className="admin-stat" key={key}><span>{label}</span><strong>{stats[key]}</strong></div>)}
          </div>
        </div>

        <div className="dashboard-phase dashboard-phase--final">
          <div className="dashboard-phase__heading">
            <div>
              <p className="admin-eyebrow">Segunda etapa</p>
              <h2>Invitación final</h2>
              <p>Invitaciones personales creadas, aperturas registradas y respuestas de boda recibidas.</p>
            </div>
            <Link className="admin-text-link" href={"/admin/invitaciones" as never}>Gestionar invitados →</Link>
          </div>
          <div className="admin-stats-grid" aria-label="Estadísticas de la invitación final">
            {finalInvitationCards.map(([key, label]) => <div className="admin-stat" key={key}><span>{label}</span><strong>{stats.finalInvitations[key]}</strong></div>)}
          </div>
        </div>
      </section>

      <section className="dashboard-shortcuts" aria-labelledby="dashboard-shortcuts-heading">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">Accesos rápidos</p>
            <h2 id="dashboard-shortcuts-heading">¿Qué necesitas hacer?</h2>
          </div>
        </div>
        <div className="dashboard-shortcuts__list">
          {quickLinks.map(({ stage, title, description, href }) => (
            <Link className="dashboard-shortcut" href={href as never} key={title}>
              <span className="dashboard-shortcut__stage">{stage}</span>
              <span className="dashboard-shortcut__copy">
                <strong>{title}</strong>
                <span>{description}</span>
              </span>
              <span className="dashboard-shortcut__arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div><p className="admin-eyebrow">Actividad reciente · Save the Date</p><h2>Respuestas recientes</h2></div>
          <Link className="admin-text-link" href={"/admin/responses" as never}>Ver todas →</Link>
        </div>
        {stats.recent.length ? <div className="admin-recent-list">{stats.recent.map((row) => <Link className="admin-recent-row" href={`/admin/responses/${row.id}` as never} key={row.id}><div><strong>{row.fullName}</strong><span>{formatDateTime(row.submittedAt)}</span></div><AttendanceSummary row={row} /><span className="admin-arrow">→</span></Link>)}</div> : <div className="admin-empty"><p>Aún no hay respuestas.</p><Link href={"/admin/responses/new" as never}>Agregar la primera respuesta →</Link></div>}
      </section>
    </div>
  );
}
