# Kanban académico

Tablero independiente para organizar actividades de un curso de IA aplicada. Simula tareas del segmento pyme de Starken con tres participantes ficticios, Camila Rojas, Diego Muñoz y Valentina Soto. Incluye creación, edición y eliminación de tareas, movimiento entre columnas, búsqueda, filtro por prioridad y progreso.

## Uso local

Abre `index.html` en el navegador o sirve esta carpeta con `python -m http.server 8000` y visita `http://localhost:8000`. Se agregan nueve tareas de simulación una sola vez al tablero local, conservando las tareas existentes. **Generar ejemplos** agrega otras nueve tareas con títulos, prioridades y participantes distribuidos al azar. Las tareas se pueden editar y reasignar.

## Supabase

La URL del proyecto académico está precargada en el diálogo **Conexión**. Para usar almacenamiento remoto, ejecuta `schema.sql` en el proyecto y asegúrate de que la API del proyecto permita las operaciones necesarias sobre esa tabla. El archivo también agrega la columna de participante si la tabla ya existe. Introduce la clave pública del proyecto en el diálogo. No utilices claves privadas. La clave permanece en la memoria de la página y se vuelve a solicitar al recargar.

Al conectar se muestran las tareas de la tabla remota. Los ejemplos y cambios locales quedan guardados por separado. **Usar local** recupera el tablero local. Esta versión de clase no incorpora cuentas de usuario ni sincronización automática entre pestañas. Para datos reales o compartidos, se requiere un diseño de acceso adecuado antes de desplegarla.

## Publicación

Son archivos estáticos. Se pueden publicar desde la raíz del repositorio con un servicio de alojamiento estático. No se necesita proceso de compilación.

## Asistente en español

El panel **Asistente IA** acepta mensajes escritos y dictado del navegador. Puede leer respuestas en español y conservar el contexto mientras la página esté abierta. Puede proponer tareas y movimientos, que se aplican al pulsar el botón de confirmación de cada propuesta.

Para usar las respuestas de IA, publica el proyecto en Vercel con la función `api/chat.js` y configura la variable de entorno `OPENAI_API_KEY` en el servidor. Opcionalmente define `OPENAI_MODEL` para elegir otro modelo compatible con Responses y salidas estructuradas. El valor predeterminado es `gpt-4.1-mini`. Las llamadas al modelo pueden generar costes de API.

El dictado depende del soporte y permiso de micrófono del navegador. La lectura depende de las voces instaladas. Al enviar un mensaje se comparte con el servicio el historial reciente y un resumen de hasta 100 tareas del tablero. Abrir el HTML directamente permite usar el tablero, pero el asistente requiere el servidor de la función.
