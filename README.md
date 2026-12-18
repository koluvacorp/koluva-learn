# Koluva Learn

Organizá materias, apuntes, ejercicios, exámenes y repasos. Funciona sin internet y sin cuenta.

- **Windows:** [descargar el instalador](https://github.com/koluvacorp/koluva-learn/releases/latest)
- **Web instalable (PWA):** <https://koluva.com/learn/app/>

El instalador todavía no tiene firma de Windows: SmartScreen puede avisar. Compará el hash con `SHA256SUMS.txt` de la release.

## Qué hace

Temario por materia con prerrequisitos, apuntes en Markdown con LaTeX y diagramas, banco de ejercicios, simulacros, repaso espaciado, planificador, temporizador de concentración, estadísticas, herramientas según el tipo de materia, importación de contenido generado con IA (sin API paga) y respaldos. La cuenta Koluva es opcional y solo sirve para sincronizar.

## Explorá

Cursos de cultura general hechos por Koluva (`www/explora/data/`): banderas, capitales, historia universal y argentina, ciencia y matemática por estrellas. Agregar un curso: un archivo de datos, su id en `COURSES` de `www/js/explora-ui.js` y sus textos en `explora-i18n.js`.

Banderas y capitales se regeneran con `node tools/build-explora-geo.cjs <node_modules con flag-icons, world-countries e iso-3166-1>`. Créditos: flag-icons (MIT), mledoze/countries (ODbL), nombres de Unicode CLDR.

## Desarrollo

```bash
npm install      # genera www/vendor
npm start        # app de escritorio
npm test
npm run dist:win # instalador en release/
```

La PWA se genera con `node tools/build-pwa.cjs <carpeta public de la web>`.

## Publicar una versión

Subir `version` en `package.json`, agregar notas en `docs/release-notes.json` (es, en, pt, fr), y después `npm run dist:win`, `npm run release:manifest`, `npm run release:publish`. La clave de firma del canal de actualizaciones no está en este repositorio.
