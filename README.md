# Delegacia Fácil — SLZ

Aplicativo de integração de mapas com React Native e Expo.

## Funcionalidades

- Mapa interativo de São Luís.
- Cinco marcadores com nomes e endereços.
- Localização do usuário mediante permissão.
- Centralização do mapa na posição atual.

## Executar

```bash
npm install
npx expo install --fix
npx expo start
```

Abra o projeto no Expo Go compatível com o SDK.

## Estrutura

```text
App.js         # Tela, mapa e localização
delegacias.js  # Dados fixos dos marcadores
app.json       # Configuração do Expo
index.js       # Ponto de entrada
package.json   # Dependências
```

## Conceitos demonstrados

- MapView e initialRegion: exibição e região inicial do mapa.
- Marker, coordinate, title e description: pontos e informações.
- expo-location: permissão e posição do dispositivo.
- useRef e animateToRegion: controle da câmera.

## Fontes dos dados

- [Polícia Civil do Maranhão — delegacias na capital](https://www.policiacivil.ma.gov.br/delegacias/delegacias-na-capital-2025/): endereços.
- [Correctional Atlas](https://correctionalatlas.com/pt/brasil/maranhao/sao-luis/): coordenadas aproximadas, a conferir em campo.

Os dados ficam no arquivo delegacias.js. Não há backend nem geocodificação em tempo de execução.
