# Auth (login y correos de la cuenta)

Cómo se entra a Fulbito GM y cómo funcionan la verificación del email y la recuperación de contraseña. Abarca web, mobile, `@fulbito/firebase` y las Cloud Functions que mandan los correos.

## En una mirada

|                       |                                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| Métodos de ingreso    | Email y contraseña, y Google (popup en web, login nativo en mobile)                                    |
| Quién autentica       | Firebase Auth. La app no guarda contraseñas                                                            |
| Correos de la cuenta  | Los manda una Cloud Function con HTML propio (verificar email y recuperar contraseña)                  |
| Cómo se mandan        | Nodemailer con la cuenta de Gmail `noreply` (temporal, ver "Para tener en cuenta")                     |
| Dónde se abre el link | Página propia `/auth/action` de la web, también para quien se registró desde mobile                    |
| Protección            | Límite de pedidos por email y respuesta idéntica al recuperar contraseña (no revela qué mails existen) |

## Cómo funciona

### Lo básico, en cuatro pasos

![Los dos correos de la cuenta en cuatro pasos. Verificar el email: te registrás, llega un correo de la Cloud Function por Gmail, tocás el botón y confirmás en la web, y Firebase Auth deja el email verificado. Recuperar la contraseña: la pedís con tu email, llega el correo, elegís una nueva en la página /auth/action y Firebase Auth la actualiza.](./img/auth-emails-simple.svg)

Los dos correos siguen el mismo camino: la app pide el correo, una Cloud Function lo manda, la persona toca el botón y la web `/auth/action` termina el trámite contra Firebase Auth. Lo que sigue explica cada pieza.

### Con todo el detalle

![Cómo viaja un pedido de login, verificación o recuperar contraseña: las apps web y mobile hablan con @fulbito/firebase, que usa Firebase Auth, Firestore y las Cloud Functions. Las funciones mandan el correo por Gmail a la bandeja de la persona, y el enlace del correo vuelve a la web en /auth/action](./img/login-overview.svg)

De izquierda a derecha:

1. **Apps.** Los formularios viven en `apps/web/src/app/login/page.tsx` y `apps/mobile/app/login.tsx`. Los mensajes de error en español salen de `authErrorMessage` (`@fulbito/utils`).
2. **Acceso.** Todo pasa por `packages/firebase/src/auth.ts`: las apps no llaman al SDK de Auth directamente.
3. **Firebase.** Auth guarda las cuentas y genera los enlaces de un solo uso. Las Cloud Functions (`apps/functions`) arman y mandan el correo, y anotan los pedidos en Firestore (`emailRateLimits`) para limitarlos. El perfil de cada usuario es el documento `users/{uid}`.
4. **Correo.** La función lo manda con Gmail y llega a la bandeja de la persona.
5. **Vuelta.** El botón del correo abre la web en `/auth/action`, que confirma el enlace contra Firebase Auth. El email se confirma recién al tocar "Confirmar email" en esa página: los escáneres de los clientes de correo abren los enlaces por su cuenta y gastarían el código.

### Registrarse e ingresar

- **Email y contraseña:** `register` crea la cuenta en Auth, crea `users/{uid}` con `role: ['USER']` y pide el correo de verificación. Si ese pedido falla, el registro igual se completa (se puede reenviar después). `signIn` solo inicia sesión y lee el perfil.
- **Google:** `signInWithGoogle` en web (popup) y `signInWithGoogleIdToken` en mobile, que recibe el token de `GoogleSignin`. Las dos crean `users/{uid}` si no existe (`ensureUserDoc`). Una cuenta de Google ya viene con el email verificado.
- **Sesión:** `onAuthStateChanged` entrega un `AppUser` (`uid`, `email`, `emailVerified`, `role`, `linkedPlayerId`) a `FirebaseAuthContext`, tanto en web como en mobile.
- **Sin sesión:** en web, `AuthGate` envía a `/login` a quien no tiene sesión y a `/` a quien ya la tiene. `/auth/action` es una ruta abierta (`src/lib/open-routes.ts`): funciona con o sin sesión y no muestra el aviso de vincular jugador.

### Verificar el email

![Verificar el email: la persona se registra, la app llama a sendVerificationEmail, la función arma el enlace y manda el correo por Gmail; la persona toca el botón, la página llama a applyActionCode en Firebase Auth y, de vuelta en la app, se recarga el usuario](./img/email-verification-flow.svg)

- Sin email verificado la cuenta existe, pero la pantalla de torneos (web `tournamentsClient.tsx`, mobile `app/(tabs)/tournaments/index.tsx`) muestra `VerifyEmailNotice` en lugar de los torneos y de "Crear torneo".
- `VerifyEmailNotice` tiene dos botones: **Reenviar email** (`resendVerificationEmail`) y **Ya lo verifiqué** (`refreshUser`, que vuelve a leer el usuario de Auth). Tras reenviar, la web muestra `MailNotice` con un botón para abrir el correo.
- `sendVerificationEmail` exige sesión y no hace nada si el email ya está verificado.

### Recuperar la contraseña

![Recuperar la contraseña: la persona pide el correo, la app llama a sendPasswordReset, que responde siempre igual; el enlace abre /auth/action, que verifica el código, pide la contraseña nueva dos veces y la confirma en Firebase Auth](./img/password-reset-flow.svg)

- La app valida el formato del email y bloquea el botón 60 segundos (`use-password-reset.ts` en web, `resetCooldown` en `login.tsx` de mobile). El servidor tiene su propio límite.
- **Respuesta neutra:** `sendPasswordReset` contesta `{ ok: true }` exista o no la cuenta, y la app dice "Si existe una cuenta con ese email, te enviamos un enlace…". Así nadie puede usar el formulario para averiguar qué emails están registrados. Si el envío falla, solo se anota en los logs.
- En `/auth/action` el formulario pide la contraseña nueva dos veces y no habilita "Guardar" hasta que coinciden.

### La página `/auth/action`

`apps/web/src/app/auth/action/page.tsx` lee `mode` y `oobCode` de la URL y elige qué mostrar:

| `mode`            | Pantalla                  | Llama a                                |
| ----------------- | ------------------------- | -------------------------------------- |
| `verifyEmail`     | `VerifyEmailAction.tsx`   | `confirmEmail(oobCode)`                |
| `resetPassword`   | `ResetPasswordAction.tsx` | `checkResetCode`, `confirmNewPassword` |
| otro o sin código | "Enlace no válido"        | Nada; ofrece volver a la app           |

El enlace del correo no apunta a la página genérica de Firebase: la función toma el `mode` y el `oobCode` del enlace que genera Firebase y arma el suyo con `ownActionLink`. Un `oobCode` sirve una sola vez y vence; un enlace usado o viejo muestra "El enlace venció" o "no es válido".

### El correo

- Las plantillas están en `apps/functions/src/email/templates.ts`: cada una recibe el enlace y devuelve asunto, HTML y texto plano. El HTML usa estilos en línea y tablas porque los clientes de correo no soportan más.
- El logo y el fondo (`logo-ball.png`, `scoreboard-ball.jpg`) se cargan desde `apps/web/public` con la URL pública de la web, así que **tienen que estar publicados en Vercel** para verse. Si no cargan, el correo se ve igual pero con el violeta liso.
- Outlook de escritorio ignora los fondos y las sombras: ahí se ve el violeta plano.

### Límite de envíos

`apps/functions/src/email/rate-limit.ts`, función `checkAndRecordSend(key, limits)`.

| Regla         | Máximo | Ventana |
| ------------- | ------ | ------- |
| Entre pedidos | 1      | 60 s    |
| Por hora      | 5      | 3600 s  |

- La clave es `verify:<email>` o `reset:<email>`: cada tipo de correo lleva su propia cuenta.
- Se guarda un documento por clave en `emailRateLimits`, con el hash sha256 de la clave como id (no queda ningún email en claro) y la lista de horarios de envío. Se lee y se escribe en una transacción para que dos pedidos simultáneos no se salten el límite.
- Si se excede, lanza `HttpsError('resource-exhausted')` con un mensaje en español ("Esperá 50 segundos…") que la app muestra tal cual.
- Los documentos no se borran solos (aunque la lista quede vacía). `firestore.rules` no tiene reglas para esta colección, así que los clientes no pueden leerla ni escribirla; solo las funciones, con el Admin SDK.

## Levantarlo

La web y mobile no necesitan nada más que lo de [su README](../README.md#levantar-el-proyecto). Los correos salen de las Cloud Functions desplegadas:

```bash
firebase deploy --only functions     # desde la raíz
firebase functions:log               # ver los logs (los fallos de envío quedan acá)
```

Para probar: registrarse en la web, mirar el correo, tocar el botón y comprobar que `/auth/action` confirma. Con `pnpm emulators` Auth corre en el emulador, pero las funciones llamadas desde la app no (a verificar): el correo se pediría contra las funciones reales.

## Variables de entorno

| Dónde                 | Variable                           | Para qué                                                                             |
| --------------------- | ---------------------------------- | ------------------------------------------------------------------------------------ |
| `apps/functions/.env` | `GMAIL_USER`                       | Cuenta de Gmail desde la que se manda (`noreply`)                                    |
| `apps/functions/.env` | `APP_WEB_URL`                      | URL pública de la web, **sin barra final**. Arma el enlace del correo y las imágenes |
| Secret Manager        | `GMAIL_APP_PASSWORD`               | Contraseña de aplicación de esa cuenta de Gmail                                      |
| `apps/mobile/.env`    | `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Cliente web de Google, para el login con Google en mobile                            |

Las de `apps/functions/.env` se copian desde `apps/functions/.env.example`; el listado de variables de todas las apps está en [Variables de entorno](../README.md#functions).

```bash
firebase functions:secrets:set GMAIL_APP_PASSWORD   # pega el valor en la consola, sin espacios
```

- El secreto no va en ningún archivo ni en el chat. La versión se fija al desplegar: si lo cambiás, hay que volver a desplegar.
- `.env` está en `.gitignore`. Lo mismo vale para `APP_WEB_URL`: si cambia la URL de la web, se actualiza y se vuelve a desplegar.
- `APP_WEB_URL` tiene que estar en Firebase Console → Authentication → Settings → Authorized domains.

## Dónde está cada cosa

| Para tocar…                                       | Archivo                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| Las funciones que mandan los correos y el enlace  | `apps/functions/src/auth-emails.ts`                                      |
| El diseño y los textos del correo                 | `apps/functions/src/email/templates.ts`                                  |
| El proveedor de correo (Gmail)                    | `apps/functions/src/email/send-email.ts`                                 |
| El límite de envíos                               | `apps/functions/src/email/rate-limit.ts`                                 |
| Login, registro, reset y confirmación (cliente)   | `packages/firebase/src/auth.ts`                                          |
| Mensajes de error en español                      | `packages/utils/src/auth-errors.ts`                                      |
| El botón "Abrir Gmail" según el dominio del email | `packages/utils/src/email.ts` (`getMailboxLink`)                         |
| Pantalla de login web                             | `apps/web/src/app/login/page.tsx` y `apps/web/src/components/auth/`      |
| Página de los enlaces del correo                  | `apps/web/src/app/auth/action/`                                          |
| Rutas que funcionan sin sesión                    | `apps/web/src/lib/open-routes.ts`, `AuthGate.tsx`, `LinkPlayerModal.tsx` |
| Pantalla de login mobile                          | `apps/mobile/app/login.tsx`                                              |
| Aviso "Verificá tu email"                         | `VerifyEmailNotice.tsx` (web) y `verify-email-notice.tsx` (mobile)       |

## Para tener en cuenta

- **Gmail es temporal.** Un Gmail común permite unos 500 envíos por día y los correos pueden caer en spam, porque salen de una dirección y no de un dominio propio. Cuando la app crezca, se cambia a un servicio como Resend con dominio propio; como todo el envío pasa por `sendEmail`, solo se toca `send-email.ts`.
- La cuenta que manda es una `noreply` aparte de la que administra Firebase: si se filtra su contraseña de aplicación, el daño se limita a mandar correos.
- Para que los enlaces funcionen, la web desplegada tiene que tener la página `/auth/action`. Si todavía no está en producción, el correo lleva a un 404.
- El nombre de marca del correo es "FulbitoApp" y el asunto dice "Fulbito GM" (a unificar).
- Al registrarse, si falla el envío del correo no se avisa: la persona entra igual y usa "Reenviar email".
- Cambiar el diseño del correo o el enlace obliga a volver a desplegar las funciones; cambiar la página `/auth/action` obliga a desplegar la web.
