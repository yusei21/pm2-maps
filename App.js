import React, { useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout, Circle, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';

const REGIAO_INICIAL = {
  latitude: -2.5297,
  longitude: -44.3028,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

const LUGARES_INICIAIS = [
  { id: 1, titulo: 'Palácio dos Leões', descricao: 'Sede do governo do Maranhão', coordenada: { latitude: -2.5283, longitude: -44.3066 } },
  { id: 2, titulo: 'Praça Deodoro', descricao: 'Praça no centro da cidade', coordenada: { latitude: -2.5345, longitude: -44.2995 } },
  { id: 3, titulo: 'Teatro Arthur Azevedo', descricao: 'Teatro histórico do centro', coordenada: { latitude: -2.5302, longitude: -44.3020 } },
];

const TIPOS_DE_MAPA = ['standard', 'satellite', 'hybrid'];

function Mapa() {
  const mapRef = useRef(null);
  const [lugares, setLugares] = useState(LUGARES_INICIAIS);
  const [tipoMapa, setTipoMapa] = useState('standard');
  const [minhaPosicao, setMinhaPosicao] = useState(null);

  // Passo 4: pressionar e segurar no mapa cria um marcador novo
  function adicionarLugar(evento) {
    const coordenada = evento.nativeEvent.coordinate;
    setLugares(atual => [
      ...atual,
      {
        id: Date.now(),
        titulo: 'Lugar ' + (atual.length + 1),
        descricao: 'Segure e arraste para mudar de posição',
        coordenada,
      },
    ]);
  }

  // Passo 4: guarda a nova posição depois de arrastar um marcador
  function moverLugar(id, coordenada) {
    setLugares(atual => atual.map(l => (l.id === id ? { ...l, coordenada } : l)));
  }

  // Passo 5: pede permissão, pega a posição e move o mapa até ela
  async function irParaMinhaLocalizacao() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão negada', 'Sem permissão não dá para mostrar onde você está.');
      return;
    }
    const posicao = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = posicao.coords;
    setMinhaPosicao({ latitude, longitude });
    mapRef.current?.animateToRegion(
      { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      1000
    );
  }

  // Passo 6: alterna entre mapa padrão, satélite e híbrido
  function trocarTipoMapa() {
    const proximo = (TIPOS_DE_MAPA.indexOf(tipoMapa) + 1) % TIPOS_DE_MAPA.length;
    setTipoMapa(TIPOS_DE_MAPA[proximo]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.mapa}
        initialRegion={REGIAO_INICIAL}
        mapType={tipoMapa}
        showsUserLocation={minhaPosicao !== null}
        onLongPress={adicionarLugar}
      >
        {lugares.map(lugar => (
          <Marker
            key={lugar.id}
            coordinate={lugar.coordenada}
            pinColor="red"
            draggable
            onDragEnd={e => moverLugar(lugar.id, e.nativeEvent.coordinate)}
          >
            <Callout onPress={() => Alert.alert(lugar.titulo, lugar.descricao)}>
              <View style={styles.balao}>
                <Text style={styles.balaoTitulo}>{lugar.titulo}</Text>
                <Text>{lugar.descricao}</Text>
                <Text style={styles.balaoDica}>Toque para ver detalhes</Text>
              </View>
            </Callout>
          </Marker>
        ))}
        {/* Passo 7: linha ligando os lugares na ordem da lista */}
        <Polyline
          coordinates={lugares.map(l => l.coordenada)}
          strokeColor="#1565c0"
          strokeWidth={3}
        />
        {/* Passo 7: círculo de 300 m ao redor da sua posição */}
        {minhaPosicao && (
          <Circle
            center={minhaPosicao}
            radius={300}
            strokeColor="#2e7d32"
            fillColor="rgba(46, 125, 50, 0.2)"
          />
        )}
      </MapView>
      <View style={styles.painel}>
        <Text style={styles.titulo}>Meus Lugares</Text>
        <View style={styles.barra}>
          <TouchableOpacity style={styles.botao} onPress={irParaMinhaLocalizacao}>
            <Text style={styles.botaoTexto}>Minha localização</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.botao, styles.botaoSecundario]} onPress={trocarTipoMapa}>
            <Text style={styles.textoSecundario}>Mapa: {tipoMapa}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.ajuda}>Pressione e segure o mapa para adicionar um marcador.</Text>
        <Text style={styles.ajuda}>Pressione e segure o marcador para movê-lo.</Text>
        <View style={styles.contador}>
          <Text style={styles.contadorLabel}>Marcadores</Text>
          <Text style={styles.contadorValor}>{lugares.length}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Mapa />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#101010' },
  mapa: { flex: 1 },
  balao: { width: 180, padding: 4 },
  balaoTitulo: { fontWeight: 'bold', fontSize: 15 },
  balaoDica: { color: '#1565c0', marginTop: 4, fontSize: 12 },
  painel: { backgroundColor: '#101010', paddingHorizontal: 16, paddingVertical: 14 },
  titulo: { color: '#F5F5F5', fontSize: 20, fontWeight: '600', marginBottom: 12 },
  barra: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  botao: {
    flex: 1, backgroundColor: '#22C55E', minHeight: 48,
    paddingVertical: 10, paddingHorizontal: 8, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  botaoTexto: { color: '#101010', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  botaoSecundario: { backgroundColor: '#1C1C1C', borderWidth: 1, borderColor: '#353535' },
  textoSecundario: { color: '#F5F5F5', fontSize: 14, fontWeight: '600', textAlign: 'center' },
  ajuda: { color: '#A3A3A3', fontSize: 12, lineHeight: 18, marginBottom: 4 },
  contador: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: '#292929', marginTop: 8, paddingTop: 10,
  },
  contadorLabel: { color: '#D4D4D4', fontSize: 14 },
  contadorValor: { color: '#22C55E', fontSize: 22, fontWeight: '600' },
});
