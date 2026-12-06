# Instalación reproducible de NEXO

## Requisitos

- Node.js **22.12 o superior** (`node --version`).
- npm 10 o superior (viene con Node).
- Git.

## Gestor elegido: npm

El repositorio usa **npm** y guarda **un solo lockfile: `package-lock.json`**.
No se suben `pnpm-lock.yaml` ni `yarn.lock`.

### Por qué npm

1. **Viene con Node**: quien clone el repo (docente, CI, compañeros) no tiene que instalar nada extra ni activar Corepack.
2. **`npm ci` es estricto**: instala exactamente lo que dice `package-lock.json`, borra `node_modules` antes de empezar y **falla** si `package.json` y el lockfile no coinciden. Eso es justo lo que necesita el pipeline de CI (tema 6.3).
3. **La base del taller ya trae scripts para npm** (`npm run dev`, `npm run build`, `npm run typecheck`) y la guía pide conservar `package-lock.json`.
4. **El proyecto es pequeño**: la ventaja de pnpm (ahorro de disco con un almacén compartido y enlaces) o de Yarn (Plug'n'Play, workspaces avanzados) no compensa añadir otra herramienta.

**Cuándo elegiría otro:** pnpm si el repositorio creciera a un monorepo con muchos paquetes (`apps/web`, `labs/*`, `packages/*`) y quisiera instalaciones más rápidas y un `node_modules` estricto que no deje usar dependencias no declaradas.

## Instalación con npm (oficial)

Primera vez, solo si todavía no existe `package-lock.json`:

```sh
npm install
```

Desde ese momento, y siempre en CI:

```sh
npm ci
npm run dev        # laboratorio Vite
npm run typecheck  # TypeScript strict
npm run build      # build de producción
```

| Comando       | Qué hace con el lockfile                                       | Cuándo usarlo                        |
| ------------- | -------------------------------------------------------------- | ------------------------------------ |
| `npm install` | Lo **crea o actualiza** si hace falta                          | Al añadir o cambiar dependencias     |
| `npm ci`      | Lo **lee y no lo toca**; falla si no coincide con package.json | Al clonar el repo y en CI            |

## Cómo se haría con pnpm y Yarn

Estos comandos documentan la alternativa. **No se suben al repositorio** los
lockfiles que generan. Hazlo en una copia temporal o borra el lockfile después.

### pnpm

```sh
corepack enable          # o: npm install -g pnpm
pnpm import              # crea pnpm-lock.yaml a partir de package-lock.json
pnpm install --frozen-lockfile
pnpm run dev
```

`pnpm import` respeta las versiones resueltas en `package-lock.json`, así que el
resultado es equivalente a `npm ci`. Comprobado con pnpm 9.15.

### Yarn

```sh
corepack enable          # o: npm install -g yarn
yarn install             # crea yarn.lock
yarn install --frozen-lockfile   # Yarn 1 (classic)
yarn install --immutable         # Yarn 2+ (berry)
yarn dev
```

**Limitación comprobada:** `yarn import` de Yarn 1 **no lee** el
`package-lock.json` de npm 7+ (lockfileVersion 3) y responde
`Failed to import from package-lock.json, source file(s) corrupted`. Por eso Yarn
vuelve a resolver las dependencias desde `package.json`. Las versiones directas
coinciden porque están fijadas sin `^`, pero las transitivas pueden cambiar. Además,
Yarn 1 con `--frozen-lockfile` **no falla** si no existe `yarn.lock`. Solo es
reproducible si ese `yarn.lock` se versiona.

## Regla de un solo lockfile

Mezclar lockfiles produce instalaciones distintas según quién ejecute el
proyecto. Para evitarlo:

- `.gitignore` ignora `pnpm-lock.yaml` y `yarn.lock`.
- Antes de cada commit: `git status` no debe mostrar otro lockfile.
- Si aparece uno por error: `rm pnpm-lock.yaml yarn.lock` y `npm ci`.

## Verificación

```sh
node --version   # v22.12.0 o superior
npm ci
npm run typecheck
npm run build
npm run dev      # abre la URL de Vite → 18 héroes o error con "Reintentar"
```

Resultado esperado: `typecheck` sin errores, `build` termina con `✓ built`, y en el
navegador aparecen 18 héroes. Sin conexión aparece un mensaje de error con el
botón **Reintentar**.