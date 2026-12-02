# Resttek: guía para agentes

## Arranque

- Requisitos documentados: Node.js 22+ y npm 10+. Es un monorepo de npm workspaces: ejecuta `npm install` solo desde la raíz.
- Datos y desarrollo: `npm run seed`, `npm run dev:api` (:3000) y, en otra terminal, `npm run dev:admin` (:4200), `npm run dev:empleados` (:4201) o `npm run dev:clientes` (:4202). Los frontends redirigen `/api` a la API; arráncala también.
- **No ejecutes `seed` como si fuera idempotente**, aunque el README lo afirme: solo deduplica usuarios y restaurantes; ingredientes, platos y pedidos usan UUID nuevos y se duplican en cada ejecución.

## Verificación

```bash
npm test                         # Tests de la API; web-admin usa Playwright para sus pruebas E2E
npm run playwright:install -w @resttek/web-admin
npm run test:e2e -w @resttek/web-admin
npm run test:e2e:video -w @resttek/web-admin  # Genera test-results/**/video.webm
npm run test -w @resttek/api -- src/services/order.service.test.ts
npm run test -w @resttek/api -- src/services/order.service.test.ts -t "nombre del test"
npm exec -w @resttek/api -- tsc --noEmit
npm run build -w @resttek/web-admin       # Análogo para web-clientes/web-empleados
npm run build --workspaces --if-present   # Build de los tres frontends
```

- No hay scripts de lint ni typecheck en los manifiestos. Los builds de Angular son la comprobación de TypeScript y plantillas estrictas de cada frontend.

## API y SQLite

- `src/server.ts` inicializa SQLite y arranca Express; `src/app.ts` monta las rutas. Mantén los dos estilos existentes: DDD/hexagonal únicamente en `src/contexts/employee/`; `restaurant`, `dish`, `ingredient` y `order` usan `models/`, `repositories/`, `services/`, `controllers/` y `routes/` transversales. No migres un dominio al otro estilo como parte de un cambio funcional.
- La composición de dependencias vive en las rutas (excepto `employee`, que usa `infrastructure/http/dependencies.ts`). Los routers anidados necesitan `Router({ mergeParams: true })` para conservar `:restaurantId`.
- La API es ESM: conserva los alias de `tsconfig.json` y la extensión `.js` en imports aunque el archivo fuente sea `.ts`.
- `Database` elige su ruta al construirse: `:memory:` con `NODE_ENV=test`, si no `packages/api/resttek.db`. En tests de repositorios, fija el entorno antes de `new Database()`, ejecuta `initialize()` y cierra la conexión en `afterAll`.
- El esquema se crea con `CREATE TABLE IF NOT EXISTS`; no hay migraciones que alteren tablas existentes. Un cambio de columnas exige recrear o migrar explícitamente la base local, no solo reiniciar la API.

## Frontends

- Angular standalone y signals, pero respeta el patrón local: `web-admin` y `web-empleados` ponen el estado remoto en stores y convierten HTTP con `firstValueFrom`; `web-clientes` consume servicios con `.subscribe()` y solo usa `CartStore` para estado local.
- `@resttek/web-shared` se consume directamente desde `src/index.ts`, sin build propio. Exporta ahí cualquier API pública nueva y reinicia el dev server del frontend tras cambiar la librería.
- Los estilos globales están duplicados en los tres `packages/web-*/src/styles.css`. `web-shared/src/lib/styles/base.css` no se importa: para un cambio visual común, actualiza las tres copias activas, no solo esa base.
- Los valores de rol mezclan idiomas: usa exactamente `admin`, `manager`, `camarero`, `cocinero` y `cliente`; el gerente es `manager`, no `gerente`.
