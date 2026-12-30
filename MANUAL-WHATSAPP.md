# Manual rápido de Porra Argos para WhatsApp

Copia y pega el bloque que corresponda. El formato ya está preparado para WhatsApp
(negritas con `*texto*`, listas y emojis).

- **Jugador**: también en [`manual-jugador.txt`](./manual-jugador.txt)
- **Admin**: también en [`manual-admin.txt`](./manual-admin.txt)

---

## 🟢 Mensaje para JUGADORES

```text
⚽ *PORRA ARGOS · GUÍA DEL JUGADOR*

🔗 Entra en https://porra-argos.vercel.app
📲 *Instálala como app*: Android → menú ⋮ de Chrome → "Instalar app"; iPhone → Compartir → "Añadir a pantalla de inicio". Así va a pantalla completa y podrás activar recordatorios.

*1. Regístrate*
Con email y contraseña. Tu alias es el nombre que verán los demás.

*2. Cómo jugar*
Cada jornada hay 2 partidos principales (Sevilla y Betis) + 1 partido de desempate.
• Rellena el marcador exacto de los 2 principales.
• Elige 1X2 del partido de desempate.
• Elige tu *Bola de Oro* en uno de los 2 principales: duplica los puntos de ese partido.
• Pulsa "Enviar boleto". Hay *1 boleto por jornada* y no se puede modificar después.
• Solo se puede enviar mientras la jornada esté abierta.

*3. Puntos*
• Marcador exacto: 3 pts
• Acertar el signo (1/X/2): 1 pt
• Acertar el 1X2 del desempate: 1 pt
• *Bola de Oro*: duplica los puntos de ese partido (exacto 6, signo 2)
🏆 *Boleto perfecto* = los 2 marcadores exactos + el desempate acertado. Se lleva el bote.
Desempates en clasificación: más exactos, más signos, desempate acertado y quién envió antes.

*4. Pagos*
• Cuota: 2 € por jornada, en bloques de 5 jornadas = *10 € por Bizum* (no es cuota anual).
• Cuando toque pagar, el admin publica un aviso: lo verás en la app y en "Mi Bote → Tu cuota".
• Haz Bizum al organizador con el concepto que aparece: *PORRA-ARGOS-TUNOMBRE*.
• El admin lo confirma y tu cuota pasa a "Al día". Podrás ver tu justificante en la app.

*5. El bote*
Cada jornada suma 2 € por jugador. Si nadie hace boleto perfecto, el bote se acumula para la siguiente. El boleto perfecto se lleva todo el bote acumulado.

*6. La app*
• *Inicio*: jornada, partidos y boleto.
• *Clasificación*: general y por jornada, medallas y rey de la jornada; puedes compartir una infografía.
• *Mi Bote*: tu cuota, bote en juego, premios y recordatorios.
• Los datos se actualizan al instante en todos los móviles. Puedes activar recordatorios locales de cierre y de pago.

¡Suerte! 🍀
```

---

## 🔵 Mensaje para ADMINISTRADORES

```text
🛠️ *PORRA ARGOS · GUÍA DEL ADMIN*

🔗 https://porra-argos.vercel.app
Hay dos roles: *Admin operativo* y *Admin técnico (owner)*. Los dos juegan.

*1. Configuración inicial (una vez)*
• *Ajustes de la porra*: cuota por jornada, jornadas por pago (2 € × 5 = bloque de 10 €) y *Bote actual* editable.
• *Jugar con puntos*: activado puntúa y reparte bote; desactivado permite probar boletos y resultados sin clasificación ni premios.
• *Partido desempate*: elige el partido 1X2 de cada jornada.
• *Roles y permisos* (solo owner): player, admin u owner.

*2. Flujo de cada jornada*
1️⃣ *Partido desempate*: elígelo antes de abrir.
2️⃣ *Cierre de apuestas*: comprueba que está abierto (o ábrelo manualmente). Al cerrarlo nadie más puede enviar boletos.
3️⃣ *Resultados*: al terminar los partidos pulsa "Sincronizar LaLiga" o mete los marcadores a mano. Los puntos, la clasificación y el bote se recalculan solos en todos los móviles.
4️⃣ *Aviso de cuota* (cada bloque de 5 jornadas): pulsa "Publicar aviso". Todos los pagos pasan a pendientes y los jugadores lo ven en la app.
5️⃣ *Listado de pagos*: confirma o revierte cada Bizum cuando lo recibas.
6️⃣ *Diagnóstico*: revisa el estado de la app y la conexión con LaLiga.

*3. Bote*
• Se calcula solo: cuota × jugadores + lo acumulado de jornadas sin ganador.
• En *Ajustes* puedes fijar el importe exacto del bote (por ejemplo, el arrastre de la temporada pasada) o rectificarlo. Después sigue acumulando automáticamente.
• Con "Jugar con puntos" activado, el boleto perfecto se lleva el bote; desactivado, no hay premios.

*4. Reset de porra (solo owner)*
• Sirve para empezar de cero cuando se acaben las pruebas: borra boletos, resultados, puntos, pagos y avisos, y fija el bote y la puntuación.
• Tiene confirmación doble: marcar la casilla + escribir RESET. *No se puede deshacer.*
• Hazlo antes de publicar el primer aviso de cuota oficial.

*5. Recordatorios*
• Los avisos de la app llegan al instante por Realtime.
• Los recordatorios de cierre/pago son notificaciones locales: cada jugador debe activarlos en su móvil (en iPhone, con la app instalada).
• No hay envío de emails ni SMS: los avisos importantes conviene reforzarlos por WhatsApp.

*6. Buenas prácticas*
• Cierra la jornada al inicio del primer partido.
• Importa resultados al acabar cada partido para que la clasificación esté al día.
• Revisa el Bizum antes de confirmar el pago.
• Si cambias algo de configuración, avisa en el grupo.
```
