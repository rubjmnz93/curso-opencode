# Paquetes del monorepo Resttek

Este documento describe la relación entre los paquetes que conforman el monorepo, cómo arrancar cada uno y la URL en la que escuchan.

## Diagrama de arquitectura

```mermaid
flowchart TB
    subgraph Frontends
        A["@resttek/web-admin<br/>Administración"]
        E["@resttek/web-empleados<br/>Portal de empleados"]
        C["@resttek/web-clientes<br/>Portal de clientes"]
    end

    S["@resttek/web-shared<br/>Librería compartida"]
    API["@resttek/api<br/>Backend REST"]
    DB[("SQLite<br/>resttek.db")]

    A -->|usa| S
    E -->|usa| S
    C -->|usa| S

    A -->|/api proxy| API
    E -->|/api proxy| API
    C -->|/api proxy| API

    API -->|lee/escribe| DB
```

## Descripción de paquetes

| Paquete | Descripción |
|---------|-------------|
| `@resttek/api` | Backend REST construido con Express y TypeScript. Expone los endpoints de dominio (restaurantes, empleados, platos, ingredientes, pedidos, autenticación, etc.) y persiste la información en una base de datos SQLite. |
| `@resttek/web-admin` | Aplicación Angular dirigida a administradores y managers. Permite gestionar restaurantes, empleados, cartas, ingredientes y supervisar el negocio. |
| `@resttek/web-empleados` | Aplicación Angular para el personal del restaurante (camareros, cocineros, managers). Facilita la gestión de pedidos, cocina y sala. |
| `@resttek/web-clientes` | Aplicación Angular orientada a los clientes finales. Permite consultar la carta y realizar pedidos. |
| `@resttek/web-shared` | Librería compartida de componentes, servicios, utilidades y estilos comunes consumida por los tres frontends de Angular. No se arranca de forma independiente. |

## Cómo arrancar cada paquete

> Requisitos: Node.js 22+ y npm 10+. Las dependencias se instalan una sola vez desde la raíz con `npm install`.

| Paquete | Comando | URL de desarrollo |
|---------|---------|-------------------|
| `@resttek/api` | `npm run dev:api` | http://localhost:3000 |
| `@resttek/web-admin` | `npm run dev:admin` | http://localhost:4200 |
| `@resttek/web-empleados` | `npm run dev:empleados` | http://localhost:4201 |
| `@resttek/web-clientes` | `npm run dev:clientes` | http://localhost:4202 |

### Notas importantes

- La API debe estar en ejecución antes de usar cualquier frontend, ya que estos redirigen las peticiones a `/api` mediante el proxy configurado en `proxy.conf.json`.
- Para poblar la base de datos con datos de prueba ejecuta `npm run seed` desde la raíz del monorepo.
- `@resttek/web-shared` no tiene servidor propio: se consume directamente desde `src/index.ts` y se compila junto a cada frontend que lo utiliza.
