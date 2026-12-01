import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';

const CENTER = {
  latitude: -2.53,
  longitude: -44.30,
  latitudeDelta: 0.15,
  longitudeDelta: 0.15,
};

const UNITS = [
  { id: '1', name: 'Delegacia Especial da Mulher', type: 'Mulher' },
  { id: '2', name: '1º Distrito Policial', type: 'Civil' },
  { id: '3', name: 'Delegacia de Roubos e Furtos', type: 'Especializada' },
  { id: '4', name: 'Delegacia de Polícia Civil', type: 'Civil' },
];

const FILTERS = ['Todas', 'Civil', 'Mulher', 'Especializada'];

function query(unit) {
  return unit.name + ', São Luís, Maranhão, Brasil';
}

// Fórmula de Haversine: distância em linha reta, em quilômetros.
function distance(a, b) {
  const rad = (value) => value * Math.PI / 180;
  const dlat = rad(b.latitude - a.latitude);
  const dlon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dlat / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(dlon / 2) ** 2;

  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, h)));
}

function Main() {
  const map = useRef(null);

  const [position, setPosition] = useState(null);
  const [units, setUnits] = useState(UNITS);
  const [filter, setFilter] = useState('Todas');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [satellite, setSatellite] = useState(false);
  const [message, setMessage] = useState(
    'Autorize a localização para buscar unidades no mapa.'
  );

  async function locate() {
    setBusy(true);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== 'granted') {
        setMessage(
          'Permissão negada. Você pode pesquisar unidades e abrir o mapa externo.'
        );
        return;
      }

      try {
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setPosition(current.coords);
      } catch {
        // A busca ainda pode funcionar sem a posição atual.
      }

      const found = [];

      for (const unit of UNITS) {
        try {
          const results = await Location.geocodeAsync(query(unit));
          const coords = results[0];

          const isNearby =
            coords &&
            Math.abs(coords.latitude - CENTER.latitude) < 0.2 &&
            Math.abs(coords.longitude - CENTER.longitude) < 0.2;

          found.push(
            isNearby
              ? {
                  ...unit,
                  coords: {
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                  },
                }
              : unit
          );
        } catch {
          found.push(unit);
        }
      }

      setUnits(found);
      setMessage(
        'Resultados de busca aproximados. Confira a unidade no mapa externo.'
      );
    } catch {
      setMessage('Não foi possível obter a localização. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    locate();
  }, []);

  const visible = useMemo(
    () =>
      units
        .filter(
          (unit) =>
            (filter === 'Todas' || unit.type === filter) &&
            unit.name.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a, b) => {
          if (!position) return 0;

          const first = a.coords ? distance(position, a.coords) : Infinity;
          const second = b.coords ? distance(position, b.coords) : Infinity;

          return first - second;
        }),
    [units, filter, search, position]
  );

  const nearest = visible.find((unit) => unit.coords);

  function choose(unit) {
    setSelected(unit);

    if (unit.coords) {
      map.current?.animateToRegion(
        {
          ...unit.coords,
          latitudeDelta: 0.018,
          longitudeDelta: 0.018,
        },
        450
      );
    }
  }

  function centerOnUser() {
    if (!position) {
      locate();
      return;
    }

    map.current?.animateToRegion({
      latitude: position.latitude,
      longitude: position.longitude,
      latitudeDelta: 0.025,
      longitudeDelta: 0.025,
    });
  }

  function route(unit) {
    const url =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(query(unit));

    Linking.openURL(url).catch(() =>
      Alert.alert('Não foi possível abrir o mapa')
    );
  }

  function callEmergency() {
    Alert.alert('Emergência', 'Ligar para 190?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Ligar',
        onPress: () =>
          Linking.openURL('tel:190').catch(() =>
            Alert.alert('Não foi possível abrir o telefone')
          ),
      },
    ]);
  }

  function renderUnit({ item: unit }) {
    return (
      <TouchableOpacity style={s.item} onPress={() => choose(unit)}>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{unit.name}</Text>
          <Text style={s.note}>
            {unit.type}
            {position && unit.coords
              ? ' · ' + distance(position, unit.coords).toFixed(1) + ' km em linha reta'
              : ''}
          </Text>
        </View>
        <Text style={s.link}>Ver</Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <Text style={s.brand}>Delegacia Fácil</Text>
        <Text style={s.sub}>Encontre unidades policiais em São Luís</Text>
      </View>

      <TextInput
        style={s.input}
        placeholder="Buscar delegacia"
        placeholderTextColor="#64748b"
        value={search}
        onChangeText={setSearch}
      />

      <View style={s.filters}>
        {FILTERS.map((category) => (
          <TouchableOpacity
            key={category}
            onPress={() => setFilter(category)}
            style={[s.chip, filter === category && s.active]}
          >
            <Text
              style={{
                color: filter === category ? 'white' : '#183451',
                fontSize: 12,
                fontWeight: '600',
              }}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.mapWrap}>
        <MapView
          ref={map}
          style={StyleSheet.absoluteFillObject}
          initialRegion={CENTER}
          showsUserLocation={!!position}
          mapType={satellite ? 'satellite' : 'standard'}
        >
          {visible.filter((unit) => unit.coords).map((unit) => (
            <Marker
              key={unit.id}
              coordinate={unit.coords}
              pinColor={unit.type === 'Mulher' ? '#9333ea' : '#164e83'}
              onPress={() => setSelected(unit)}
            >
              <Callout>
                <Text>{unit.name}</Text>
              </Callout>
            </Marker>
          ))}
        </MapView>

        <View style={s.mapButtons}>
          <TouchableOpacity style={s.control} onPress={centerOnUser}>
            <Text>Minha localização</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.control}
            onPress={() => setSatellite((value) => !value)}
          >
            <Text>{satellite ? 'Mapa' : 'Satélite'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.panel}>
        <Text style={s.heading}>Unidades policiais</Text>
        <Text style={s.note}>{message}</Text>

        {busy && <ActivityIndicator color="#2563eb" />}

        {position && nearest && (
          <TouchableOpacity onPress={() => choose(nearest)}>
            <Text style={s.link}>Ver unidade estimada mais próxima</Text>
          </TouchableOpacity>
        )}

        {selected && (
          <View style={s.detail}>
            <Text style={s.name}>{selected.name}</Text>
            <Text style={s.note}>{selected.type} · São Luís, MA</Text>
            <TouchableOpacity style={s.primary} onPress={() => route(selected)}>
              <Text style={s.white}>Abrir no Google Maps</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <Text style={s.link}>Fechar detalhes</Text>
            </TouchableOpacity>
          </View>
        )}

        <FlatList
          data={visible}
          keyExtractor={(unit) => unit.id}
          renderItem={renderUnit}
          ListEmptyComponent={
            <Text style={s.note}>Nenhuma unidade encontrada.</Text>
          }
        />

        <TouchableOpacity style={s.emergency} onPress={callEmergency}>
          <Text style={s.emergencyText}>Emergência · 190</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  header: {
    backgroundColor: '#142c48',
    padding: 20,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    color: 'white',
  },
  sub: {
    color: '#cbd5e1',
    marginTop: 4,
  },
  input: {
    backgroundColor: 'white',
    margin: 12,
    padding: 12,
    borderRadius: 12,
    color: '#142c48',
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: '#e2e8f0',
  },
  active: {
    backgroundColor: '#142c48',
  },
  mapWrap: {
    flex: 1,
    minHeight: 180,
  },
  mapButtons: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    gap: 6,
  },
  control: {
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 8,
  },
  panel: {
    flex: 1,
    padding: 14,
    backgroundColor: 'white',
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: '#142c48',
  },
  note: {
    fontSize: 12,
    color: '#64748b',
    marginVertical: 3,
  },
  link: {
    color: '#2563eb',
    fontWeight: '600',
    paddingVertical: 6,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
  },
  name: {
    fontWeight: '700',
    color: '#142c48',
  },
  detail: {
    backgroundColor: '#f1f5f9',
    padding: 12,
    borderRadius: 10,
  },
  primary: {
    backgroundColor: '#142c48',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  white: {
    color: 'white',
    fontWeight: '700',
  },
  emergency: {
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderRadius: 10,
  },
  emergencyText: {
    color: '#b91c1c',
    fontWeight: '700',
  },
});
