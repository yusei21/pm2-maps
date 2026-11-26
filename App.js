import React, { useRef, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { PISTAS } from './pistas';

const ZOOM = { latitudeDelta: 0.03, longitudeDelta: 0.03 };
const INTERLAGOS = PISTAS.find(p => p.circuito === 'Interlagos');
const regiao = pista => ({ latitude: pista.lat, longitude: pista.lng, ...ZOOM });

function MapaF1() {
  const mapRef = useRef(null);
  const pronta = useRef(false);
  const pendente = useRef(null);
  const [selecionada, setSelecionada] = useState(INTERLAGOS);

  function irParaPista(pista) {
    setSelecionada(pista);
    if (pronta.current) {
      mapRef.current?.animateToRegion(regiao(pista), 1000);
    } else {
      pendente.current = pista;
    }
  }

  function mapaPronto() {
    pronta.current = true;
    if (pendente.current) {
      mapRef.current?.animateToRegion(regiao(pendente.current), 1000);
      pendente.current = null;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <MapView ref={mapRef} style={styles.mapa} initialRegion={regiao(INTERLAGOS)}
        onMapReady={mapaPronto}>
        {PISTAS.map(pista => (
          <Marker key={pista.id}
            coordinate={{ latitude: pista.lat, longitude: pista.lng }}
            title={'GP ' + pista.gp}
            description={pista.circuito + ' • ' + pista.data}
            pinColor={pista.id === selecionada.id ? '#FFD700' : '#E10600'}
            onPress={() => irParaPista(pista)} />
        ))}
      </MapView>
      <View style={styles.card}>
        <Text style={styles.cardRodada}>Rodada {selecionada.id} de {PISTAS.length}</Text>
        <Text style={styles.cardTitulo}>GP {selecionada.gp}</Text>
        <Text style={styles.cardTexto}>{selecionada.circuito} — {selecionada.cidade}</Text>
        <Text style={styles.cardTexto}>Corrida: {selecionada.data}/2026</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={styles.lista} contentContainerStyle={styles.listaConteudo}>
        {PISTAS.map(pista => (
          <TouchableOpacity key={pista.id} accessibilityRole="button"
            accessibilityState={{ selected: pista.id === selecionada.id }}
            style={[styles.botao, pista.id === selecionada.id && styles.botaoAtivo]}
            onPress={() => irParaPista(pista)}>
            <Text style={styles.botaoTexto}>{pista.gp}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><MapaF1 /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#15151e' },
  mapa: { flex: 1 },
  card: { backgroundColor: '#15151e', paddingHorizontal: 16, paddingTop: 12,
    borderTopWidth: 3, borderTopColor: '#e10600' },
  cardRodada: { color: '#aaa', fontSize: 12 },
  cardTitulo: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  cardTexto: { color: '#ddd', fontSize: 14 },
  lista: { flexGrow: 0, flexShrink: 0, backgroundColor: '#15151e', paddingVertical: 12 },
  listaConteudo: { paddingHorizontal: 10, alignItems: 'center' },
  botao: { backgroundColor: '#38383f', paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: 20, marginRight: 8, minHeight: 44, justifyContent: 'center' },
  botaoAtivo: { backgroundColor: '#e10600' },
  botaoTexto: { color: '#fff', fontWeight: '600' },
});
