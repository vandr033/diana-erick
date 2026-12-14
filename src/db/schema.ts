import { sql } from "drizzle-orm";
import type { FlightFeedback, FoodFeedback, MusicFeedback } from "@/src/lib/rsvp-feedback";
import type { FaqEntry } from "@/src/lib/wedding-guide";
import {
  integer,
  index,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const timestamp = (name: string) =>
  integer(name, { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(cast(strftime('%s','now') as integer) * 1000)`);

export const adminUsers = sqliteTable(
  "admin_users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: timestamp("created_at"),
    updatedAt: timestamp("updated_at"),
  },
  (table) => [uniqueIndex("admin_users_email_idx").on(table.email)],
);

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  coupleNames: text("couple_names").notNull(),
  heroDateLabel: text("hero_date_label").notNull(),
  heroYearLabel: text("hero_year_label").notNull(),
  invitationText: text("invitation_text").notNull(),
  heroButtonLabel: text("hero_button_label").notNull(),
  rsvpTitle: text("rsvp_title").notNull(),
  fullNameLabel: text("full_name_label").notNull(),
  attendancePromptLabel: text("attendance_prompt_label").notNull(),
  commentLabel: text("comment_label").notNull(),
  submitButtonLabel: text("submit_button_label").notNull(),
  confirmationTitle: text("confirmation_title").notNull(),
  confirmationMessage: text("confirmation_message").notNull(),
  submitAnotherLabel: text("submit_another_label").notNull(),
  rsvpDeadlineDate: text("rsvp_deadline_date").notNull(),
  deadlinePrefix: text("deadline_prefix").notNull(),
  deadlineSubtitle: text("deadline_subtitle").notNull(),
  registryBlurb: text("registry_blurb").notNull().default("Para nosotros, lo más importante es poder compartir este día con ustedes.\nSu cariño, apoyo y compañía son el mejor regalo que podríamos recibir. Si desean tener un detalle adicional con nosotros, estaremos más que agradecidos."),
  registryQr1: text("registry_qr_1").notNull().default(""),
  registryQr2: text("registry_qr_2").notNull().default(""),
  registryQr3: text("registry_qr_3").notNull().default(""),
  registryQrLabel1: text("registry_qr_label_1").notNull().default("Opción 1"),
  registryQrLabel2: text("registry_qr_label_2").notNull().default("Opción 2"),
  registryQrLabel3: text("registry_qr_label_3").notNull().default("Opción 3"),
  dianaContactUrl: text("diana_contact_url").notNull().default(""),
  footerText: text("footer_text").notNull(),
  siteTitle: text("site_title").notNull(),
  metaDescription: text("meta_description").notNull(),
  rsvpEnabled: integer("rsvp_enabled", { mode: "boolean" }).notNull().default(true),
  rsvpClosedMessage: text("rsvp_closed_message").notNull(),
  hotelName: text("hotel_name").notNull().default("Hotel recomendado"),
  hotelLocationUrl: text("hotel_location_url").notNull().default("https://maps.google.com"),
  hotelWebsiteUrl: text("hotel_website_url").notNull().default("https://example.com"),
  transportMessage: text("transport_message").notNull().default("Para su comodidad, habrá transporte desde {hotel} hacia {eventos}. Si se hospedan en otro lugar, les pedimos coordinar su traslado a {hotel} o llegar directamente al lugar de cada evento."),
  defaultWhatsappMessage: text("default_whatsapp_message").notNull().default("Hola {name}, nos encantaría que nos acompañes en nuestra boda.\n\nPuedes ver tu invitación y confirmar tu asistencia aquí:\n{link}"),
  finalInvitationDetails: text("final_invitation_details").notNull().default(""),
  dianaParents: text("diana_parents").notNull().default(""),
  erickParents: text("erick_parents").notNull().default(""),
  updatedAt: timestamp("updated_at"),
});

export const weddingFaq = sqliteTable("wedding_faq", {
  id: integer("id").primaryKey().default(1),
  entries: text("entries", { mode: "json" }).$type<FaqEntry[]>().notNull(),
});

export const attendanceValues = ["yes", "no", "maybe"] as const;
export const invitationPhases = ["save-the-date", "final"] as const;
export type InvitationPhase = (typeof invitationPhases)[number];
export type AttendanceDay = "attendsFriday" | "attendsSaturday" | "attendsSunday";
export type PersonRsvp = { attendance: "yes" | "no"; comment?: string; transport?: "yes" | "no" };
export type AttendanceByDay = Partial<Record<AttendanceDay, PersonRsvp[]>>;
export type PartyResponse = {
  companions: string[];
  saturdayAttendance?: ("yes" | "no")[];
  attendanceByDay?: AttendanceByDay;
};

export const events = sqliteTable(
  "events",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull(),
    date: text("date").notNull(),
    startTime: text("start_time"),
    endTime: text("end_time"),
    venueName: text("venue_name"),
    address: text("address"),
    mapsUrl: text("maps_url"),
    description: text("description"),
    finalItinerary: text("final_itinerary").notNull().default(""),
    transportInfo: text("transport_info").notNull().default(""),
    dressCodeTitle: text("dress_code_title"),
    dressCodeDescription: text("dress_code_description"),
    additionalNote: text("additional_note"),
    iconPath: text("icon_path"),
    sortOrder: integer("sort_order").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: timestamp("created_at"),
    updatedAt: timestamp("updated_at"),
  },
  (table) => [uniqueIndex("events_slug_idx").on(table.slug)],
);

export const rsvpResponses = sqliteTable(
  "rsvp_responses",
  {
    id: text("id").primaryKey(),
    fullName: text("full_name").notNull(),
    invitationGuestId: text("invitation_guest_id"),
    phase: text("phase", { enum: invitationPhases }).notNull().default("save-the-date"),
    party: text("party", { mode: "json" }).$type<PartyResponse>(),
    attendsFriday: text("attends_friday", { enum: attendanceValues }).notNull(),
    attendsSaturday: text("attends_saturday", { enum: attendanceValues }).notNull(),
    attendsSunday: text("attends_sunday", { enum: attendanceValues }).notNull(),
    comment: text("comment"),
    foodFeedback: text("food_feedback", { mode: "json" }).$type<FoodFeedback>(),
    musicFeedback: text("music_feedback", { mode: "json" }).$type<MusicFeedback>(),
    flightFeedback: text("flight_feedback", { mode: "json" }).$type<FlightFeedback>(),
    source: text("source", { enum: ["public", "admin"] }).notNull().default("public"),
    submittedAt: timestamp("submitted_at"),
    updatedAt: timestamp("updated_at"),
  },
  (table) => [
    index("rsvp_full_name_idx").on(table.fullName),
    index("rsvp_invitation_guest_idx").on(table.invitationGuestId),
    index("rsvp_submitted_at_idx").on(table.submittedAt),
    index("rsvp_friday_idx").on(table.attendsFriday),
    index("rsvp_saturday_idx").on(table.attendsSaturday),
    index("rsvp_sunday_idx").on(table.attendsSunday),
  ],
);

export const invitationGuests = sqliteTable(
  "invitation_guests",
  {
    id: text("id").primaryKey(),
    token: text("token").notNull(),
    phase: text("phase", { enum: invitationPhases }).notNull().default("save-the-date"),
    sourceResponseId: text("source_response_id"),
    sourceGuestId: text("source_guest_id"),
    companions: text("companions", { mode: "json" }).$type<string[]>().notNull().default(sql`'[]'`),
    name: text("name").notNull(),
    phoneNumber: text("phone_number"),
    saturdayOnly: integer("saturday_only", { mode: "boolean" }).notNull().default(false),
    transportIncluded: integer("transport_included", { mode: "boolean" }).notNull().default(true),
    customMessage: text("custom_message"),
    whatsappSentAt: integer("whatsapp_sent_at", { mode: "timestamp_ms" }),
    invitationOpenedAt: integer("invitation_opened_at", { mode: "timestamp_ms" }),
    createdAt: timestamp("created_at"),
    updatedAt: timestamp("updated_at"),
  },
  (table) => [
    uniqueIndex("invitation_guests_token_idx").on(table.token),
    uniqueIndex("invitation_guests_phase_phone_idx").on(table.phase, table.phoneNumber),
    uniqueIndex("invitation_guests_source_response_idx").on(table.sourceResponseId),
    uniqueIndex("invitation_guests_source_guest_idx").on(table.sourceGuestId),
    index("invitation_guests_opened_idx").on(table.invitationOpenedAt),
  ],
);

export type SiteSettings = typeof siteSettings.$inferSelect;
export type Event = typeof events.$inferSelect;
export type RsvpResponse = typeof rsvpResponses.$inferSelect;
export type Attendance = (typeof attendanceValues)[number];
export type InvitationGuest = typeof invitationGuests.$inferSelect;
