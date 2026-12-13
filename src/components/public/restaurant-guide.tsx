import Image from "next/image";
import Link from "next/link";

const restaurants = [
  { name: "Bodegón La Juanita", cuisine: "Cocina de autor", location: "Calle 9 Oeste · Equipetrol" },
  { name: "Boca Mixtura", cuisine: "Patio gastronómico", location: "Manzana 40 · Plaza Empresarial" },
  { name: "El Arriero", cuisine: "Parrilla", location: "Av. San Martín · esquina 4 Este" },
  { name: "Manga Rosa", cuisine: "Cocina contemporánea", location: "Santa Cruz de la Sierra" },
  { name: "Voraz", cuisine: "Cocina casual", location: "Santa Cruz de la Sierra" },
  { name: "Caudilla", cuisine: "Brasas y platos para compartir", location: "Green Tower · Av. San Martín" },
  { name: "Spritz", cuisine: "Bar mediterráneo", location: "Av. San Martín" },
  { name: "Casa del Camba", cuisine: "Cocina típica cruceña", location: "Av. Cristóbal de Mendoza 1365" },
  { name: "Primitivo", cuisine: "Parrilla", location: "Santa Cruz de la Sierra" },
];

export function RestaurantGuide({ invitationPath }: { invitationPath: string }) {
  return <main className="rsvp-section wedding-guide-page wedding-guide-page--restaurants" aria-labelledby="guide-page-title">
    <div className="restaurant-guide">
      <svg className="restaurant-guide__landmarks" viewBox="0 0 1000 420" fill="none" aria-hidden="true">
        <g className="restaurant-guide__cathedral" transform="translate(42 112)">
          <path d="M12 152h228M24 152V69h45v83M171 152V69h45v83M24 69l22-26 23 26M171 69l22-26 23 26M69 152V91q39-45 78 0v61M108 152v-36q12-20 24 0v36M69 75h78M16 152v12h220v-12" />
          <path d="M38 53h17M46.5 44.5v17M184 53h17M192.5 44.5v17M39 95q7-14 14 0v24q-7 12-14 0zM183 95q7-14 14 0v24q-7 12-14 0z" />
        </g>
        <g className="restaurant-guide__palm" transform="translate(724 24)">
          <path d="M72 366c11-79 16-154 8-233M80 134C34 97 15 66 10 37c34 15 59 43 75 87M82 137C57 78 55 40 67 9c22 29 29 66 18 126M84 137c2-64 18-102 44-124 6 36-4 75-39 129M86 139c31-54 64-79 97-82-12 34-40 62-92 88M83 137c52-35 93-45 124-34-23 26-59 43-121 44M80 132C58 72 31 38 2 28M64 366h28" />
        </g>
        <g className="restaurant-guide__tajibo" transform="translate(440 282)">
          <path d="M0-40c-6-29 10-51 28-46 17 5 12 31 3 48 21-18 47-19 55-3 8 17-12 31-37 35 26 2 45 18 38 35-7 17-34 12-54-4 10 25 5 51-13 54-18 3-28-21-24-47-11 24-34 36-47 24-13-12 0-35 23-50-27 5-51-5-49-24 2-18 29-23 55-12-19-19-25-45-10-55 15-10 36 8 42 35 4-26 22-45 39-37 16 8 10 34-8 55 24-13 50-10 55 7 5 17-20 29-47 25z" />
          <circle r="13" />
          <path d="M0 15c-5 37-3 66 7 99M7 90c-17 12-30 27-35 43m38-52c14 13 25 28 29 44" />
        </g>
      </svg>
      <header className="restaurant-guide__header">
        <p className="eyebrow">Diana &amp; Erick · Santa Cruz</p>
        <h1 id="guide-page-title">Dónde comer</h1>
        <p>Un recorrido de sabores para disfrutar entre celebraciones.</p>
        <Image className="restaurant-guide__flower" src="/images/hero-flower-placeholder.png" alt="" aria-hidden="true" width={280} height={294} />
      </header>
      <p className="restaurant-guide__route-label"><span>Ruta de sabores</span><span>09 paradas · Santa Cruz</span></p>
      <div className="restaurant-guide__map">
        <svg className="restaurant-guide__route" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d="M20 7H80C88 7 95 7 95 14V32C95 39 88 39 80 39H20C12 39 5 39 5 46V64C5 71 12 71 20 71H80" />
        </svg>
        <ol className="restaurant-guide__list">
          {restaurants.map(({ name, cuisine, location }, index) => {
            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${location} Santa Cruz de la Sierra Bolivia`)}`;
            const row = Math.floor(index / 3) + 1;
            const column = index < 3 ? index + 1 : index < 6 ? 6 - index : index - 5;
            return <li className="restaurant-guide__entry" key={name} style={{ gridRow: row, gridColumn: column }}>
              <span className="restaurant-guide__number">{String(index + 1).padStart(2, "0")}</span>
              <div className="restaurant-guide__details">
                <h2>{name}</h2>
                <p className="restaurant-guide__cuisine">{cuisine}</p>
                <p className="restaurant-guide__location">{location}</p>
                <a href={mapUrl} target="_blank" rel="noreferrer">Ver ubicación ↗</a>
              </div>
            </li>;
          })}
        </ol>
      </div>
      <footer className="restaurant-guide__footer">
        <p className="restaurant-guide__note">Abre el mapa para consultar la dirección y los horarios actuales.</p>
        <Link className="restaurant-guide__back" href={`${invitationPath}?confirmar=1#guia`}><span aria-hidden="true">←</span> Volver a la invitación</Link>
      </footer>
    </div>
  </main>;
}
