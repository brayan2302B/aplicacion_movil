# TaskManagerApp

A production-ready Android task management app built with React Native 0.84, TypeScript (strict), WatermelonDB (offline-first), Zustand, and two custom native Kotlin modules.

---

## Architecture Decisions

### State Management — Zustand
Zustand was chosen for its minimal boilerplate, excellent TypeScript inference, and trivially testable stores. Since WatermelonDB provides reactive data queries (via `observe()`), the Zustand store only manages UI state (filter, sync status) — not the task list itself.

### Local Database — WatermelonDB
WatermelonDB was chosen for:
- **Reactive queries**: `collection.query().observe()` auto-updates React components when the DB changes
- **Offline-first by design**: all reads come from the local SQLite DB; the API is only called during sync
- **Performance**: JSI-based SQLite adapter, lazy loading, batched writes

### Offline-First Pattern
1. On first launch (local DB is empty) → `SyncTasksUseCase` fetches from `https://dummyjson.com/todos`
2. All UI reads from WatermelonDB only (never directly from network)
3. Toggle completed → immediate `database.write()` → reactive subscription updates UI (optimistic)
4. Pull-to-refresh → re-runs `SyncTasksUseCase`, upserts API data, preserving local `attachmentUri`
5. Photo attachments are stored in the app-private directory and referenced by URI in the DB

### Clean Architecture
```
src/
├── domain/           # Pure TypeScript: models, repository interfaces, use cases
│   ├── models/       # Task.ts, TaskFilter, PhotoResult
│   ├── repositories/ # ITaskRepository interface
│   └── usecases/     # SyncTasksUseCase
├── data/             # Implementations: WatermelonDB, API
│   ├── api/          # todosApi.ts (typed fetch)
│   ├── database/     # schema.ts, index.ts (singleton DB)
│   ├── models/       # TaskModel.ts (WatermelonDB Model)
│   └── repositories/ # TaskRepository.ts
├── store/            # Zustand taskStore.ts
├── navigation/       # AppNavigator.tsx (React Navigation)
├── native/           # useCameraModule.ts (JS bridge hook)
└── ui/               # Screens and components
    ├── screens/      # DashboardScreen.tsx, TaskDetailScreen.tsx
    └── components/   # TaskItem, FilterBar, AvatarView
```

---

## Native Modules

### AvatarView (Kotlin ViewManager)
- `AvatarView.kt` — custom `View` that draws a circle with initials
- `AvatarViewManager.kt` — `SimpleViewManager` exposing `name` prop to JS
- Color is derived deterministically from `name.hashCode()` via HSL conversion
- Exposed in JS via `requireNativeComponent('AvatarView')`

### CameraModule (Kotlin NativeModule)
- `CameraModule.kt` — opens camera via `ACTION_IMAGE_CAPTURE` + FileProvider
- Runtime CAMERA permission request with graceful "denied" rejection
- Saves photos to `getFilesDir()/attachments/` (not gallery)
- Returns `{uri, fileName, size}` to JS or `null` on cancel
- Exposed in JS via `NativeModules.CameraModule.openCamera()`

---

## Installation & Running

### Prerequisites
- Node.js 18+
- Java 17
- Android SDK (API 34+), `ANDROID_HOME` set
- Android device or emulator with API 24+

### Steps
```bash
# 1. Clone and install
cd TaskManagerApp
npm install

# 2. Run on Android (debug)
npx react-native run-android
```

---

## Generating the Release Build

### 1. Keystore (included in repo for testing — replace for production)
```bash
# Already generated at: keystore/release.keystore
# Password: taskmanager123 | Alias: taskmanager
```

For production, generate your own:
```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore keystore/release.keystore \
  -alias taskmanager -keyalg RSA -keysize 2048 -validity 10000 \
  -storepass "YOUR_PASSWORD" -keypass "YOUR_PASSWORD" \
  -dname "CN=YourName,OU=Dev,O=Company,L=City,ST=State,C=CO"
```

Set env vars (optional — defaults to `taskmanager123` if not set):
```bash
set KEYSTORE_PASSWORD=taskmanager123
set KEY_ALIAS=taskmanager
set KEY_PASSWORD=taskmanager123
```

### 2. Build APK
```bash
cd android
./gradlew assembleRelease
# Output: android/app/build/outputs/apk/release/app-release.apk
```

### 3. Build AAB (Google Play)
```bash
cd android
./gradlew bundleRelease
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

### 4. Install on device
```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## Running Tests
```bash
npx jest --coverage
```
Test suites:
- `__tests__/domain/toggleTask.test.ts` — task toggle and filter logic
- `__tests__/data/syncService.test.ts` — API client (mocked fetch)
- `__tests__/store/taskStore.test.ts` — Zustand filter transitions

---

## Uso de IA (AI Usage)

### Herramientas usadas
- **Antigravity (Google DeepMind AI)**: Usado como asistente de desarrollo en par (pair programming)

### Para qué tareas
1. **Generación de boilerplate**: estructura de directorios, tsconfig, configuración de WatermelonDB schema y adapters
2. **Código de módulos nativos**: plantilla inicial de `SimpleViewManager` y `ReactContextBaseJavaModule` en Kotlin
3. **Lógica de sincronización offline-first**: estructura del `SyncTasksUseCase` y estrategia de upsert con `database.batch()`
4. **Configuración de build**: `signingConfigs` en build.gradle, `file_provider_paths.xml`, ` AndroidManifest`

### Mi supervisión fue clave en
1. **Validación de la arquitectura**: revisé que la separación domain → data → UI se respetara y que ningún componente de UI importara directamente desde la capa de API
2. **Corrección del módulo nativo de cámara**: ajusté el manejo de `ActivityEventListener` para evitar memory leaks al des-registrar el listener después del resultado
3. **Compatibilidad WatermelonDB + RN 0.84**: verifiqué que el adaptador JSI fuera compatible y que `@nozbe/with-observables` no se usara cuando la suscripción manual con `.observe()` era suficiente
4. **Selección de la versión correcta del CLI**: identifiqué que `@react-native-community/cli` era el comando correcto para RN 0.84+ (el `npx react-native init` ya está deprecado)
5. **Integridad del keystore**: decidí usar env vars con fallback en lugar de hardcodear contraseñas en build.gradle
