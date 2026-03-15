import { PRINTSCREENS } from '../data/printscreens';

export function PrintscreensGallery() {
  return (
    <section className="printscreens-gallery">
      <h3 className="gallery-title">Resultados Reais</h3>
      <div className="gallery-scroll">
        {PRINTSCREENS.map((item) => (
          <div key={item.id} className="gallery-item">
            <div className="gallery-image-wrapper">
              <img src={item.src} alt={item.caption} />
            </div>
            <p className="gallery-caption">{item.caption}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
