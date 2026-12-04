import { useEffect, useRef, useState } from "react";
import Photo from "../components/Photo.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
import { natal, natalMenu, natalOthers } from "../data/natal.js";
import { Bow, Sparkle } from "./NatalShapes.jsx";

function Chevron({ direction }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={direction === "prev" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

// Fotos do card: uma só, ou um carrossel com setinhas e bolinhas quando há várias.
// O carrossel usa a rolagem nativa com encaixe, então no celular também dá para arrastar.
function CardPhotos({ item }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);
  const total = item.photos.length;
  const ratioStyle = item.mobileRatio ? { "--mobile-ratio": item.mobileRatio } : undefined;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || total < 2 || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Array.from(track.children).indexOf(entry.target));
        });
      },
      { root: track, threshold: 0.6 }
    );
    Array.from(track.children).forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [total]);

  const goTo = (index) => {
    const track = trackRef.current;
    const next = (index + total) % total;
    const slide = track?.children[next];
    if (slide) track.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    setActive(next);
  };

  if (total < 2) {
    return (
      <div className="natal-card-photos" style={ratioStyle}>
        <PhotoSlide photo={item.photos[0]} label={item.name} />
      </div>
    );
  }

  return (
    <div className="natal-card-photos natal-carousel" style={ratioStyle} role="group" aria-roledescription="carrossel" aria-label={`Fotos: ${item.name}`}>
      <div ref={trackRef} className="natal-carousel-track">
        {item.photos.map((photo, index) => (
          <PhotoSlide key={photo.file} photo={photo} label={item.name} hidden={index !== active} />
        ))}
      </div>
      <button type="button" className="natal-carousel-arrow natal-carousel-arrow--prev" aria-label="Foto anterior" onClick={() => goTo(active - 1)}>
        <Chevron direction="prev" />
      </button>
      <button type="button" className="natal-carousel-arrow natal-carousel-arrow--next" aria-label="Próxima foto" onClick={() => goTo(active + 1)}>
        <Chevron direction="next" />
      </button>
      <div className="natal-carousel-dots">
        {item.photos.map((photo, index) => (
          <button
            key={photo.file}
            type="button"
            className={index === active ? "is-active" : ""}
            aria-label={`Ver foto ${index + 1} de ${total}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </div>
  );
}

function PhotoSlide({ photo, label, hidden }) {
  return (
    <div className="natal-card-photo" aria-hidden={hidden ? "true" : undefined}
    >
      <Photo src={photo.src} alt={photo.alt} label={label} position={photo.position} />
    </div>
  );
}

// Item do cardápio: preço, rendimento, sabores, adicionais e botão de encomenda
function MenuCard({ item, delay }) {
  return (
    <Reveal as="article" className="natal-card" delay={delay}>
      <CardPhotos item={item} />
      <div className="natal-card-body">
        <div className="natal-card-head">
          <h3>{item.name}</h3>
          <p className="natal-price">{item.price}</p>
        </div>
        {item.serves && <p className="natal-serves">{item.serves}</p>}
        {item.description && <p className="natal-card-text">{item.description}</p>}
        {item.flavors && (
          <div className="natal-flavors">
            <p className="natal-flavors-label">{item.flavorsLabel}</p>
            <ul>
              {item.flavors.map((flavor) => <li key={flavor}>{flavor}</li>)}
            </ul>
          </div>
        )}
        {item.extras && (
          <ul className="natal-extras">
            {item.extras.map((extra) => (
              <li key={extra.label}><span>{extra.label}</span><strong>{extra.price}</strong></li>
            ))}
          </ul>
        )}
        <WhatsAppButton
          className="natal-button-wine natal-card-button"
          message={natal.messages.order(item.name)}
          ariaLabel={`Encomendar ${item.name} pelo WhatsApp`}
        >
          Encomendar
        </WhatsAppButton>
      </div>
    </Reveal>
  );
}

// Doces fora do cardápio: sem preço, com "Consultar valor"
function OtherCard({ item, delay }) {
  return (
    <Reveal as="article" className="natal-card natal-card--other" delay={delay}>
      <CardPhotos item={item} />
      <div className="natal-card-body">
        <h3>{item.name}</h3>
        <p className="natal-card-text">{item.description}</p>
        <WhatsAppButton
          className="button-card natal-button-card natal-card-button"
          message={natal.messages.quote(item.name)}
          ariaLabel={`Consultar o valor de ${item.name} pelo WhatsApp`}
        >
          Consultar valor
        </WhatsAppButton>
      </div>
    </Reveal>
  );
}

// Seção "Especial fim de ano" (item do menu com a árvore): o cardápio de Natal da Pathy.
// Textos, preços e fotos em src/data/natal.js.
export default function NatalSection() {
  const { section, messages, condicoes } = natal;
  return (
    <section className="natal-section" id="natal">
      <div className="natal-section-decor" aria-hidden="true">
        <span className="natal-section-sparkle natal-section-sparkle--1"><Sparkle /></span>
        <span className="natal-section-sparkle natal-section-sparkle--2"><Sparkle /></span>
        <span className="natal-section-sparkle natal-section-sparkle--3"><Sparkle /></span>
      </div>
      <div className="section-shell">
        <div className="natal-section-bow" aria-hidden="true"><Bow width={56} /></div>
        <SectionHeading
          eyebrow={section.eyebrow}
          title={section.title}
          emphasis={section.emphasis}
          align="center"
          intro={section.intro}
        />

        <div className="natal-menu">
          {natalMenu.map((item, index) => <MenuCard key={item.id} item={item} delay={(index % 2) * 80} />)}
        </div>

        <div className="natal-terms">
          {condicoes.map((block, index) => (
            <Reveal key={block.title} className="natal-terms-box" delay={index * 80}>
              <h3>{block.title}</h3>
              <ul>
                {block.items.map((text) => <li key={text}>{text}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>

        <Reveal as="h3" className="natal-others-title">{section.othersTitle}</Reveal>
        <div className="natal-others">
          {natalOthers.map((item, index) => <OtherCard key={item.id} item={item} delay={index * 80} />)}
        </div>

        <Reveal className="natal-section-cta">
          <WhatsAppButton className="natal-button-wine" message={messages.general}>
            {section.cta}
          </WhatsAppButton>
        </Reveal>
      </div>
    </section>
  );
}
