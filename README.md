# Prueba técnica Dinahosting (Rama Angular)

Traducción a **Angular 19** de toda la prueba técnica ([Prueba Tca_PHP.pdf](Prueba%20Tca_PHP.pdf) · [versión en Markdown](PRUEBA_TECNICA.md)).

> La implementación original en PHP se conserva intacta en la rama `master`. En esta rama (`angular`), el **ejercicio 1 (originalmente PHP)** está traducido a **Angular + TypeScript** manteniendo la arquitectura SOLID (clases, herencia, interfaces, inyección de dependencias) y el modo CLI con el mismo contrato JSON.

## Contenido de la solución

- `src/app/core/fibonacci/` y `src/app/pages/angular-fibonacci/`: **Ejercicio 1 en Angular + TypeScript** (clases, herencia con `AbstractUtcRangeProvider`, interfaces `RangeProviderInterface` / `SequenceGeneratorInterface`, servicio `FibonacciEngineService` y `BigInteger` propio de precisión arbitraria hasta 256 dígitos sin depender de `BigInt` nativo).
- `src/cli/fibonacci.ts`: **CLI del Ejercicio 1** sobre Node.js usando exactamente el mismo dominio TypeScript que la vista Angular, con el mismo contrato JSON (`current_month`, `current_year`, `custom_range`).
- `src/app/pages/technical-test/`: vista integrada en Angular con toda la prueba técnica (preguntas teóricas, revisión de `indexAction` con su imagen y los tres enunciados).
- `JAVASCRIPT/`: **Ejercicio 2 en Vanilla JS** (ES6+, clases, herencia, `BigInteger` propio), servido también desde la app Angular y desde Nginx en `/JAVASCRIPT/index.html`.
- `CSS/`: **Ejercicio 3 en HTML5 + Bootstrap + SCSS sin JavaScript**, servido en `/CSS/index.html`.
- `Dockerfile` y `compose.yaml`: dockerización multietapa para ejecutar tanto la web (`web`) como el CLI aislado (`angular-cli`).

En ambos ejercicios de Fibonacci (`Angular` y `JAVASCRIPT`) el rango personalizado se normaliza automáticamente: funciona igual si la primera fecha es anterior, igual o posterior a la segunda, y soporta `ts:<bigint>` de hasta **256 dígitos**.

## Requisitos

- **Con Docker:** Docker y Docker Compose.
- **Sin Docker:** Node.js `>= 20.11.1` y npm (opcionalmente Python 3 para ejecutar `tests/test_static.py`).

## Ejecución con Docker

Construir y levantar la aplicación web (Angular + `/JAVASCRIPT/` + `/CSS/`):

```bash
docker compose up --build web
```

Después abre [http://localhost:8087](http://localhost:8087):

- Portada Angular: [http://localhost:8087/](http://localhost:8087/)
- Ejercicio 1 (Angular): [http://localhost:8087/angular](http://localhost:8087/angular)
- Ejercicio 2 (Vanilla JS): [http://localhost:8087/JAVASCRIPT/index.html](http://localhost:8087/JAVASCRIPT/index.html)
- Ejercicio 3 (HTML5 + Bootstrap sin JS): [http://localhost:8087/CSS/index.html](http://localhost:8087/CSS/index.html)
- Prueba técnica completa: [http://localhost:8087/prueba-tecnica](http://localhost:8087/prueba-tecnica)

Si el puerto `8087` ya está ocupado, puedes usar otro:

```bash
WEB_PORT=8081 docker compose up --build web
```

En PowerShell:

```powershell
$env:WEB_PORT=8081; docker compose up --build web
```

Ejecutar el CLI del ejercicio 1 en contenedor aislado (sin red, solo lectura, sin privilegios):

```bash
docker compose run --rm angular-cli "2026-06-01 00:00:00" "2026-06-30 23:59:59"
```

También con timestamps sintéticos extremos:

```bash
docker compose run --rm angular-cli "ts:123456789012345678901234567890" "ts:123456789012345678901234568500"
```

## Ejecución local sin Docker

Instalar dependencias:

```bash
npm install
```

### Servidor web Angular (incluye `/JAVASCRIPT/` y `/CSS/`)

```bash
npm start
```

Abre [http://localhost:4200](http://localhost:4200) (y también funcionan [http://localhost:4200/angular](http://localhost:4200/angular), [http://localhost:4200/JAVASCRIPT/index.html](http://localhost:4200/JAVASCRIPT/index.html), [http://localhost:4200/CSS/index.html](http://localhost:4200/CSS/index.html) y [http://localhost:4200/prueba-tecnica](http://localhost:4200/prueba-tecnica)).

### CLI del Ejercicio 1 sin Docker

```bash
npm run cli -- "2026-06-01 00:00:00" "2026-06-30 23:59:59"
```

O con rango sintético extremo:

```bash
npm run cli -- "ts:123456789012345678901234567890" "ts:123456789012345678901234568500"
```

### Compilación de producción

```bash
npm run build:all
```

## Pruebas automatizadas

Ejecutar todas las suites localmente:

```bash
npm test
```

O de forma individual:

```bash
npm run test:angular
npm run test:js
npm run test:static
```

## Seguridad

- Validación estricta de fechas UTC (`Y-m-d H:i:s`) y límite de 256 dígitos en timestamps sintéticos (`ts:<bigint>`).
- Renderizado seguro sin `innerHTML` tanto en Angular como en Vanilla JS.
- El formulario de login en `CSS/index.html` es una demostración sin backend ni JavaScript y no envía credenciales a terceros.
- Imagen web basada en `nginx:stable-alpine` que solo incluye el bundle compilado y los assets permitidos, con cabeceras `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` y `Cross-Origin-Resource-Policy`.
- Contenedor `angular-cli` aislado sin red (`network_mode: none`), sistema de archivos de solo lectura (`read_only: true`), usuario no privilegiado `node`, `cap_drop: [ALL]`, `no-new-privileges:true` y `pids_limit: 64`.
