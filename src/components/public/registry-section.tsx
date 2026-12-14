import Image from "next/image";
import type { SiteSettings } from "@/src/db/schema";

type RegistrySettings = Pick<SiteSettings, "registryBlurb" | "registryQr1" | "registryQr2" | "registryQr3">;

export function RegistrySection({ settings }: { settings: RegistrySettings }) {
  const qrCodes = [settings.registryQr1, settings.registryQr2, settings.registryQr3]
    .map((src, index) => ({ src, index }))
    .filter(({ src }) => /^data:image\/(?:png|jpeg|webp);base64,/.test(src));

  return (
    <section id="registry" className="registry-section" aria-labelledby="registry-title">
      <div className="registry-section__inner">
        <p className="eyebrow">Un detalle para nosotros</p>
        <h2 id="registry-title">Registry</h2>
        <p className="registry-section__message">{settings.registryBlurb}</p>
        {qrCodes.length > 0 && (
          <div className="registry-section__codes" aria-label="Códigos QR de regalo">
            {qrCodes.map(({ src, index }) => (
              <div className="registry-section__code" key={index}>
                <Image src={src} alt={`Código QR de regalo ${index + 1}`} width={640} height={640} sizes="(max-width: 640px) 72vw, (max-width: 900px) 40vw, 260px" unoptimized />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
