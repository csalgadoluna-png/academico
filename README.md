# Kanban académico

Tablero independiente para organizar actividades de un curso de IA aplicada. Incluye creación, edición y eliminación de tareas, movimiento entre columnas, búsqueda, filtro por prioridad y progreso.

## Uso local

Abre `index.html` en el navegador o sirve esta carpeta con `python -m http.server 8000` y visita `http://localhost:8000`. El tablero comienza con tres ejemplos editables y guarda los cambios en el navegador.

## Supabase

La URL del proyecto académico está precargada en el diálogo **Conexión**. Para usar almacenamiento remoto, crea la tabla con `schema.sql` en el proyecto y asegúrate de que la API del proyecto permita las operaciones necesarias sobre esa tabla. Introduce la clave pública del proyecto en el diálogo. No utilices claves privadas. La clave permanece en la memoria de la página y se vuelve a solicitar al recargar.

Al conectar se muestran las tareas de la tabla remota. Los ejemplos y cambios locales quedan guardados por separado. **Usar local** recupera el tablero local. Esta versión de clase no incorpora cuentas de usuario ni sincronización automática entre pestañas. Para datos reales o compartidos, se requiere un diseño de acceso adecuado antes de desplegarla.

## Publicación

Son archivos estáticos. Se pueden publicar desde la raíz del repositorio con un servicio de alojamiento estático. No se necesita proceso de compilación.
