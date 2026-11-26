# PM2 Maps — F1 2026

Aplicativo React Native com Expo e mapa interativo de 22 circuitos. Abre em Interlagos e permite selecionar uma pista pelo marcador ou pela lista horizontal.

## Executar

Requisitos: Node.js 22.13 ou superior, Git e Expo Go compatível com SDK 58.

```sh
npm install
npx expo install --check
npx expo start
```

Escaneie o QR Code no Expo Go (Android) ou na câmera do iPhone. Se houver problema de conexão, use `npx expo start --tunnel`. Para alinhar dependências, use `npx expo install --fix`.

O projeto suporta Android e iOS com react-native-maps e navegador com Leaflet/OpenStreetMap. Para abrir no navegador, execute `npx expo start --web` (ou pressione `w` no terminal do Expo). Para gerar uma versão web estática, use `npx expo export --platform web`. Não é necessária chave de mapas para testes no Expo Go. Builds próprios Android exigem configuração da chave do Google Maps, conforme a [documentação Expo](https://docs.expo.dev/versions/v58.0.0/sdk/map-view/).

As datas e coordenadas foram preservadas do código fornecido, sem validação do calendário oficial.
