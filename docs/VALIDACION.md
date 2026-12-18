# Validación 1.1.1 (2026-12-18): cotejo de datos

- Historia y ciencia: 334 fichas cotejadas con Wikipedia (es) con `tools/verify-explora-facts.cjs` y revisión manual de las dudosas; 118 elementos (número, símbolo, nombres es/en/fr) contra Wikidata. Ninguna ficha quedó sin confirmar.
- El cotejo es de presencia del dato en el artículo citado; no es revisión de un especialista.
- Nombres de elementos en portugués: variante de Brasil (Wikidata usa la de Portugal en varios).

# Validación 1.1.0 (2026-12-18): Explorá

Probado: `npm test` (195 banderas contra ISO 3166-1 y sus SVG, 118 elementos, preguntas de cada ficha en cada modo, 27.000 ejercicios de matemática comprobados, repaso y fusión) y recorrido en navegador oculto de todos los cursos y modos, es/en/pt/fr sin desbordes a 375 px.

No verificado: historia, sistema solar, cuerpo humano y nombres de elementos se redactaron de memoria con referencia por ficha, sin cotejo en línea uno por uno. Historia solo en español. Animaciones no observadas en pantalla (el panel oculto las pausa).

# Validación 1.0.0 (2026-12-09)

Probado:
- `npm test` (lógica de datos).
- Navegador: flujos principales, vista móvil, sin desbordes ni textos `undefined`, HTML malicioso neutralizado.
- App Windows empaquetada (ventana oculta, perfil aislado): guardado, adjuntos, KaTeX, Mermaid, sin errores de consola.
- PWA: service worker activo, 55 archivos en caché, abre con el servidor apagado.

No probado:
- Inicio de sesión real (correo y Google) y sincronización entre dos dispositivos.
- Instalar y actualizar con el instalador.
- Dispositivos móviles físicos e instalación de la PWA en ellos.
- Lector de pantalla.
