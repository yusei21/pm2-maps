import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { PISTAS } from './pistas';

const inicial = PISTAS.find(p => p.circuito === 'Interlagos');

export default function App() {
  const elemento = useRef(null);
  const mapa = useRef(null);
  const marcadores = useRef(new Map());
  const [selecionada, setSelecionada] = useState(inicial);

  useEffect(() => {
    const m = L.map(elemento.current).setView([inicial.lat, inicial.lng], 15);
    mapa.current = m;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(m);
    PISTAS.forEach(p => {
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: 9, color: '#fff', weight: 2, fillColor: '#e10600', fillOpacity: 1
      }).addTo(m);
      marker.bindTooltip('GP ' + p.gp);
      marker.on('click', () => setSelecionada(p));
      marcadores.current.set(p.id, marker);
    });
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(elemento.current);
    return () => {
      observer.disconnect();
      m.remove();
      mapa.current = null;
      marcadores.current.clear();
    };
  }, []);

  useEffect(() => {
    marcadores.current.forEach((marker, id) => {
      marker.setStyle({ fillColor: id === selecionada.id ? '#ffd700' : '#e10600' });
    });
    mapa.current?.flyTo([selecionada.lat, selecionada.lng], 15, { duration: 1 });
  }, [selecionada]);

  return (
    <main style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: '#15151e', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div ref={elemento} style={{ flex: 1, minHeight: 0, width: '100%' }} />
      <section style={{ borderTop: '3px solid #e10600', padding: '12px 16px' }}>
        <div style={{ color: '#aaa', fontSize: 12 }}>Rodada {selecionada.id} de {PISTAS.length}</div>
        <h2 style={{ margin: '4px 0', fontSize: 20 }}>GP {selecionada.gp}</h2>
        <div style={{ color: '#ddd', fontSize: 14 }}>{selecionada.circuito} — {selecionada.cidade}</div>
        <div style={{ color: '#ddd', fontSize: 14 }}>Corrida: {selecionada.data}/2026</div>
      </section>
      <nav aria-label="Circuitos" style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '12px 10px', flexShrink: 0 }}>
        {PISTAS.map(p => <button key={p.id} aria-pressed={p.id === selecionada.id}
          onClick={() => setSelecionada(p)}
          style={{ border: 0, borderRadius: 20, background: p.id === selecionada.id ? '#e10600' : '#38383f', color: '#fff', padding: '8px 14px', minHeight: 44, fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer' }}>{p.gp}</button>)}
      </nav>
    </main>
  );
}
