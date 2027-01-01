# Mi Despensa

Inventario de alimentos por casa y por caja. Avisa 30 días antes de cada vencimiento y pide revisar
cada caja cada 6 meses. Es independiente de Asistente Hogar: tiene su propio ícono, sus propios datos
y su propia lista de familiares con acceso.

## Instalarla
Abre https://ingmecaucsm-glitch.github.io/mi-despensa/ en Chrome → menú ⋮ → *Instalar app*.

Para compartir hacen falta las reglas de Firestore: están en `firestore.rules` del repositorio
Asistente-diario (incluyen las dos apps) y se pegan en Firebase → *Firestore → Reglas → Publicar*.

## Compartir
Ajustes → *Entrar con Google* → escribe el correo de cada familiar → *Dar acceso*.

## Foto y código QR
Cada caja puede tener una foto de referencia (se reduce a unos 50 KB) y una etiqueta con QR para imprimir.
El QR solo contiene la dirección de la caja: quien no tenga acceso a la despensa no ve su contenido.

## Dictado por voz
Botón *Dictar*: di cantidad, producto, tamaño y vencimiento; se pueden decir varios productos seguidos.
La app muestra lo que entendió para corregirlo antes de guardar. Necesita internet: el navegador convierte la voz en texto.

## Archivos
- `app.js`: pantallas y lógica · `sync.js`: sincronización · `sw.js`: uso sin internet
- `dictado.js`: dictado por voz
- `lib/qr/`: generador de códigos QR (Kazuhiko Arase, licencia MIT)
- `lib/firebase/`: librería de Firebase (licencia Apache 2.0)
