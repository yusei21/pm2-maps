# Meus Lugares

Aplicativo do tutorial de integração de mapas com React Native, usando Expo SDK 58.

## Executar

Com Node.js 22.13 ou superior, instale as dependências:

```sh
npm install
```

### No navegador

```sh
npx expo start --web
```

Ou `npm run web`. Abra o endereço local informado pelo Expo (normalmente http://localhost:8081). O navegador precisa de conexão com a internet para carregar os mapas. A localização depende da permissão do navegador; localhost permite geolocalização.

### Android/iOS

```sh
npx expo start
```

Escaneie o QR Code com o Expo Go compatível. Se necessário, use `npx expo start --tunnel`.

A versão móvel permanece em `App.js`, usando react-native-maps. A versão web, selecionada automaticamente pelo Expo em `App.web.js`, usa Leaflet com mapas OpenStreetMap e Esri porque react-native-maps não oferece a implementação web utilizada neste projeto.

O mapa abre no centro histórico de São Luís com três marcadores. Segure o mapa (ou clique com o botão direito no navegador) para adicionar lugares, arraste os pinos, toque no balão para detalhes e use os botões para localização e tipo de mapa. A linha liga os lugares e o círculo de 300 m aparece após obter a localização.

Builds próprios Android exigem configuração da chave do Google Maps; não publique a chave no GitHub.
