// Servidor local de la Agenda Comercial.
//
// Hace dos cosas:
//   1. Sirve la app en http://localhost:8787
//   2. Guarda los contactos en un archivo .json plano. Ese archivo ES la base de
//      datos: el navegador solo es la pantalla. Cada cambio que hagas en la app
//      se escribe ahi solo, sin pedir permisos ni abrir dialogos.
//
// Solo escucha en tu propia PC (loopback IPv4 e IPv6): no queda expuesto a la
// red ni a internet.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PUERTO = 8787;
const RAIZ = __dirname;
const COPIAS_A_GUARDAR = 60;

// Donde vive la base de datos. Por defecto en OneDrive (asi se sincroniza sola
// a la nube); si no existe esa carpeta, queda junto a la app.
// Se puede mover poniendo la variable de entorno AGENDA_DATOS.
function rutaDatos(){
  if(process.env.AGENDA_DATOS) return path.resolve(process.env.AGENDA_DATOS);
  const documentos = path.join(process.env.USERPROFILE || RAIZ, 'OneDrive', 'Documents');
  if(fs.existsSync(documentos)) return path.join(documentos, 'agenda-comercial.json');
  return path.join(RAIZ, 'agenda-comercial.json');
}
const DATOS  = rutaDatos();
const COPIAS = path.join(path.dirname(DATOS), 'agenda-copias');

const TIPOS = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8',
                '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8',
                '.ico':'image/x-icon' };

/* ---------- base de datos ---------- */

function leer(){
  try{
    const d = JSON.parse(fs.readFileSync(DATOS, 'utf8'));
    return Array.isArray(d) ? d : [];
  }catch(e){
    return [];   // todavia no existe el archivo, o quedo ilegible
  }
}

// Guarda una copia fechada en la carpeta agenda-copias. Una por dia; y ademas
// una extra, con su propio nombre, cada vez que la lista se achica (por si se
// borro algo sin querer).
function copiaDeSeguridad(motivo){
  try{
    if(!fs.existsSync(DATOS)) return;
    fs.mkdirSync(COPIAS, { recursive: true });
    const dia = new Date().toISOString().slice(0, 10);
    const nombre = motivo ? 'agenda-' + dia + '-' + motivo + '.json' : 'agenda-' + dia + '.json';
    const destino = path.join(COPIAS, nombre);
    if(motivo || !fs.existsSync(destino)){
      fs.copyFileSync(DATOS, destino);
      if(motivo) console.log('Copia extra: ' + nombre);
    }
    // Rotacion: deja solo las ultimas COPIAS_A_GUARDAR copias automaticas.
    const viejas = fs.readdirSync(COPIAS)
      .filter(n => /^agenda-\d{4}-\d{2}-\d{2}.*\.json$/.test(n)).sort();
    while(viejas.length > COPIAS_A_GUARDAR) fs.unlinkSync(path.join(COPIAS, viejas.shift()));
  }catch(e){
    console.error('No se pudo hacer la copia de seguridad: ' + e.message);
  }
}

function escribir(nuevo){
  const antes = leer();
  copiaDeSeguridad(nuevo.length < antes.length ? 'antes-de-quedar-en-' + nuevo.length : '');
  fs.mkdirSync(path.dirname(DATOS), { recursive: true });
  // Se escribe en un temporal y se renombra: si se corta la luz a mitad,
  // el archivo bueno sigue intacto. Nunca queda a medias.
  const tmp = DATOS + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(nuevo, null, 2), 'utf8');
  fs.renameSync(tmp, DATOS);
  return nuevo.length;
}

/* ---------- respuestas ---------- */

function responderJson(res, codigo, obj){
  const cuerpo = JSON.stringify(obj);
  res.writeHead(codigo, { 'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store' });
  res.end(cuerpo);
}

function recibirCuerpo(req, listo){
  let cuerpo = '';
  req.on('data', c => {
    cuerpo += c;
    if(cuerpo.length > 25e6){ req.destroy(); }   // freno por si algo se desboca
  });
  req.on('end', () => listo(cuerpo));
}

function atender(req, res){
  const ruta = decodeURIComponent(req.url.split('?')[0]);

  /* --- la base de datos --- */
  if(ruta === '/api/datos'){
    if(req.method === 'GET'){
      return responderJson(res, 200, leer());
    }
    if(req.method === 'PUT' || req.method === 'POST'){
      return recibirCuerpo(req, cuerpo => {
        try{
          const d = JSON.parse(cuerpo);
          if(!Array.isArray(d)) throw new Error('Se esperaba una lista de contactos');
          const n = escribir(d);
          console.log(new Date().toLocaleTimeString() + '  guardados ' + n + ' contactos');
          responderJson(res, 200, { ok:true, guardados:n, archivo:path.basename(DATOS) });
        }catch(e){
          console.error('No se pudo guardar: ' + e.message);
          responderJson(res, 400, { ok:false, error:e.message });
        }
      });
    }
    return responderJson(res, 405, { ok:false, error:'Metodo no permitido' });
  }

  /* --- donde quedo el archivo, para mostrarlo en la app --- */
  if(ruta === '/api/info'){
    const existe = fs.existsSync(DATOS);
    return responderJson(res, 200, {
      archivo: DATOS,
      nombre: path.basename(DATOS),
      copias: COPIAS,
      existe: existe,
      contactos: existe ? leer().length : 0
    });
  }

  /* --- la app --- */
  const rel = ruta === '/' ? '/index.html' : ruta;
  const archivo = path.join(RAIZ, path.normalize(rel).replace(/^([\\/])+/, ''));
  if(!archivo.startsWith(RAIZ)){ res.writeHead(403).end('Prohibido'); return; }
  fs.readFile(archivo, (err, buf) => {
    if(err){ res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}).end('No encontrado'); return; }
    res.writeHead(200, {
      'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(buf);
  });
}

/* ---------- arranque ---------- */

// Chrome puede resolver "localhost" a ::1 (IPv6) o a 127.0.0.1 (IPv4),
// asi que escuchamos en las dos direcciones de loopback.
let listos = 0;
for(const host of ['127.0.0.1', '::1']){
  const s = http.createServer(atender);
  s.on('error', e => {
    if(e.code === 'EADDRINUSE'){
      console.error('El puerto ' + PUERTO + ' ya esta en uso. Puede que la aplicacion ya este abierta.');
      process.exit(1);
    }
    // Si el sistema no tiene IPv6, seguimos solo con IPv4.
  });
  s.listen(PUERTO, host, () => {
    if(++listos === 1){
      const n = leer().length;
      console.log('Agenda Comercial corriendo en http://localhost:' + PUERTO);
      console.log('Base de datos: ' + DATOS + (n ? '  (' + n + ' contactos)' : '  (vacia por ahora)'));
      console.log('Copias de seguridad: ' + COPIAS);
      console.log('Deja esta ventana abierta mientras uses la aplicacion.');
      console.log('Para cerrar: presiona Ctrl+C o cierra esta ventana.');
    }
  });
}
