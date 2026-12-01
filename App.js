import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

import { delegacias } from './delegacias';

const REGIAO_INICIAL = {
  latitude: -2.55,
  longitude: -44.24,
  latitudeDelta: 0.18,
  longitudeDelta: 0.18,
};

function TelaMapa() {
  const mapa = useRef(null);
  const [mostrarLocalizacao, setMostrarLocalizacao] = useState(false);

  // Solicita permissão e centraliza o mapa na posição atual.
  async function localizarUsuario() {
    try {
      const permissao = await Location.requestForegroundPermissionsAsync();

      if (permissao.status !== 'granted') {
        Alert.alert('Localização', 'Permita o acesso à sua localização.');
        return;
      }

      setMostrarLocalizacao(true);

      const { coords } = await Location.getCurrentPositionAsync({});

      mapa.current?.animateToRegion({
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      }, 500);
    } catch {
      Alert.alert('Localização', 'Não foi possível obter sua posição.');
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Delegacia Fácil</Text>
        <Text style={estilos.subtitulo}>São Luís, Maranhão</Text>
      </View>

      <MapView
        ref={mapa}
        style={estilos.mapa}
        initialRegion={REGIAO_INICIAL}
        showsUserLocation={mostrarLocalizacao}
      >
        {/* Cada delegacia é representada por um marcador. */}
        {delegacias.map((delegacia) => (
          <Marker
            key={delegacia.id}
            coordinate={delegacia.coordenadas}
            title={delegacia.nome}
            description={delegacia.endereco}
            pinColor="#142c48"
          />
        ))}
      </MapView>

      <View style={estilos.rodape}>
        <Text style={estilos.instrucao}>
          Toque em um marcador para ver o endereço.
        </Text>
        <Text style={estilos.aviso}>Posições aproximadas.</Text>

        <TouchableOpacity
          style={estilos.botao}
          onPress={localizarUsuario}
          accessibilityRole="button"
        >
          <Text style={estilos.textoBotao}>Minha localização</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <TelaMapa />
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: '#142c48',
  },
  cabecalho: {
    padding: 20,
  },
  titulo: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '700',
  },
  subtitulo: {
    color: '#cbd5e1',
    fontSize: 14,
    marginTop: 4,
  },
  mapa: {
    flex: 1,
  },
  rodape: {
    backgroundColor: '#ffffff',
    padding: 16,
    gap: 8,
  },
  instrucao: {
    color: '#142c48',
    fontSize: 14,
    textAlign: 'center',
  },
  aviso: {
    color: '#64748b',
    fontSize: 12,
    textAlign: 'center',
  },
  botao: {
    backgroundColor: '#142c48',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  textoBotao: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
});
