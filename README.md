# Delegacia Fácil — SLZ

Aplicativo mobile para localizar unidades policiais em São Luís, Maranhão, desenvolvido com React Native e Expo.

## Funcionalidades

- Mapa interativo com marcadores por categoria.
- Pesquisa e filtros de unidades policiais.
- Localização atual mediante autorização.
- Distância estimada em linha reta.
- Visualização normal e por satélite.
- Abertura da unidade no Google Maps.
- Contato de emergência pelo número 190.

## Tecnologias

| Tecnologia | Finalidade |
| --- | --- |
| React Native | Interface mobile |
| Expo | Ambiente de desenvolvimento |
| react-native-maps | Mapa e marcadores |
| expo-location | Localização e geocodificação |

## Instalação

Pré-requisitos: Node.js, npm e Expo Go compatível com o SDK do projeto.

```bash
git clone https://github.com/yusei21/pm2-maps.git
cd pm2-maps
npm install
npx expo install --fix
npx expo start
```

Escaneie o QR Code com o Expo Go e autorize a localização quando solicitado.

## Estrutura

```text
pm2-maps/
├── App.js        # Interface, mapa e lógica da aplicação
├── app.json      # Configurações do Expo
├── index.js      # Ponto de entrada
├── package.json  # Dependências e scripts
└── README.md     # Documentação
```

## Dados das unidades

Os registros iniciais são exemplos de busca por nome. As coordenadas são obtidas por geocodificação quando disponível e precisam ser verificadas. Telefones e horários específicos não foram cadastrados.
