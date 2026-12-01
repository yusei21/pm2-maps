# Meus Lugares

Aplicativo do tutorial de integração de mapas com React Native, usando Expo SDK 58.

## Executar

Com Node.js 22.13 ou superior e Expo Go compatível:

```sh
npm install
npx expo install react-native-maps expo-location react-native-safe-area-context
npx expo start
```

Escaneie o QR Code no celular. Se necessário, use `npx expo start --tunnel`.

O mapa abre no centro histórico de São Luís com três marcadores. Segure o mapa para adicionar lugares, arraste os pinos, toque no balão para detalhes e use os botões para localização e tipo de mapa. A linha liga os lugares e o círculo de 300 m aparece após obter a localização.

Projeto nativo Android/iOS; não inclui suporte web. Builds próprios Android exigem configuração da chave do Google Maps; não publique a chave no GitHub.
