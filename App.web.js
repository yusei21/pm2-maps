import "@expo/metro-runtime";
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './mapa.web.css';

const REGIAO_INICIAL = [-2.5297, -44.3028];
const LUGARES_INICIAIS = [
  { titulo: 'Palácio dos Leões', descricao: 'Sede do governo do Maranhão', coordenada: [-2.5283, -44.3066] },
  { titulo: 'Praça Deodoro', descricao: 'Praça no centro da cidade', coordenada: [-2.5345, -44.2995] },
  { titulo: 'Teatro Arthur Azevedo', descricao: 'Teatro histórico do centro', coordenada: [-2.5302, -44.3020] },
];
const TIPOS = ['standard', 'satellite', 'hybrid'];

export default function App() {
  const elemento = useRef(null);
  const mapaRef = useRef(null);
  const camadasRef = useRef([]);
  const tipoRef = useRef(0);
  const posicaoRef = useRef(null);
  const [tipo, setTipo] = useState(TIPOS[0]);
  const [contador, setContador] = useState(LUGARES_INICIAIS.length);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    const mapa = L.map(elemento.current).setView(REGIAO_INICIAL, 15);
    mapaRef.current = mapa;

    const padrao = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; OpenStreetMap contributors',
    });
    const satelite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, attribution: 'Tiles &copy; Esri',
    });
    const nomes = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19, attribution: 'Labels &copy; Esri',
    });
    camadasRef.current = [padrao, satelite, L.layerGroup([satelite, nomes])];
    tipoRef.current = 0;
    setTipo(TIPOS[0]);
    padrao.addTo(mapa);
    for (const camada of [padrao, satelite]) {
      camada.on('tileerror', () => setMensagem('Não foi possível carregar parte do mapa. Confira sua conexão.'));
      camada.on('load', () => setMensagem(''));
    }

    const marcadores = [];
    const linha = L.polyline([], { color: '#1565c0', weight: 3 }).addTo(mapa);
    const icone = L.divIcon({
      className: 'pm2-marker', html: '<span class="pm2-pin"></span>',
      iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24],
    });
    function atualizarLinha() {
      linha.setLatLngs(marcadores.map(m => m.getLatLng()));
      setContador(marcadores.length);
    }
    function adicionarLugar(lugar) {
      const marcador = L.marker(lugar.coordenada, { draggable: true, icon: icone, title: lugar.titulo }).addTo(mapa);
      const balao = document.createElement('div');
      const titulo = document.createElement('strong');
      const descricao = document.createElement('p');
      const detalhes = document.createElement('button');
      titulo.textContent = lugar.titulo;
      descricao.textContent = lugar.descricao;
      detalhes.textContent = 'Toque para ver detalhes';
      detalhes.className = 'pm2-details';
      detalhes.onclick = () => window.alert(lugar.titulo + '\n' + lugar.descricao);
      balao.append(titulo, descricao, detalhes);
      marcador.bindPopup(balao);
      marcador.on('drag dragend', atualizarLinha);
      marcadores.push(marcador);
      atualizarLinha();
    }
    LUGARES_INICIAIS.forEach(adicionarLugar);

    let ultimoLongPress = 0;
    function adicionarNaCoordenada(coordenada) {
      adicionarLugar({
        titulo: 'Lugar ' + (marcadores.length + 1),
        descricao: 'Segure e arraste para mudar de posição',
        coordenada,
      });
    }
    // Clique direito no desktop e toque prolongado em telas sensíveis ao toque.
    mapa.on('contextmenu', e => {
      if (Date.now() - ultimoLongPress > 800) {
        ultimoLongPress = Date.now();
        adicionarNaCoordenada(e.latlng);
      }
    });
    let temporizador = null;
    let inicio = null;
    const container = elemento.current;
    function cancelar() {
      clearTimeout(temporizador);
      temporizador = null;
      inicio = null;
    }
    function pressionar(e) {
      if (e.button !== 0 || e.target.closest('.leaflet-marker-icon, .leaflet-control, .leaflet-popup')) return;
      cancelar();
      inicio = [e.clientX, e.clientY];
      temporizador = setTimeout(() => {
        if (Date.now() - ultimoLongPress > 800) {
          ultimoLongPress = Date.now();
          adicionarNaCoordenada(mapa.mouseEventToLatLng(e));
        }
        temporizador = null;
      }, 650);
    }
    function mover(e) {
      if (inicio && Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 8) cancelar();
    }
    container.addEventListener('pointerdown', pressionar);
    container.addEventListener('pointermove', mover);
    const eventosFim = ['pointerup', 'pointercancel', 'pointerleave'];
    eventosFim.forEach(evento => container.addEventListener(evento, cancelar));
    return () => {
      cancelar();
      container.removeEventListener('pointerdown', pressionar);
      container.removeEventListener('pointermove', mover);
      eventosFim.forEach(evento => container.removeEventListener(evento, cancelar));
      mapa.remove();
      mapaRef.current = null;
      posicaoRef.current = null;
    };
  }, []);

  function trocarTipoMapa() {
    const mapa = mapaRef.current;
    if (!mapa) return;
    mapa.removeLayer(camadasRef.current[tipoRef.current]);
    tipoRef.current = (tipoRef.current + 1) % TIPOS.length;
    camadasRef.current[tipoRef.current].addTo(mapa);
    setTipo(TIPOS[tipoRef.current]);
  }

  function irParaMinhaLocalizacao() {
    if (!navigator.geolocation) {
      setMensagem('Geolocalização indisponível neste navegador.');
      return;
    }
    setMensagem('Buscando localização…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const mapa = mapaRef.current;
        if (!mapa) return;
        const ponto = [coords.latitude, coords.longitude];
        if (posicaoRef.current) mapa.removeLayer(posicaoRef.current);
        posicaoRef.current = L.layerGroup([
          L.circle(ponto, { radius: 300, color: '#2e7d32', fillOpacity: 0.2 }),
          L.circleMarker(ponto, { radius: 8, color: '#fff', fillColor: '#1565c0', fillOpacity: 1 }),
        ]).addTo(mapa);
        mapa.flyTo(ponto, 16);
        setMensagem('');
      },
      () => setMensagem('Não foi possível obter a sua localização. Confira a permissão do navegador.'),
      { timeout: 12000 },
    );
  }

  return (
    <main className="pm2-app">
      <div className="pm2-map" ref={elemento} aria-label="Mapa de São Luís" />
      <section className="pm2-panel">
        <h1>Meus Lugares</h1>
        <div className="pm2-buttons">
          <button type="button" onClick={irParaMinhaLocalizacao}>Minha localização</button>
          <button type="button" className="pm2-secondary" onClick={trocarTipoMapa}>Mapa: {tipo}</button>
        </div>
        <p>Pressione e segure o mapa ou clique com o botão direito para adicionar um marcador.</p>
        <p>Arraste um marcador para movê-lo.</p>
        {mensagem && <p className="pm2-message" role="status">{mensagem}</p>}
        <div className="pm2-counter"><span>Marcadores</span><strong>{contador}</strong></div>
      </section>
    </main>
  );
}
