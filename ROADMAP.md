# Roadmap — Porra Argos

Actualizado: 13 de noviembre de 2026

## Estado actual

La app ya tiene el flujo visual y buena parte del MVP:

- Login, registro, sesión demo y permisos de admin.
- Pronósticos de Sevilla y Betis, tercer partido 1X2 y boleto único.
- Bloqueo de edición después de enviar.
- Cierre automático 1 hora antes y control manual del admin.
- Cuota no anual, aviso global, confirmación y reversión de pagos.
- Logo y PWA.

Limitaciones principales:

- Todo se guarda en `localStorage`: cada navegador tiene su propia copia.
- La clasificación, el Rey de la Jornada, las medallas, el bote y los premios son datos mock.
- No se pueden introducir resultados ni calcular puntos reales.
- El calendario solo guarda la jornada activa y el sync real no está probado.
- El tercer partido elegido por el admin solo cambia en su navegador.

---

## P0 — Proteger el trabajo

Objetivo: no perder cambios y poder detectar regresiones antes de seguir.

- [x] Hacer el primer commit del proyecto.
- [x] Crear un README con instalación, comandos, demo y variables de entorno.
- [x] Añadir `.env.example`.
- [x] Convertir el smoke test temporal en un test permanente dentro del repo.
- [x] Revisar `.gitignore` para evitar subir `.next`, dependencias y secretos.

**Criterio de cierre:** cualquiera puede clonar el repo, arrancarlo y ejecutar las comprobaciones básicas.

---

## P1 — Completar el núcleo del juego en local

Objetivo: que una jornada funcione de principio a fin sin clasificaciones ni premios mock.

### 1. Cerrar las reglas

- [ ] Confirmar puntuación: exacto 3, signo 1, fallo 0.
- [ ] Decidir si el tercer partido puntúa o solo desempata.
- [ ] Decidir si la Bola de Oro es por jornada o una vez por temporada.
- [ ] Definir desempates de jornada y clasificación general.
- [ ] Definir el modelo económico: premio semanal, premio final 60/30/10 o ambos.

### 2. Motor de puntuación

- [ ] Crear `src/lib/scoring.ts` con funciones puras y testeables.
- [ ] Calcular puntos por partido, Bola de Oro y boleto completo.
- [ ] Calcular exactos, signos, fallos y puntos por jornada.
- [ ] Resolver empates con criterios estables.
- [ ] Añadir tests unitarios de los casos importantes.

### 3. Resultados y panel de admin

- [ ] Guardar resultados de Sevilla, Betis y tercer partido por jornada.
- [ ] Añadir formulario de admin para introducir y corregir resultados.
- [ ] Validar que no se pueda puntuar una jornada sin resultados completos.
- [ ] Mostrar el resultado oficial y los puntos obtenidos en cada boleto.

### 4. Clasificaciones reales

- [ ] Sustituir `standings`, `roundStandings`, `roundKing` y `medals` por datos calculados.
- [ ] Clasificación general acumulada.
- [ ] Clasificación de la jornada.
- [ ] Movimiento de posiciones y desempates.
- [ ] Rey de la Jornada y medallas automáticas.

### 5. Bote y premios reales

- [ ] Calcular el bote desde los pagos confirmados.
- [ ] Hacer dinámico el importe del header, del hero y de `/mi-bote`.
- [ ] Calcular el reparto de premios según las reglas acordadas.
- [ ] Sustituir el ledger mock por movimientos reales o dejar claro que es demostración.

**Criterio de cierre:** el admin introduce una jornada, la app calcula puntos, actualiza clasificaciones, bote y premios sin datos mock.

---

## P2 — Multiusuario real con Supabase

Objetivo: que varias personas usen la app desde móviles distintos y compartan los mismos datos.

- [ ] Crear proyecto Supabase.
- [ ] Diseñar esquema: usuarios, porras, jornadas, partidos, boletos, resultados, pagos, avisos y configuración.
- [ ] Definir políticas RLS y rol de administrador.
- [ ] Migrar autenticación y sesión.
- [ ] Migrar boletos, pagos, avisos, cierre y tercer partido.
- [ ] Sustituir hooks de `localStorage` por acceso a Supabase.
- [ ] Añadir actualizaciones en tiempo real donde aporten valor.
- [ ] Importar los datos demo actuales.

**Criterio de cierre:** dos dispositivos ven el mismo boleto, el mismo estado de pago y la misma clasificación.

---

## P3 — Calendario y automatización

Objetivo: que la jornada y los resultados se actualicen sin trabajo manual.

- [ ] Configurar `FOOTBALL_DATA_API_KEY`.
- [ ] Probar el sync real con LaLiga.
- [ ] Guardar todas las jornadas, no solo la activa.
- [ ] Importar resultados terminados.
- [ ] Recalcular puntos cuando llegue un resultado.
- [ ] Compartir el override del tercer partido desde el backend.
- [ ] Ejecutar sync y recálculo de forma programada.

**Criterio de cierre:** la próxima jornada aparece sola y los resultados se incorporan sin editar ficheros.

---

## P4 — Operación y acabado

- [ ] Desplegar en Vercel o plataforma equivalente.
- [ ] Configurar dominio, variables de entorno y secretos.
- [ ] Notificaciones y recordatorios de pronóstico/pago.
- [ ] Generar una infografía para compartir.
- [ ] Revisión final de accesibilidad, móvil y PWA.
- [ ] Monitorización de errores.

---

## Orden inmediato recomendado

1. P0: commit, README y test permanente.
2. Confirmar las reglas pendientes.
3. Implementar el motor de puntuación.
4. Añadir el panel de resultados.
5. Hacer dinámicas la clasificación, el bote y los premios.
6. Empezar la migración a Supabase.

## Decisiones pendientes antes de programar P1

1. ¿El tercer partido da puntos o solo se usa para desempatar?
2. ¿La Bola de Oro se elige cada jornada o una sola vez por temporada?
3. ¿Cómo se desempata: más exactos, más signos y después tercer partido?
4. ¿Hay premio económico por jornada, solo premio final 60/30/10, o ambos?
