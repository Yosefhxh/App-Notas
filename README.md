# AppNotas

Aplicación móvil de notas desarrollada con **React Native + Expo** para crear, organizar y editar notas de forma rápida, visual y sin conexión.

## Resumen

AppNotas está enfocada en productividad personal con una experiencia simple:

- Creación y edición de notas con contenido enriquecido.
- Búsqueda instantánea por título o contenido.
- Filtros por estado (todas, favoritas y hoy).
- Reordenamiento manual por arrastre.
- Persistencia local para uso offline.

## Funcionalidades principales

### 1) Gestión completa de notas (CRUD)

- Crear nota nueva desde el botón flotante.
- Editar nota al tocar cualquier tarjeta.
- Eliminar nota desde swipe, botón de eliminar o acciones rápidas.
- Guardado automático en almacenamiento local.

### 2) Búsqueda y filtrado

- Búsqueda en tiempo real por:
   - Título
   - Contenido de la nota (se limpia HTML para comparar texto)
- Filtros disponibles:
   - **Todas**
   - **Favoritas**
   - **Hoy** (notas actualizadas en el día actual)

### 3) Organización visual

- Cambio entre vista **Grid** y **Lista**.
- Reordenamiento de notas con **drag & drop** cuando:
   - El filtro es “Todas”.
   - No hay texto activo en búsqueda.

### 4) Favoritas y acciones rápidas

- Marcar/quitar favorita desde:
   - Ícono de estrella en la tarjeta.
   - Doble tap sobre la tarjeta.
   - Menú de acciones rápidas.
- Acciones rápidas por pulsación larga:
   - Marcar favorita / quitar favorita
   - Editar
   - Mover
   - Eliminar

### 5) Contenido enriquecido e imágenes

- Editor enriquecido con `react-native-pell-rich-editor` (si `WebView` está disponible).
- Fallback automático a `TextInput` multilinea si el editor enriquecido no está disponible.
- Extracción de imagen desde HTML (`<img src="...">`) para vista previa.
- Zoom en imagen de la tarjeta con gesto **pinch-to-zoom**.

### 6) Persistencia local

- Las notas se almacenan en `AsyncStorage` con la clave:
   - `APP_NOTAS_ITEMS_V1`
- Datos guardados por nota:
   - `id`, `title`, `content`, `imageUrl`, `favorite`, `color`, `createdAt`, `updatedAt`

## Guía de uso de la app

### Pantalla Home

En la pantalla principal puedes:

1. Ver todas tus notas.
2. Buscar por texto.
3. Filtrar por categoría.
4. Cambiar entre Grid y Lista.
5. Reordenar notas (mantener pulsado y arrastrar).
6. Abrir acciones rápidas con pulsación larga.
7. Crear nueva nota con el botón `＋`.

### Pantalla Editor

En el editor puedes:

1. Escribir o modificar el título.
2. Escribir contenido enriquecido o texto normal.
3. Marcar la nota como favorita.
4. Visualizar imagen detectada en el contenido.
5. Guardar la nota para volver a Home.

## Arquitectura del proyecto

```bash
AppNotas/
├── App.js                  # Estado global de notas, navegación y persistencia
├── screens/
│   ├── HomeScreen.js       # Listado, búsqueda, filtros, drag&drop
│   └── EditorScreen.js     # Creación/edición de nota
├── components/
│   ├── NoteCard.js         # Tarjeta de nota con gestos y acciones
│   └── EmptyState.js       # Estado vacío
├── utils/
│   ├── constants.js        # Clave de storage, colores y filtros
│   └── formatDate.js       # Formateo de fecha en es-MX
├── app.json                # Configuración Expo
└── package.json            # Scripts y dependencias
```

## Herramientas y tecnologías utilizadas

### Core

- **Expo SDK 54**
- **React 19**
- **React Native 0.81.5**

### Navegación

- `@react-navigation/native`
- `@react-navigation/native-stack`

### Almacenamiento local

- `@react-native-async-storage/async-storage`

### Gestos, animaciones y listas

- `react-native-gesture-handler`
- `react-native-reanimated`
- `react-native-draggable-flatlist`

### Edición enriquecida

- `react-native-pell-rich-editor`
- `react-native-webview`

### Compatibilidad multiplataforma

- iOS
- Android
- Web (modo Expo Web)

## Requisitos de entorno

- Node.js 18+
- npm 9+
- Xcode (para iOS local)
- Android Studio (para Android local)

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

Opciones disponibles desde scripts:

```bash
npm run web
npm run android
npm run ios
```

## Scripts del proyecto

- `npm start`: inicia servidor de desarrollo Expo.
- `npm run web`: abre la app en navegador.
- `npm run android`: ejecuta build/despliegue Android local.
- `npm run ios`: ejecuta build/despliegue iOS local.

## Configuración de app (Expo)

Archivo `app.json`:

- Orientación: portrait.
- UI style: light.
- New Architecture: habilitada.
- Soporte iOS tablet: habilitado.

## Estado actual del proyecto

AppNotas ya incluye un flujo funcional de productividad personal con persistencia local y edición enriquecida. Está lista para uso individual y como base para futuras mejoras (sincronización en nube, autenticación, etiquetas, etc.).

## Autor

Desarrollado por **Joseph Reynoso**.
