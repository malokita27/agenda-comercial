# Agenda Comercial

Aplicación local para prospectar empresas: a quién contactaste, en qué va cada
conversación, a quién toca volver a escribirle y qué reuniones están agendadas.
No necesita internet, no envía datos a ningún lado y no hay que instalar nada.

## Cómo abrirla

Doble clic en **`index.html`**. Es una página HTML con JavaScript que corre en tu
navegador.

`iniciar.bat` y `servidor.js` son **opcionales**: abren la app como
`http://localhost:8787`, que es donde el botón *Vincular archivo* funciona con
seguridad. Si no los usas, puedes borrarlos.

> Elige una sola forma de abrirla y quédate con esa. El navegador guarda los
> datos por separado para el doble clic y para `localhost`.

## Qué registra

| Campo | Para qué sirve |
|---|---|
| Fecha de contacto | obligatorio |
| Nombre de la empresa | obligatorio |
| País / Sector | autocompletan con lo que ya escribiste y filtran la tabla |
| Nombre del contacto / Cargo | quién decide dentro de la empresa |
| Correo electrónico | queda como enlace para escribir directo |
| **Verificación** | ✓ válido · ? dudoso · ✗ rebotó. Clic en la celda para cambiarlo |
| **Próximo contacto** | la fecha en que debes volver a escribirle |
| Estado actual | Por contactar · Contactado · Respondido · Reunión agendada · Descartado |
| **Tipo de software** | e-commerce, app móvil, inventario, CRM… |
| Fecha y hora de la reunión | cuándo es la cita |
| **Link de la reunión** | el Meet/Zoom/Teams, para pasárselo a tu socio |
| Notas / Observaciones | texto libre |

## La tarjeta "A seguir"

Cuenta las empresas a las que ya escribiste, que **todavía no responden** y a las
que **ya toca insistir**: las que no tienen fecha de próximo contacto, o cuya
fecha ya llegó o pasó. No incluye las que están *Por contactar*, ni las que ya
tienen reunión, ni las descartadas. Haz clic en la tarjeta para ver solo esas.

En la tabla, la columna *Próximo contacto* marca en naranja las de **hoy** y en
rojo las **vencidas**.

## Cuántas empresas llevas registradas

Arriba de la tabla siempre está la cuenta. Si no hay ningún filtro puesto dice
**"120 empresas registradas"**; en cuanto filtras algo cambia a **"Mostrando 37
de 120 empresas"**, te muestra qué filtros tienes activos y aparece un botón
*Limpiar filtros* para quitarlos todos de una.

Debajo está el panel **"Cuántas empresas llevo"**, con el desglose por:

- **País** — cuántas llevas de Colombia, de México, de Perú…
- **Sector**
- **Tipo de software** que necesita cada una

Cada valor aparece como una pastilla con su número al lado (`Colombia 52`).
Haz clic en una y la tabla se filtra por ese valor; clic otra vez y se quita.
Las que no tienen el dato lleno se agrupan en **Sin especificar**, así sabes
cuántas fichas te falta completar.

Los números del panel respetan los otros filtros que tengas puestos: si estás
viendo solo el estado *Respondido*, el desglose por país te dice cuántas
respondieron en cada país. El título del panel te avisa cuando eso pasa. Puedes
plegar el panel haciendo clic en su título; se queda como lo dejes.

Los tres desplegables de la barra (*país*, *sector*, *tipo de software*) también
traen el número entre paréntesis en cada opción.

## El botón "Validar correos"

Revisa los correos de la lista que estés viendo y les pone la marca de
verificación automáticamente. Detecta:

- correos mal escritos o sin formato válido → ✗
- dominios temporales tipo mailinator → ✗
- errores de tipeo comunes (`gmail.co`, `hotmial.com`) → ?
- buzones genéricos (`info@`, `ventas@`) que casi nunca lee quien decide → ?
- el resto → ✓

**Importante:** es una revisión *de formato*, hecha dentro de tu propio equipo.
Confirma que el correo está bien escrito, no que el buzón exista ni que reciba
mensajes. Para eso hace falta un servicio como Hunter.io o Snov.io, que necesita
una cuenta con clave de API y **envía las direcciones de tus contactos a ese
servicio**. Se puede conectar si consigues la clave — dime y lo dejo listo.

## Dónde queda guardada la información

**1. El archivo es la base de datos.** Si abres la app con `iniciar.bat`, tus
contactos viven en un archivo plano:

    C:\Users\monik\OneDrive\Documents\agenda-comercial.json

Cada cambio que hagas se escribe ahí solo — no hay que apretar nada, ni dar
permisos, ni descargar nada. El indicador a la derecha de los filtros lo confirma:
*"Guardado en agenda-comercial.json (62) · 18:24"*. Al abrir la app, los datos se
leen de ese archivo: **manda el archivo, no el navegador**. Y como está dentro de
OneDrive, se sincroniza solo a la nube.

Puedes moverlo a otra carpeta con la variable de entorno `AGENDA_DATOS`.

**2. Copias automáticas.** En `OneDrive\Documents\agenda-copias\` queda una copia
fechada por día, más una copia extra cada vez que la lista se achica (por si
borraste algo sin querer): `agenda-2026-08-31-antes-de-quedar-en-61.json`. Se
conservan las últimas 60 y las viejas se van borrando solas.

La escritura es atómica: se escribe en un temporal y se renombra, así que si se
corta la luz a mitad, el archivo bueno queda intacto. Nunca a medias.

**3. El navegador, de respaldo.** Cada cambio se guarda también dentro del
navegador. Eso es lo único que hay si abres `index.html` con doble clic
(`file://`), sin el servidor: ahí no hay archivo y la app te lo avisa con una
franja naranja que dice hace cuántos días no bajas una copia. Los dos modos
guardan por separado, así que **elige uno y quédate con ese** —
`iniciar.bat` es el recomendado.

**Migrar del doble clic al archivo:** abre el `file://`, **Exportar JSON**, luego
abre `iniciar.bat` e **Importar** ese archivo. De ahí en adelante ya queda solo.

**4. Respaldos manuales.** **Exportar CSV** (abre bien en Excel en español) y
**Exportar JSON**. El CSV exporta lo que estés viendo, así que puedes filtrar por
estado y exportar solo ese grupo.

**Importar** lee `.csv` o `.json`. Reconoce las columnas por su nombre, así que
sirve para cargar listas bajadas de Apollo, LinkedIn o una planilla de Excel
(guárdala como CSV UTF-8). Las fechas pueden venir como `DD/MM/AAAA` o
`AAAA-MM-DD`.

## Cambiar muchos estados de una sola vez

No hace falta entrar empresa por empresa. **Importar no duplica: si la empresa ya
está, la actualiza.**

Cómo reconoce que ya la tienes, en este orden:

1. el **correo** (lo más seguro),
2. la **empresa + el contacto**,
3. la **empresa** sola.

**El archivo siempre tiene que decir de qué empresa habla.** La columna *Estado*
sola no sirve: si dejas la fila entera vacía y solo llenas el estado, la app no
tiene cómo saber a quién actualizarle qué, y esa fila se ignora. Necesita
**Empresa** (o **Correo**) llena en cada fila.

**Las demás columnas sí pueden ir vacías, o ni estar.** Una casilla vacía nunca
borra lo que ya tenías. Por eso el archivo mínimo son dos columnas:

| Empresa | Estado |
|---|---|
| Panadería Luz | Respondido |
| Ferretería Sur | Descartado |

Guárdalo como CSV UTF-8, dale *Importar*, y esas dos empresas quedan con el
estado nuevo — con sus notas, fechas y correos intactos. Las empresas del archivo
que no tengas todavía se agregan como nuevas.

### Te pregunta antes de reemplazar

Si el archivo trae un dato **distinto** en una casilla que **ya tenías escrita**,
la app no lo cambia a la brava: abre una ventana mostrándote empresa por empresa
qué se iría a reemplazar (`Estado: Contactado → Respondido`) y te deja escoger:

- **Sí, reemplazar** — se aplica todo lo del archivo.
- **No, solo llenar lo vacío** — respeta lo que ya tenías escrito y únicamente
  completa las casillas que estaban en blanco.
- **Cancelar** — no se toca nada.

La pregunta solo aparece cuando hay algo que pisar. Si el archivo únicamente
agrega empresas nuevas o llena casillas vacías, entra directo sin molestarte.

El aviso al terminar te dice qué pasó: *"Listo: 2 empresa(s) nueva(s), 37
actualizada(s), 5 sin cambios."*

**Las dos formas de armar el archivo:**

- **Rápida** — un Excel nuevo con solo `Empresa` y `Estado` (o `Correo` y
  `Estado`). Es la más limpia porque Excel no puede dañar ninguna otra columna.
- **Completa** — *Exportar CSV*, ábrelo en Excel, cambia la columna *Estado* y
  vuelve a guardarlo como CSV. Funciona igual, solo ten cuidado de que Excel no
  te reformatee las columnas de fecha.

El estado se escribe como quieras: `reunion agendada`, `REUNIÓN AGENDADA` y
`Reunión agendada` valen lo mismo. Si escribes algo que no es ninguno de los
cinco estados, esa casilla se ignora y la empresa conserva el que tenía.

**Un solo caso queda sin tocar:** si tienes dos fichas de la *misma empresa* con
contactos distintos y el archivo solo trae la columna *Empresa*, no hay cómo
saber a cuál de las dos le toca el cambio. La app las deja quietas y te avisa
(*"3 sin tocar por empresa repetida"*). Agrégale la columna *Correo* al archivo y
se resuelve.

## El flujo de trabajo

Mientras la tabla esté vacía, la app muestra los tres pasos del proceso:

1. **Busca y filtra** — arma la lista de pymes y de quien decide en cada una
   (Apollo.io, LinkedIn Sales Navigator, cámaras de comercio, directorios locales).
2. **Importa y valida** — trae la lista con *Importar* y pásale *Validar correos*
   antes de gastar tiempo escribiendo a direcciones malas.
3. **Agenda y transfiere** — cuando acepten la reunión, pon la fecha y pega el
   link de la videollamada: ahí queda listo para que tu socio lo atienda.

## Uso diario

- **+ Nuevo contacto** (o `Ctrl+N`) abre el formulario.
- Clic en una tarjeta de arriba para filtrar por ese estado; otro clic lo quita.
- Clic en la celda de *Verificación* para cambiar la marca sin abrir el formulario.
- Clic en el encabezado de una columna para ordenar; otro clic invierte el orden.
- **Editar** y **Borrar** aparecen al pasar el mouse sobre la fila.

## Recomendación de respaldo

Vincula el archivo una vez dentro de OneDrive y exporta un CSV al cierre de cada
semana como copia histórica.

## Archivos

- `index.html` — la aplicación completa.
- `LEEME.md` — este documento.
- `servidor.js` e `iniciar.bat` — opcionales, para abrirla en `localhost`.
