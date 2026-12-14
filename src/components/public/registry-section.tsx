import Image from "next/image";
import type { SiteSettings } from "@/src/db/schema";

type RegistrySettings = Pick<SiteSettings,
  | "registryBlurb"
  | "registryQr1"
  | "registryQr2"
  | "registryQr3"
  | "registryQrLabel1"
  | "registryQrLabel2"
  | "registryQrLabel3"
>;

export function RegistrySection({ settings }: { settings: RegistrySettings }) {
  const qrCodes = [
    { id: "registry-qr-1", src: settings.registryQr1, label: settings.registryQrLabel1 },
    { id: "registry-qr-2", src: settings.registryQr2, label: settings.registryQrLabel2 },
    { id: "registry-qr-3", src: settings.registryQr3, label: settings.registryQrLabel3 },
  ]
    .filter(({ src }) => /^data:image\/(?:png|jpeg|webp);base64,/.test(src));

  return (
    <section id="registry" className="registry-section" aria-labelledby="registry-title">
      <div className="registry-section__inner">
        <p className="eyebrow">Un detalle para nosotros</p>
        <h2 id="registry-title">Registry</h2>
        <p className="registry-section__message">{settings.registryBlurb}</p>
        {qrCodes.length > 0 && (
          <div className="registry-section__codes" aria-label="Opciones de regalo">
            {qrCodes.map(({ id, src, label }) => (
              <figure className="registry-section__code" key={id}>
                <Image src={src} alt={`Código QR para ${label}`} width={640} height={640} sizes="(max-width: 640px) 72vw, (max-width: 900px) 40vw, 240px" unoptimized />
                <figcaption className="registry-section__code-label">{label}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
