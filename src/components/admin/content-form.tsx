"use client";

import Image from "next/image";
import { useState } from "react";
import type { SiteSettings } from "@/src/db/schema";

const contentFields = [
  ["coupleNames", "Nombres de la pareja", "textarea"], ["heroDateLabel", "Etiqueta de fecha", "input"], ["heroYearLabel", "Etiqueta de año", "input"], ["invitationText", "Texto de invitación", "textarea"], ["heroButtonLabel", "Botón del inicio", "input"],
  ["rsvpTitle", "Título de RSVP", "input"], ["fullNameLabel", "Etiqueta del nombre", "input"], ["attendancePromptLabel", "Indicación de asistencia", "input"], ["commentLabel", "Etiqueta del comentario", "input"], ["submitButtonLabel", "Botón de envío", "input"],
  ["confirmationTitle", "Título de confirmación", "input"], ["confirmationMessage", "Mensaje de confirmación", "textarea"], ["submitAnotherLabel", "Botón para enviar otra respuesta", "input"], ["rsvpDeadlineDate", "Fecha límite", "date"], ["deadlinePrefix", "Encabezado de fecha límite", "textarea"], ["deadlineSubtitle", "Subtítulo de fecha límite", "input"], ["footerText", "Texto del pie de página", "input"],
  ["hotelName", "Nombre del hotel recomendado", "input"], ["hotelLocationUrl", "Enlace de ubicación del hotel", "url"], ["hotelWebsiteUrl", "Sitio web del hotel", "url"], ["transportMessage", "Mensaje de transporte", "textarea"],
  ["defaultWhatsappMessage", "Mensaje predeterminado de WhatsApp", "textarea"],
  ["finalInvitationDetails", "Detalles de la boda", "textarea"],
  ["dianaParents", "Padres de Diana", "textarea"],
  ["erickParents", "Padres de Erick", "textarea"],
] as const;

export function ContentForm({ settings }: { settings: SiteSettings }) {
  const [values, setValues] = useState<Record<string, string>>(() => ({
    ...Object.fromEntries(contentFields.map(([key]) => [key, String(settings[key as keyof SiteSettings] ?? "")])),
    registryBlurb: settings.registryBlurb,
    registryQr1: settings.registryQr1,
    registryQr2: settings.registryQr2,
    registryQr3: settings.registryQr3,
    registryQrLabel1: settings.registryQrLabel1,
    registryQrLabel2: settings.registryQrLabel2,
    registryQrLabel3: settings.registryQrLabel3,
    dianaContactUrl: settings.dianaContactUrl,
  }));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [pendingUploads, setPendingUploads] = useState(0);
  const update = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const selectQrImage = (key: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setUploadError("Usa una imagen PNG, JPG o WebP para cada código QR.");
      return;
    }
    if (file.size > 256 * 1024) {
      setUploadError("Cada imagen QR debe pesar como máximo 256 KB.");
      return;
    }

    setUploadError("");
    const reader = new FileReader();
    setPendingUploads((count) => count + 1);
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update(key, reader.result);
        setError("");
      } else {
        setUploadError("No fue posible leer la imagen seleccionada.");
      }
      setPendingUploads((count) => Math.max(0, count - 1));
    };
    reader.onerror = () => {
      setUploadError("No fue posible leer la imagen seleccionada.");
      setPendingUploads((count) => Math.max(0, count - 1));
    };
    reader.readAsDataURL(file);
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (pendingUploads > 0) {
      setError("Espera a que termine de leer las imágenes.");
      return;
    }
    if (uploadError) {
      setError(uploadError);
      return;
    }

    setIsSaving(true);
    try {
      const result = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await result.json() as { message?: string };
      if (!result.ok) {
        setError(payload.message || "No fue posible guardar el contenido.");
        return;
      }
      setMessage("El contenido se guardó correctamente.");
    } catch {
      setError("No fue posible guardar el contenido. Intenta nuevamente.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="admin-form content-form" onSubmit={submit}>
      <nav className="admin-section-nav" aria-label="Ir a una sección de contenido">
        <a href="#contenido-inicio">Inicio</a>
        <a href="#contenido-rsvp">RSVP</a>
        <a href="#contenido-hospedaje">Hospedaje</a>
        <a href="#contenido-whatsapp">WhatsApp</a>
        <a href="#invitacion-final">Invitación final</a>
        <a href="#contenido-regalos">Regalos</a>
        <a href="#contenido-vestimenta">Vestimenta</a>
        <a href="#contenido-cierre">Cierre</a>
      </nav>

      <div id="contenido-inicio" className="admin-form-section">
        <p className="admin-eyebrow">Inicio · ambas invitaciones</p>
        <h2>La invitación</h2>
        <p className="admin-note">Los nombres y la fecha se comparten en ambas versiones. El texto de bienvenida se muestra en el Save the Date.</p>
        <div className="admin-form-grid admin-form-grid--two">
          {contentFields.slice(0, 5).map(([key, label, type]) => <EditableField key={key} fieldKey={key} label={label} type={type} value={values[key]} onChange={update} />)}
        </div>
      </div>

      <div id="contenido-rsvp" className="admin-form-section">
        <p className="admin-eyebrow">Confirmación · ambas invitaciones</p>
        <h2>La confirmación</h2>
        <div className="admin-form-grid admin-form-grid--two">
          {contentFields.slice(5, 10).map(([key, label, type]) => <EditableField key={key} fieldKey={key} label={label} type={type} value={values[key]} onChange={update} />)}
        </div>
      </div>

      <div id="contenido-hospedaje" className="admin-form-section">
        <p className="admin-eyebrow">Hospedaje · ambas invitaciones</p>
        <h2>Hospedaje y transporte</h2>
        <p className="admin-note">Esta sección se muestra únicamente en las invitaciones del fin de semana. En el mensaje de transporte, usa <strong>{"{hotel}"}</strong> para el nombre del hotel y <strong>{"{eventos}"}</strong> para mencionar todos los eventos.</p>
        <div className="admin-form-grid admin-form-grid--two">
          {contentFields.slice(17, 21).map(([key, label, type]) => <EditableField key={key} fieldKey={key} label={label} type={type} value={values[key]} onChange={update} />)}
        </div>
      </div>

      <div id="contenido-whatsapp" className="admin-form-section">
        <p className="admin-eyebrow">WhatsApp · ambas invitaciones</p>
        <h2>Mensaje de WhatsApp</h2>
        <p className="admin-note">Usa <strong>{"{name}"}</strong> y <strong>{"{link}"}</strong>. Un <code>custom_message</code> en el Excel reemplaza este texto para esa persona.</p>
        <div className="admin-form-grid">
          <EditableField fieldKey="defaultWhatsappMessage" label="Mensaje predeterminado de WhatsApp" type="textarea" value={values.defaultWhatsappMessage} onChange={update} />
        </div>
      </div>

      <div id="invitacion-final" className="admin-form-section">
        <p className="admin-eyebrow">Invitación final</p>
        <h2>Detalles de la boda</h2>
        <p className="admin-note">Escribe un nombre por línea, hasta dos por familia. Los nombres aparecen en la tarjeta de boda.</p>
        <div className="admin-form-grid admin-form-grid--two">
          <EditableField fieldKey="dianaParents" label="Padres de Diana" type="textarea" value={values.dianaParents} onChange={update} />
          <EditableField fieldKey="erickParents" label="Padres de Erick" type="textarea" value={values.erickParents} onChange={update} />
        </div>
        <EditableField fieldKey="finalInvitationDetails" label="Más detalles" type="textarea" value={values.finalInvitationDetails} onChange={update} />
      </div>

      <div id="contenido-regalos" className="admin-form-section">
        <p className="admin-eyebrow">Registry · ambas invitaciones</p>
        <h2>Registro de regalos</h2>
        <p className="admin-note">El texto y los códigos QR aparecen después de la confirmación y antes de la cuenta regresiva. Sube imágenes PNG, JPG o WebP de hasta 256 KB cada una.</p>
        <div className="admin-form-grid">
          <EditableField fieldKey="registryBlurb" label="Texto del Registry" type="textarea" value={values.registryBlurb} onChange={update} />
        </div>
        <div className="admin-form-grid admin-form-grid--three">
          {([
            { imageKey: "registryQr1", labelKey: "registryQrLabel1" },
            { imageKey: "registryQr2", labelKey: "registryQrLabel2" },
            { imageKey: "registryQr3", labelKey: "registryQrLabel3" },
          ] as const).map(({ imageKey, labelKey }, index) => (
            <div className="admin-field registry-upload" key={imageKey}>
              <label htmlFor={`content-${imageKey}`}>Código QR {index + 1}</label>
              <EditableField fieldKey={labelKey} label="Etiqueta visible para los invitados" type="input" value={values[labelKey]} onChange={update} />
              <div className="registry-upload__preview">
                {values[imageKey] ? <Image src={values[imageKey]} alt={`Vista previa del código QR ${index + 1}`} width={240} height={240} unoptimized /> : <span>Sin imagen</span>}
              </div>
              <input id={`content-${imageKey}`} type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => selectQrImage(imageKey, event)} />
              <p className="admin-note">{values[imageKey] ? "Selecciona otro archivo para reemplazarlo." : "Selecciona una imagen para mostrarla en la invitación."}</p>
              {values[imageKey] && <button className="admin-button admin-button--secondary registry-upload__remove" type="button" onClick={() => { update(imageKey, ""); setUploadError(""); }}>Quitar imagen</button>}
            </div>
          ))}
        </div>
        {pendingUploads > 0 && <p className="admin-note" role="status">Leyendo imágenes…</p>}
        {uploadError && <p className="admin-error" role="alert">{uploadError}</p>}
      </div>

      <div id="contenido-vestimenta" className="admin-form-section">
        <p className="admin-eyebrow">Vestimenta · ambas invitaciones</p>
        <h2>Contacto para dudas de vestimenta</h2>
        <p className="admin-note">Puedes usar un enlace de WhatsApp como https://wa.me/591..., un correo con mailto: o un teléfono con tel:.</p>
        <div className="admin-form-grid">
          <EditableField fieldKey="dianaContactUrl" label="Enlace para escribirle a Diana" type="input" value={values.dianaContactUrl} onChange={update} required={false} />
        </div>
      </div>

      <div id="contenido-cierre" className="admin-form-section">
        <p className="admin-eyebrow">Confirmación · ambas invitaciones</p>
        <h2>Fecha límite y pie de página</h2>
        <div className="admin-form-grid admin-form-grid--two">
          {contentFields.slice(10, 17).map(([key, label, type]) => <EditableField key={key} fieldKey={key} label={label} type={type} value={values[key]} onChange={update} />)}
        </div>
      </div>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {message && <p className="admin-success" role="status">{message}</p>}
      <button className="admin-button admin-button--primary" type="submit" disabled={isSaving || pendingUploads > 0}>
        {isSaving ? "Guardando…" : pendingUploads > 0 ? "Leyendo imágenes…" : "Guardar contenido"}
      </button>
    </form>
  );
}

function EditableField({ fieldKey, label, type, value, onChange, required = true }: { fieldKey: string; label: string; type: "input" | "textarea" | "date" | "url"; value: string; onChange: (key: string, value: string) => void; required?: boolean }) {
  return <div className="admin-field"><label htmlFor={`content-${fieldKey}`}>{label}</label>{type === "textarea" ? <textarea id={`content-${fieldKey}`} value={value} onChange={(event) => onChange(fieldKey, event.target.value)} rows={3} /> : <input id={`content-${fieldKey}`} type={type} value={value} onChange={(event) => onChange(fieldKey, event.target.value)} required={required} />}</div>;
}
