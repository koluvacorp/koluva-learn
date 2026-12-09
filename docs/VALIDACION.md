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
