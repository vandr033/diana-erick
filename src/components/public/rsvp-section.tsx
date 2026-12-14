import type { Event, InvitationPhase, SiteSettings } from "@/src/db/schema";
import type { RsvpConfirmation } from "@/src/lib/rsvp-server";
import { RsvpForm } from "./rsvp-form";
import { RegistrySection } from "./registry-section";

export function RsvpSection({ settings, events, saturdayOnly = false, transportIncluded = true, initialName, invitationToken, phase, companions, savedConfirmation, countdownEvent }: { settings: SiteSettings; events: Event[]; saturdayOnly?: boolean; transportIncluded?: boolean; initialName?: string; invitationToken?: string; phase?: InvitationPhase; companions?: string[]; savedConfirmation?: RsvpConfirmation; countdownEvent?: Event }) {
  const { attendancePromptLabel, commentLabel, confirmationMessage, confirmationTitle, fullNameLabel, submitButtonLabel, rsvpTitle, rsvpClosedMessage, rsvpDeadlineDate, deadlineSubtitle } = settings;
  const formSettings = { attendancePromptLabel, commentLabel, confirmationMessage, confirmationTitle, fullNameLabel, submitButtonLabel, rsvpTitle, rsvpClosedMessage, rsvpDeadlineDate, deadlineSubtitle };
  return <RsvpForm settings={formSettings} events={events} endpoint={saturdayOnly ? "/api/rsvp/sabado" : "/api/rsvp"}
    initialFullName={initialName} invitationToken={invitationToken} phase={phase} transportIncluded={transportIncluded} companions={companions} savedConfirmation={savedConfirmation}
    canEdit={settings.rsvpEnabled} countdownEvent={countdownEvent}>
    <RegistrySection settings={settings} />
  </RsvpForm>;
}
