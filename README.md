# AppNotas

Aplicación móvil de notas construida con **React Native + Expo**.  
Incluye creación, edición y eliminación de notas, búsqueda y filtrado, vista en grid/lista, navegación entre pantallas y persistencia local.

## Características

- ✅ **CRUD de notas**: crear, editar y eliminar.
- ✅ **Búsqueda en tiempo real** por título o contenido.
- ✅ **Filtros rápidos**: Todas, Favoritas y Hoy.
- ✅ **Cambio de vista** entre **Grid** y **Lista**.
- ✅ **Favoritas** con toggle en cada tarjeta.
- ✅ **Persistencia local** con `AsyncStorage`.
- ✅ **Navegación** con stack entre Home y Editor.

## Stack técnico

- **Expo SDK 54**
- **React Native 0.81.5**
- **React 19**
- **React Navigation (native stack)**
- **AsyncStorage** para almacenamiento local

## Estructura del proyecto

```bash
AppNotas/
├── App.js
├── components/
│   ├── EmptyState.js
│   └── NoteCard.js
├── screens/
│   ├── HomeScreen.js
│   └── EditorScreen.js
├── utils/
│   ├── constants.js
│   └── formatDate.js
├── assets/
├── app.json
├── index.js
└── package.json
```

## Requisitos

- Node.js 18+
- npm 9+
- Expo CLI (vía `npx expo`)
- Para Android/iOS nativo: Android Studio / Xcode configurados

## Instalación

```bash
npm install
```

## Ejecución

### Modo desarrollo (recomendado)

```bash
npm start
```

Desde el menú de Expo puedes abrir:
- Android Emulator
- iOS Simulator
- Expo Go (QR)
- Web

### Web

```bash
npm run web
```

### Build nativo local (requiere entorno nativo)

```bash
npm run android
npm run ios
```

## Scripts disponibles

- `npm start` → levanta el servidor de Expo.
- `npm run web` → ejecuta versión web.
- `npm run android` → compila/ejecuta Android nativo (`expo run:android`).
- `npm run ios` → compila/ejecuta iOS nativo (`expo run:ios`).

## Persistencia de datos

Las notas se guardan localmente en el dispositivo usando `@react-native-async-storage/async-storage` con la clave:

- `APP_NOTAS_ITEMS_V1`

## Flujo de pantallas

1. **Home**
   - Lista de notas
   - Búsqueda
   - Filtros
   - Cambio Grid/Lista
   - Acceso a crear nota
2. **Editor**
   - Crear o editar nota
   - Marcar como favorita
   - Guardar cambios

## Convenciones del proyecto

- Componentes reutilizables en `components/`
- Pantallas en `screens/`
- Utilidades y constantes en `utils/`
- Estado principal y persistencia en `App.js`

## Próximas mejoras sugeridas

- Etiquetas y categorías personalizadas
- Ordenamiento avanzado (fecha/título)
- Modo oscuro/claro configurable
- Exportar/importar notas
- Tests de componentes y lógica de estado

## Licencia

Uso educativo/personal.
