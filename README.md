# Tablero de Preparación del Culto · Misión Cristiana «Corpus Christi»

Flujo semanal, calendario de cultos (13 dic 2026 – 28 feb 2027), tablero de tareas por ministerio y vista general del **orden de culto final**. Colaborativo en tiempo real con **Firebase** (proyecto `praises-corpus`) y publicado con **GitHub Pages** (cuenta `mxtrainingministry-boop`).

| Ministerio | Responsable | Qué hace en el tablero |
|---|---|---|
| Pastoral | Pst. Marcos | Ficha del sermón, flyers base, validación de entregables y del orden de culto |
| Alabanza | Osvaldo | Setlist (lunes noche), confirmación de ensayo, cantos en el orden de culto |
| Liturgia | Geovanna | Invitación a participantes, orden de culto, confirmación de diapositivas |
| Multimedia | Isaí y Shalom | Letras y diapositivas; marca cada diapositiva lista |
| Redes | Priscila | Diseño y publicación de flyers (discipulado, invitación al culto, #SomosCorpus) |

## Archivos

| Archivo | Uso |
|---|---|
| `index.html`, `styles.css`, `app.js`, `assets/` | La aplicación (no requiere instalación) |
| `firebase-config.js` | **Único archivo que debes editar**: la configuración de Firebase |
| `firestore.rules` | Reglas de seguridad para pegar en Firestore |
| `NIPS_por_ministerio.md` | **Confidencial. No se sube a GitHub** (ya está en `.gitignore`) |

Mientras `firebase-config.js` no tenga la `apiKey` real, la página funciona en **modo local de prueba** (las marcas se guardan solo en ese navegador y el NIP no se valida).

---

## Paso 1 · Firebase (proyecto `praises-corpus`), unos 15 minutos

1. Entra a <https://console.firebase.google.com> → proyecto **praises-corpus**.
2. **Registrar la app web** (si aún no existe una para este tablero): ⚙️ *Configuración del proyecto* → *Tus apps* → *Agregar app* → ícono **Web (`</>`)** → apodo `tablero-culto` → *Registrar* (no marques Hosting). Copia el bloque `firebaseConfig` que aparece.
3. Abre `firebase-config.js` y reemplaza los valores `PEGAR…` con los de ese bloque. Deja `DOMINIO = "culto.corpus"`.
4. **Authentication** → *Comenzar* (si no está activo) → pestaña *Sign-in method* → habilita **Correo electrónico/contraseña** (solo la primera opción; no «vínculo de correo»).
5. **Authentication → Users → Agregar usuario**, cinco veces, con los correos y NIP del archivo `NIPS_por_ministerio.md`:
   `pastoral@culto.corpus`, `alabanza@culto.corpus`, `liturgia@culto.corpus`, `multimedia@culto.corpus`, `redes@culto.corpus`.
   El NIP es la contraseña (6 dígitos). Los correos son ficticios: solo sirven como usuario.
6. **Firestore Database**: si no existe, *Crear base de datos* → modo **producción** → ubicación `nam5` (o la más cercana).
7. **Firestore → Reglas**: el proyecto ya puede tener reglas de Praises Corpus. **No borres las existentes.** Copia de `firestore.rules` solo lo que está entre `// --- Inicio: Tablero de culto ---` y `// --- Fin: Tablero de culto ---` y pégalo **dentro** del bloque `match /databases/{database}/documents { … }` actual. *Publicar*.
   Las colecciones del tablero llevan prefijo `culto_` para no mezclarse con otros datos.
8. **Authentication → Settings → Dominios autorizados**: agrega `mxtrainingministry-boop.github.io`.
9. Si en Google Cloud la API key tiene restricción por sitio web, agrega `https://mxtrainingministry-boop.github.io/*`.

## Paso 2 · GitHub Pages, unos 10 minutos

1. En GitHub (cuenta `mxtrainingministry-boop`): **+ → New repository** → nombre `tablero-culto-corpus` → **Public** (GitHub Pages gratuito lo requiere; el código no contiene NIP ni datos) → *Create repository*.
2. *Add file → Upload files* → arrastra **todo el contenido de esta carpeta excepto `NIPS_por_ministerio.md`** (incluida la carpeta `assets`) → *Commit changes*.
3. **Settings → Pages** → *Source: Deploy from a branch* → Branch `main`, carpeta `/ (root)` → *Save*.
4. En 1 o 2 minutos el tablero queda en:
   **https://mxtrainingministry-boop.github.io/tablero-culto-corpus/**
5. Prueba: entra como Pastoral con tu NIP, marca una tarea y ábrela en otro dispositivo como otro ministerio; debe aparecer al instante.

## Paso 3 · Arranque con el equipo

1. Comparte el enlace en el grupo y envía **a cada ministerio solo su NIP por mensaje privado**.
2. Cada quien entra con su ministerio y NIP; la sesión queda abierta en su dispositivo.
3. Para cada entregable se pega el **enlace de Drive** (con permiso «Cualquier persona con el enlace puede ver» o compartido con el Pastor).
4. El Pastor valida desde su sesión: *Validado* o *Con observaciones* (con nota). La sección **Orden de culto final** muestra a todos el avance general.

## Seguridad y control

- Solo las cinco cuentas pueden leer o escribir. Cada ministerio solo puede marcar **sus** tareas; Pastoral puede todas.
- Validaciones y fichas de sermón: solo Pastoral (lo aplican las reglas, no solo la pantalla).
- El orden de culto lo editan todos los ministerios; la pantalla limita a cada quien a su columna.
- Cada cambio guarda quién lo hizo (`_por`) y cuándo (`_en`), como evidencia de trazabilidad.
- Para cambiar un NIP: elimina el usuario en Authentication y créalo de nuevo con el mismo correo y el NIP nuevo; no se pierde el avance.

## Mantenimiento

- Fechas, plantilla de tareas y ajustes especiales están al inicio de `app.js` (constantes `SVC`, `T`, `OVR`, `COMP`, `SIERVOS`).
- Para extender el calendario después de febrero, agrega domingos a la lista de `SVC` y la reunión de Siervos correspondiente.
- Fichas de enero y febrero: el Pastor las captura desde la app (botón **Editar ficha**), sin tocar código.
