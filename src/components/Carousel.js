import React from 'react';

function Carousel({ items, renderItem, visibleCount = 3, step = 1 }) {
  const clones = visibleCount + step; // más clones para continuidad
  const total = items.length;
  const trackRef = React.useRef(null);
  const [index, setIndex] = React.useState(clones); // arrancamos después de los clones de la izquierda
  const [noAnim, setNoAnim] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  const extended = React.useMemo(() => {
    if (total === 0) return [];
    const left = items.slice(-clones);
    const right = items.slice(0, clones);
    return [...left, ...items, ...right];
  }, [items, clones, total]);

  React.useEffect(() => {
    // cada vez que cambia el tamaño de datos, reseteamos
    setNoAnim(true);
    setIndex(clones);
    const id = requestAnimationFrame(() => setNoAnim(false));
    return () => cancelAnimationFrame(id);
  }, [total, clones]);

  const onTransitionEnd = () => {
    setBusy(false);
  };

  const go = (dir) => {
    if (busy || total <= visibleCount) return;
    setBusy(true);
    const delta = dir === 'next' ? step : -step;
    setIndex((i) => {
      const next = i + delta;
      if (next >= total + clones) {
        const snapped = next - total;
        setNoAnim(true);
        setIndex(snapped);
        requestAnimationFrame(() => { setNoAnim(false); setIndex(snapped + delta); });
        return i;
      }
      if (next < clones) {
        const snapped = next + total;
        setNoAnim(true);
        setIndex(snapped);
        requestAnimationFrame(() => { setNoAnim(false); setIndex(snapped + delta); });
        return i;
      }
      return next;
    });
  };

  const translate = `calc(${index * -1} * (100% / ${visibleCount}))`; // desplaza exactamente 1 celda por índice

  return (
    <div className="tm-carousel">
      <div
        className={`tm-carousel-track${noAnim ? ' no-anim' : ''}`}
        style={{ transform: `translateX(${translate})` }}
        ref={trackRef}
        onTransitionEnd={onTransitionEnd}
      >
        {extended.map((item, idx) => (
          <div className="tm-carousel-cell" key={`cell-${idx}`}>
            {renderItem(item, idx)}
          </div>
        ))}
      </div>

      {total > visibleCount && (
        <div className="tm-carousel-nav">
          <button className="tm-carousel-btn prev" aria-label="Anterior" onClick={() => go('prev')}>‹</button>
          <button className="tm-carousel-btn next" aria-label="Siguiente" onClick={() => go('next')}>›</button>
        </div>
      )}
    </div>
  );
}

export default Carousel;


