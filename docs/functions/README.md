# Functions

Cloud Functions de Firebase. Hay dos codebases: `apps/functions` (push de mensajes, recordatorios de partido y correos de la cuenta) y `functions` (mails de vinculación).

## Que hace

| Función                       | Se dispara cuando                                    | Qué hace                                                                                                           |
| ----------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `notifyTournamentComment`     | se crea un doc en `tournaments/{id}/comments`        | Avisa por push a todos los miembros menos al autor y borra los tokens que FCM marca como inválidos                 |
| `notifyMatchReminder`         | cada 10 minutos (programada)                         | Busca partidos que empiezan en 50–70 min (no borrador, con hora) y avisa por push a los jugadores de la alineación |
| `sendVerificationEmail`       | la app la llama (callable), con sesión               | Manda el correo para verificar el email; no hace nada si ya está verificado                                        |
| `sendPasswordReset`           | la app la llama (callable), sin sesión               | Manda el correo para restablecer la contraseña y responde siempre igual, exista o no la cuenta                     |
| `queuePlayerLinkAcceptedMail` | se borra un doc en `tournaments/{id}/playerRequests` | Si la solicitud estaba pendiente y el miembro quedó vinculado, encola el mail de vinculación aceptada en `mail`    |
| `sendQueuedMail`              | se crea un doc en `mail`                             | Arma el mail desde su plantilla, lo manda por SMTP y guarda el resultado en `delivery`                             |

Las dos funciones de correo de la cuenta aplican un límite de envíos y mandan con Gmail. Cómo se conectan con las apps y con la página `/auth/action` está en [Auth](../auth/README.md).

Recordatorio de partido: los destinatarios son los jugadores en `matchPlayers` del partido, resueltos a usuarios con `tournaments/{id}/playerLinks/{playerId}`. El campo `reminderSentFor` del partido guarda la hora real ya avisada (`date + utcOffsetMinutes`): si cambia la fecha o la hora, se vuelve a avisar una vez; si no, nunca se repite. Las apps guardan la hora elegida como si fuera UTC (13:00 se guarda como `13:00Z`) y, al lado, `utcOffsetMinutes`: el desfase del dispositivo que creó el partido para ese día y hora, con el signo de `getTimezoneOffset` (UTC-3 es `180`, UTC+2 es `-120`). Lo calcula `buildMatchSchedule` de `@fulbito/utils`, así que web y mobile lo mandan sin tocar los formularios. La hora real es `date + utcOffsetMinutes`. Si el partido no lo tiene (partidos viejos o versiones anteriores de la app) o el valor no es válido, se usa UTC-3 (Argentina). El desfase se guarda solo al crear el partido: `updateMatch` (`packages/firebase/src/matches.ts`) nunca lo cambia, porque todos los miembros de una liga están en la misma zona. Un partido creado sin hora y al que después se le pone una usa UTC-3. `firestore.rules` solo acepta `utcOffsetMinutes` ausente, `null` o un entero entre `-840` y `720`. La función busca en un rango amplio de `date` y filtra en memoria; esa cuenta está en `apps/functions/src/match-start.ts`. El push lleva `type: 'match-reminder'` y, si el partido tiene lugar, `url` con un enlace de Google Maps; al tocarlo la app abre ese enlace, y si no hay lo lleva al `home` del torneo. El código común (tokens, envío por lotes, limpieza de tokens inválidos) está en `apps/functions/src/push.ts`.

Quién recibe en el chat: los miembros de `tournaments/{id}/members`, sin el autor. Los tokens salen de `users/{uid}/devices`, que la app mobile guarda en `apps/mobile/lib/notifications/push-token.ts`.

La colección `mail` solo la escriben las funciones (Admin SDK): las reglas la cierran para los clientes, así nadie puede mandar mails con contenido propio desde el remitente de la app.

## Por qué una función y no reglas

`firestore.rules` y `storage.rules` sirven para decidir si un pedido se permite o se rechaza. Son declarativas: no ejecutan código después de una escritura, no hacen llamadas de red y no pueden disparar otra acción. Mandar un push necesita justo eso.

| Hace falta                                     | Reglas | Función |
| ---------------------------------------------- | ------ | ------- |
| Reaccionar después de que se guarda un mensaje | No     | Sí      |
| Leer los tokens de otros usuarios              | No     | Sí      |
| Llamar a FCM con credenciales de servidor      | No     | Sí      |
| Borrar tokens inválidos                        | No     | Sí      |

Las reglas siguen cumpliendo su parte: impiden falsificar el autor de un mensaje (`authorUid == request.auth.uid`) y que escriba quien no es miembro. La función confía en eso y no lo vuelve a validar.

### Por qué es mejor que las alternativas

- **Que la app del que escribe llame a FCM.** Las credenciales de servidor de FCM no pueden viajar en la app. Además tendría que leer los tokens de otros usuarios, y las reglas de `devices` solo dejan leer al dueño. Y si el teléfono pierde conexión justo después de enviar, nadie recibe el aviso.
- **Un servidor propio** (Cloud Run o un servicio Node escuchando Firestore). Funciona, pero hay que desplegarlo, monitorearlo y mantenerlo. La función es un solo archivo, sin infraestructura aparte.
- **La función.** Corre del lado del servidor, con credenciales administradas por Firebase, y se dispara sola con cada mensaje sin depender de ningún cliente.

## Levantarla

Requiere que el proyecto de Firebase esté en el plan Blaze.

```bash
pnpm --filter @fulbito/functions build    # compila a apps/functions/lib
firebase deploy --only functions          # desde la raíz; compila antes (predeploy en firebase.json)
firebase functions:log                    # ver los logs
```

## Variables de entorno

| Codebase         | Variables                                                        | Secreto              |
| ---------------- | ---------------------------------------------------------------- | -------------------- |
| `apps/functions` | `GMAIL_USER` y `APP_WEB_URL` en `apps/functions/.env`            | `GMAIL_APP_PASSWORD` |
| `functions`      | `MAIL_FROM` y `APP_URL` en `functions/.env` (ver `.env.example`) | `SMTP_URL`           |

Detalle de las de correo de la cuenta en [Auth](../auth/README.md#variables-de-entorno). El secreto de `functions` se carga con `firebase functions:secrets:set SMTP_URL`.

## Dónde está cada cosa

| Para tocar…                                     | Archivo                                                           |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| La función de chat y su texto                   | `apps/functions/src/index.ts`                                     |
| El recordatorio de partido                      | `apps/functions/src/notify-match-reminder.ts`                     |
| Envío FCM y limpieza de tokens                  | `apps/functions/src/push.ts`                                      |
| Los correos de verificar y recuperar contraseña | `apps/functions/src/auth-emails.ts` y `apps/functions/src/email/` |
| Encolar y enviar mails de vinculación           | `functions/src/index.ts`                                          |
| El texto y el diseño de esos mails              | `functions/src/mail-templates.ts`, `functions/src/mail-layout.ts` |
| El despliegue                                   | bloque `functions` de `firebase.json`                             |
| Guardar el token del dispositivo                | `apps/mobile/lib/notifications/push-token.ts`                     |
| No mostrar el push de chat con la app abierta   | `apps/mobile/lib/notifications/push-notification-display.ts`      |

## Para tener en cuenta

- Con la app abierta no se muestra el push de chat (`data.type === 'chat'`); con la app en segundo plano o cerrada lo muestra el sistema.
- El emulador corre el trigger, pero el envío real a FCM necesita credenciales y tokens reales: para probar, desplegar y escribir un comentario con otro `authorUid` desde la consola.
- Tocar la notificación todavía no abre la pestaña de mensajes.
- El recordatorio busca `date` en un rango de ~26 horas para cubrir todas las zonas, así que cada partido de ese rango se lee unas 144 veces por día (20 partidos ≈ 2,9k lecturas; 200 ≈ 29k; las 50k gratis se pasan cerca de 350). Si se pasa de ~300 partidos por día, conviene un trigger que guarde `startsAt` y consultar con la ventana de 20 minutos.
- El día del cambio de horario de verano, una hora que no existe o se repite puede dar un desfase errado en una hora. Argentina no tiene horario de verano.
- El motor de JS puede guardar en caché la zona horaria hasta que se reinicia la app, así que un teléfono que cambió de zona puede mandar el desfase viejo (sin confirmar en Hermes).
