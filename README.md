# Agenda Comercial

Aplicación web local para llevar la **prospección comercial** de una empresa de software:
a qué empresas se contactó, en qué va cada conversación, a quién toca volver a escribirle
y qué reuniones quedaron agendadas.

## Qué resuelve

Quien hace prospección en frío suele llevar todo en un Excel que se desordena rápido:
no sabe a quién le toca insistir hoy, pierde el link de la reunión o duplica empresas
al cargar listas nuevas. Esta app ordena ese flujo en un solo lugar.

## Funcionalidades

- **Registro de prospectos:** empresa, país, sector, contacto, cargo, correo, tipo de software que necesita, estado y notas.
- **Tarjeta "A seguir":** muestra solo las empresas a las que ya toca volver a escribirles.
- **Alertas de seguimiento:** el próximo contacto se marca en naranja si es hoy y en rojo si está vencido.
- **Filtros y conteos:** por país, sector, estado y tipo de software, con desglose clicable.
- **Validación de correos:** detecta formatos inválidos, dominios temporales, errores de tipeo (`gmail.co`) y buzones genéricos.
- **Importar / exportar CSV y JSON:** la importación actualiza sin duplicar (reconoce por correo, empresa + contacto o empresa) y pregunta antes de reemplazar datos.
- **Guardado automático en archivo** con escritura atómica y copias de seguridad diarias.

## Tecnologías

- HTML, CSS y JavaScript (sin frameworks)
- Node.js (servidor local con el módulo `http`, sin dependencias externas)
- Persistencia en archivo JSON + respaldo en `localStorage`

## Cómo ejecutarla

```bash
node servidor.js
```

Luego abrir `http://localhost:8787`. En Windows también sirve doble clic en `iniciar.bat`.

El servidor solo escucha en la propia máquina (loopback): no queda expuesto a la red.
Los datos se guardan fuera del repositorio, así que nunca se suben a GitHub.

Más detalle de uso en [LEEME.md](LEEME.md).

## Autora

**Mónica Montoya**, desarrolladora de software.
[LinkedIn](https://www.linkedin.com/in/monica-montoya-404885228)
