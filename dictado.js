/* Dictado por voz. Dos partes:
   1) interpretarDictado(): convierte una frase en una lista de productos.
   2) La hoja donde se dicta, se revisa y se guarda.
   Regla central: "tarro de 400 gramos" es el TAMAÑO del envase y la cantidad son tarros;
   "400 gramos de habas" es la CANTIDAD. Usa las funciones de app.js. */
'use strict';

const NUMEROS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13,
  catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22,
  veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29, treinta: 30, cuarenta: 40, cincuenta: 50,
  sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
  seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };
const ENVASES = [['tarro', /^tarr(o|it)/], ['lata', /^lat(a|it)/], ['botella', /^botell/], ['bolsa', /^bols/], ['paquete', /^paquet/], ['frasco', /^frasc/], ['sobre', /^sobres?$/],
  ['caja de cartón', /^(caj(a|it)|carton$)/], ['sachet', /^sachets?$/], ['saco', /^sac(o|os|it)/], ['pote', /^potes?$/], ['bidón', /^bidon/], ['galón', /^galon/], ['envase', /^envases?$/], ['', /^unidad/]];
const MEDIDAS = [['kg', /^(kg|kgs|kilo|kilos|kilogramos?)$/], ['g', /^(g|gr|grs|gramos?)$/], ['L', /^(l|lt|lts|litros?)$/], ['ml', /^(ml|mililitros?|cc)$/], ['oz', /^(oz|onzas?)$/]];
const MES_DICTADO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 's(?:ep)?tiembre', 'octubre', 'noviembre', 'diciembre'].map(m => new RegExp(`^${m}$`));
const SINGULAR = { atunes: 'atún', leches: 'leche', aceites: 'aceite', harinas: 'harina', yogures: 'yogur', conservas: 'conserva' };
const RELLENO = /^(guarda|guardar|guarde|guardamos|guardo|tengo|tenemos|hay|agrega|agregar|agregue|anota|anotar|registra|registrar|pon|poner|puse|compre|compramos|tambien|ademas|luego|despues|otro|otra|cantidad|nombre|son|es|ahora|bueno|ya|eh|y|de|del|el|la|los|las|lo|que|con|en|a)$/;
const APODOS = [['grande', /^grandes?$/], ['chica', /^(chic[oa]s?|chiquit[oa]s?|pequen[oa]s?|pequenit[oa]s?)$/], ['mediana', /^median[oa]s?$/], ['familiar', /^familiar(es)?$/]];
const apodoDe = n => (APODOS.find(([, re]) => re.test(n || '')) || [''])[0];
// Marcas comunes en el Perú. Con ":" va el producto cuando solo se dice la marca ("3 tarros de Gloria").
// Además se reconocen las que ya guardaste, las dichas con "marca …" y las que el dictado escribe con mayúscula.
const MARCAS = `Gloria:Leche|Pura Vida:Leche|Ideal:Leche|Laive:Leche|Bonlé:Leche|Anchor:Leche|Nestlé|Primor:Aceite|Cocinero:Aceite|Cil:Aceite|Capri:Aceite|Costeño:Arroz|Paisana:Arroz|Faraón:Arroz|Vallenorte:Arroz
Don Vittorio:Fideos|Lavaggi:Fideos|Molitalia:Fideos|Nicolini:Fideos|Santa Catalina|Blanca Flor:Harina|Florida:Atún|Campomar:Atún|A1|Real|Aconcagua|Dos Caballos|Arica|Tres Ositos:Avena|3 Ositos:Avena|Quaker:Avena|Santa Ana
Alacena|Bell's|Bells|Tottus|Metro|Emsal:Sal|Marina:Sal|Cartavio:Azúcar|Casa Grande:Azúcar|Dulfina:Azúcar|San Luis:Agua|Cielo:Agua|San Mateo:Agua|San Carlos:Agua|Inca Kola:Gaseosa|Coca Cola:Gaseosa|Kikko:Sillao|Milo|Nescafé:Café|Altomayo:Café|Maggi|Fanny:Mermelada`
  .split(/[|\n]/).map(m => { const [nombre, producto] = m.split(':'); return { nombre: nombre === '3 Ositos' ? 'Tres Ositos' : nombre, n: norm(nombre).split(' '), producto }; });
function marcaEn(t, i) {
  const propias = [...new Set(db.lotes.map(l => l.marca).filter(Boolean))].map(nombre => ({ nombre, n: norm(nombre).split(/\s+/) }));
  return [...propias, ...MARCAS].filter(m => m.n.every((w, k) => t[i + k] && !t[i + k].corte && t[i + k].n === w)).sort((a, b) => b.n.length - a.n.length)[0];
}
const APROX = /^(aproximad[oa]s?|aproximadamente|aprox|casi|unos|unas|alrededor)$/;
const HABLA = /^(eso|esto|esa|ese|pero|yo|se|si|esta|estan|tiene|tienen|pesa|pesan|viene|vienen|creo|aqui|tambien)$/;
const LUGAR = /^(mercado|feria|bodega|tienda|supermercado|chacra)$/;
const COLA = /^(y|de|del|el|la|los|las|lo|que|con|en|a|son|es|cada|uno|una|peso|tamano|cantidad|marca|se|todo|todos|todas|tambien|ademas)$/;

function envaseDe(n) { const e = ENVASES.find(([, re]) => re.test(n)); return e ? e[0] : null; }
function medidaDe(n) { const m = MEDIDAS.find(([, re]) => re.test(n)); return m ? m[0] : null; }
const mesDe = n => MES_DICTADO.findIndex(re => re.test(n || ''));

function partir(texto) {
  const crudo = (texto.normalize('NFC').match(/\d{4}[/-]\d{1,2}(?:[/-]\d{1,2})?|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}[/-]\d{4}|\d{1,2}[/-]\d{1,2}|\d+(?:[.,]\d+)?|[½¼¾]|[\p{L}]+|[,;.\n]/gu) || [])
    .map(o => ({ o, n: norm(o) }));
  const r = [];
  for (let i = 0; i < crudo.length; i++) {
    const t = crudo[i], sig = k => (crudo[i + k] || {}).n;
    const frac = { '½': .5, '¼': .25, '¾': .75 }[t.o];
    if (/^[,;.\n]$/.test(t.o)) r.push({ corte: true });
    else if (frac) r.push({ ...t, num: frac });
    else if (/^\d+[/-]\d/.test(t.o)) {
      const q = t.o.match(/^([13])\/([24])$/);
      r.push(q ? { ...t, num: q[1] / q[2] } : { ...t, fecha: t.o });
    } else if (/^\d/.test(t.o)) r.push({ ...t, num: Number(t.o.replace(',', '.')) });
    else if (/^medi[oa]$/.test(t.n)) r.push({ ...t, num: .5 });
    else if (t.n === 'cuarto' || t.n === 'cuartos') {
      const a = r[r.length - 1];
      if (a && a.num <= 3) a.num = a.num / 4; else r.push({ ...t, num: .25 });
    } else if (t.n in NUMEROS || t.n === 'mil') {
      // "cuatrocientos cincuenta", "treinta y dos", "dos mil veintiocho"
      let total = 0, grupo = 0, j = i, ultimo = Infinity; const ini = i;
      for (; j < crudo.length; j++) {
        const n = crudo[j].n;
        if (n === 'mil' && !total) { total = (grupo || 1) * 1000; grupo = 0; ultimo = 1000; continue; }
        if (n === 'y' && ultimo >= 30 && ultimo < 100 && NUMEROS[(crudo[j + 1] || {}).n] < 10) continue;
        const v = NUMEROS[n];
        if (!v || !(v < ultimo && (ultimo === Infinity || ultimo >= 1000 || (ultimo >= 100 && v < 100) || (ultimo >= 30 && v < 10)))) break;
        grupo += v; ultimo = v;
      }
      r.push({ o: crudo.slice(ini, j).map(x => x.o).join(' '), n: crudo.slice(ini, j).map(x => x.n).join(' '), num: total + grupo }); i = j - 1;
    } else if (/^docenas?$/.test(t.n)) {
      const a = r[r.length - 1];
      if (a && a.num) a.num *= 12; else r.push({ ...t, num: 12 });
      if (sig(1) === 'de') i++;
    } else r.push(t);
  }
  return r;
}

const ymd = (y, m, d) => { const f = new Date(y, m - 1, d); return f.getMonth() === m - 1 && f.getDate() === d ? fechaStr(f) : null; };
// Lee una fecha desde la posición i. futura: sin año, se elige la próxima (vencimiento) o la última pasada (compra)
function leerFecha(t, i, futura) {
  const H = hoy(), anio = Number(H.slice(0, 4)), n = k => (t[k] || {}).n;
  const salto = re => { while (t[i] && !t[i].corte && re.test(t[i].n)) i++; };
  salto(/^(el|en|dia|para|de|del|a|fin|fines|aproximadamente|mas|o|menos)$/);
  const x = t[i]; if (!x || x.corte) return null;
  const completo = a => a < 100 ? 2000 + a : a;
  const elegir = hacer => { // hacer(año) → fecha
    const f = hacer(anio); if (!f) return hacer(anio + 1);
    return futura ? (f < H ? hacer(anio + 1) : f) : (f > H ? hacer(anio - 1) : f);
  };
  if (x.fecha) {
    const p = x.fecha.split(/[/-]/).map(Number);
    let f = null, aprox = false;
    if (p.length === 3) f = p[0] > 31 ? ymd(p[0], p[1], p[2]) : ymd(completo(p[2]), p[1], p[0]);
    else if (p[1] > 12 || p[0] > 31) { const [m, a] = p[0] > 31 ? [p[1], p[0]] : p; aprox = true; if (m >= 1 && m <= 12) f = futura ? ymd(completo(a), m, new Date(completo(a), m, 0).getDate()) : ymd(completo(a), m, 1); }
    else f = elegir(a => ymd(a, p[1], p[0]));
    return f && { f, aprox, i: i + 1 };
  }
  if (x.n === 'hoy') return { f: H, i: i + 1 };
  if (x.n === 'ayer') return { f: sumarDias(H, -1), i: i + 1 };
  if (x.n === 'anteayer') return { f: sumarDias(H, -2), i: i + 1 };
  if (x.n === 'manana') return { f: sumarDias(H, 1), i: i + 1 };
  let k = x.n === 'hace' || x.n === 'dentro' ? i + 1 : i;
  if (n(k) === 'de') k++;
  if (t[k] && t[k].num) {
    const u = n(k + 1) || '', s = futura ? 1 : -1, c = t[k].num;
    if (/^dias?$/.test(u)) return { f: sumarDias(H, s * Math.round(c)), i: k + 2 };
    if (/^semanas?$/.test(u)) return { f: sumarDias(H, s * Math.round(c * 7)), aprox: true, i: k + 2 };
    if (/^mes(es)?$/.test(u)) return { f: sumarMeses(H, s * Math.round(c)), aprox: true, i: k + 2 };
    if (/^anos?$/.test(u)) return { f: sumarMeses(H, s * Math.round(c * 12)), aprox: true, i: k + 2 };
  }
  // "15 de marzo de 2028" o "marzo de 2028" (sin día: último del mes al vencer, primero al comprar)
  let dia = 0;
  if (x.num && x.num <= 31 && Number.isInteger(x.num) && (mesDe(n(i + 1)) >= 0 || (n(i + 1) === 'de' && mesDe(n(i + 2)) >= 0))) { dia = x.num; i += n(i + 1) === 'de' ? 2 : 1; }
  else if (x.num === 1 && /^primero$/.test(x.n)) { dia = 1; i++; }
  const m = mesDe(n(i)) + 1;
  if (m) {
    i++;
    const j = /^(de|del)$/.test(n(i)) ? i + 1 : i;
    const j2 = n(j) === 'ano' ? j + 1 : j;
    const v = (t[j2] || {}).num, a = v >= 2000 && v < 2100 ? v : 0;
    if (a) i = j2 + 1;
    const hacer = y => dia ? ymd(y, m, dia) : futura ? ymd(y, m, new Date(y, m, 0).getDate()) : ymd(y, m, 1);
    const f = a ? hacer(a) : elegir(hacer);
    return f && { f, aprox: !dia, i };
  }
  if (x.num >= 2000 && x.num < 2100 && Number.isInteger(x.num)) return { f: futura ? ymd(x.num, 12, 31) : ymd(x.num, 1, 1), aprox: true, i: i + 1 };
  return null;
}

function buscarCajaDictada(t, i) { // t[i] es "caja"; devuelve { id, i } si nombra una caja existente
  const num = (t[i + 1] || {}).num;
  let j = i + 2, casa = null;
  const k = /^(de|en)$/.test((t[j] || {}).n) ? j + 1 : j;
  const lu = db.lugares.find(l => t[k] && !t[k].corte && norm(l.nombre).split(/\s+/)[0] === t[k].n);
  const d = (t[i + 2] || {}).n;
  if (num && !(d && (medidaDe(d) || envaseDe(d) !== null))) {   // "en caja 2 litros" es el envase
    const cand = db.cajas.filter(c => new RegExp(`\\b0*${num}\\b`).test(norm(c.nombre)) && (!lu || c.lugarId === lu.id));
    if (lu) { casa = lu.id; j = k + 1; }
    const c = cand.find(x => !casa && x.lugarId === (estado.casa || (buscar('cajas', dictado.caja || estado.caja || leerPref('ultimaCaja')) || {}).lugarId)) || cand.sort(porNombre)[0];
    return { id: c ? c.id : null, dicho: 'caja ' + num, i: j };
  }
  const resto = t.slice(i + 1, i + 8), fin = resto.findIndex(x => x.corte);
  const dicho = (fin < 0 ? resto : resto.slice(0, fin)).map(x => x.n).join(' ');
  const c = db.cajas.map(x => ({ x, n: norm(x.nombre).replace(/^caja\s*(de\s+)?/, '').replace(/[^a-z0-9]+/g, ' ').trim() }))
    .filter(({ n }) => n && (' ' + dicho + ' ').replace(/^ de /, ' ').startsWith(' ' + n + ' ')).sort((a, b) => b.n.length - a.n.length)[0];
  if (!c) return null;
  return { id: c.x.id, i: i + 1 + (/^de /.test(dicho) && !/^de /.test(c.n) ? 1 : 0) + c.n.split(' ').length };
}

// Devuelve { items, sueltos }. sueltos: datos sin producto ("vencen en marzo"), para el último ya dictado
const capitalizar = s => s && s[0].toUpperCase() + s.slice(1);

function interpretarDictado(texto) {
  const t = partir(texto), items = [], noEncontradas = [];
  const vacio = () => ({ nombre: [], marca: '', marcaDe: null, apodo: '', nota: '', aprox: false, cuenta: null, envase: null, medida: null, vence: undefined, compra: null, compraAprox: false, cajaId: null });
  let a = vacio(), corte = false, paraTodos = null, sueltos = null;
  const hay = x => x.nombre.length || x.marca;
  const conDatos = x => hay(x) || x.apodo || x.cuenta || x.envase || x.medida || x.vence !== undefined || x.compra || x.cajaId;
  const cerrar = () => { if (hay(a)) items.push(a); else if (conDatos(a)) { if (items.length) mezclar(items[items.length - 1], a); else sueltos = { ...a }; } a = vacio(); };
  const mezclar = (x, y) => { ['nota', 'apodo', 'cuenta', 'envase', 'medida', 'compra', 'cajaId'].forEach(k => { if (y[k] && !x[k]) x[k] = y[k]; }); if (y.vence !== undefined) x.vence = y.vence; if (y.compraAprox) x.compraAprox = true; };
  for (let i = 0; i < t.length; i++) {
    const x = t[i], sig = t[i + 1] || {}, n = x.n;
    if (x.corte) { corte = true; continue; }
    // "producto 2": separa, salvo "producto 2 tarros…", donde 2 es la cantidad
    if (/^productos?$/.test(n) || /^(siguiente|item)$/.test(n)) {
      if (hay(a)) cerrar();
      const d = t[i + 2] || {};
      if (sig.num && !(d.n && (envaseDe(d.n) !== null || medidaDe(d.n)))) i++;
      corte = false; continue;
    }
    if (/^tod[oa]s?$/.test(n) && /^(venc|cadu|compr)/.test((t[i + 1] || {}).n || '')) { paraTodos = true; continue; }
    // palabras de relleno al hablar, y "aproximadamente", "unos", "más o menos"
    if (n === 'mas' && sig.n === 'o' && (t[i + 2] || {}).n === 'menos') { a.aprox = true; i += 2; continue; }
    if (APROX.test(n)) { a.aprox = true; continue; }
    if (n === 'por' && sig.n === 'ejemplo') { i++; continue; }
    if (HABLA.test(n)) continue;
    if (LUGAR.test(n) && /^(el|la|del|en)$/.test((t[i - 1] || {}).n || '')) { a.nota = 'Comprado en ' + (/^(feria|bodega|tienda|chacra)$/.test(n) ? 'la ' : 'el ') + n; corte = false; continue; }
    // vencimiento
    const negado = /^(sin|no|ni)$/.test(n);
    if (negado) {
      let j = i + 1; while (t[j] && !t[j].corte && /^(tiene|tienen|trae|hay|fecha|de|se|una?|la|ni|marca|ninguna|tampoco)$/.test(t[j].n)) j++;
      if (t[j] && /^(venc|cadu)/.test(t[j].n || '') && t[j - 1].n !== 'marca') { a.vence = null; if (paraTodos === true) paraTodos = { vence: null }; i = j; corte = false; continue; }
      if (t.slice(i, j).some(y => y.n === 'marca')) { i = j - 1; corte = false; continue; } // "sin marca"
    }
    if (n === 'fecha' && /^(de|venc)/.test(sig.n || '')) continue;
    if (/^(vence|vencen|vencimiento|vencera|venceran|caduca|caducan|caducidad)$/.test(n)) {
      const f = leerFecha(t, i + 1, true);
      if (f) { a.vence = f.f; if (paraTodos === true) paraTodos = { vence: f.f }; i = f.i - 1; } else a.vence = undefined;
      corte = false; continue;
    }
    // compra
    if (/^(comprad[oa]s?|compre|compramos|guardad[oa]s?)$/.test(n)) {
      const f = leerFecha(t, i + 1, false);
      if (f) { a.compra = f.f; a.compraAprox = !!f.aprox; if (paraTodos === true) paraTodos = { compra: f.f, compraAprox: !!f.aprox }; i = f.i - 1; corte = false; continue; }
      if (!/^compr(e|amos)$/.test(n) || hay(a)) continue;
    }
    // "en la caja 2"
    if (/^caja$/.test(n) && !(t[i - 1] && t[i - 1].num)) {
      const c = buscarCajaDictada(t, i);
      if (c) { if (c.id) a.cajaId = c.id; else noEncontradas.push(c.dicho); i = c.i - 1; corte = false; continue; }
    }
    // marca: "marca Gloria", una conocida o una ya guardada
    if (n === 'marca') {
      let j = i + 1; while (/^(es|de|la)$/.test((t[j] || {}).n || '')) j++;
      const m = marcaEn(t, j);
      if (m) { a.marca = m.nombre; j += m.n.length; } else {
        const w = [];
        while (t[j] && !t[j].corte && !t[j].num && !t[j].fecha && envaseDe(t[j].n) === null && !medidaDe(t[j].n) && !apodoDe(t[j].n) && !/^(de|en|con|y|sin|no|vence.*|caduca.*|compra.*|tamano|peso|cantidad|producto)$/.test(t[j].n)) w.push(t[j++].o);
        a.marca = capitalizar(w.join(' '));
      }
      i = j - 1; corte = false; continue;
    }
    const mk = marcaEn(t, i);
    if (mk) {
      if (a.marca) cerrar();
      let j = i + mk.n.length; a.marca = mk.nombre; a.marcaDe = mk.producto;
      while (t[j] && /^(light|lite|zero|plus|kids|premium|extra)$/.test(t[j].n || '')) a.marca += ' ' + capitalizar(t[j++].o);
      i = j - 1; corte = false; continue;
    }
    const ap = apodoDe(n);
    if (ap) { a.apodo = ap; corte = false; continue; }
    // "un cuarto de kilo", "medio de kilo"
    if (x.num < 1 && sig.n === 'de' && medidaDe((t[i + 2] || {}).n || '')) { t.splice(i + 1, 1); i--; continue; }
    if (x.num) {
      let num = x.num, k = i + 1;
      const env = sig.n ? envaseDe(sig.n) : null, med = sig.n ? medidaDe(sig.n) : null;
      const enNombre = hay(a) && !corte && env === null && !med && (t[i - 1] || {}).n !== 'y' && /^(ositos|estrellas|semillas|cereales|quesos|leches)$/.test(sig.n || '');
      if (enNombre) { a.nombre.push(x); continue; }
      let b = i - 1; while (t[b] && !t[b].corte && APROX.test(t[b].n)) b--;
      const antes = (t[b] || {}).n || '', esTamano = antes === 'de' || antes === 'por';
      const corrige = /^(tiene|tienen|pesa|pesan)$/.test(antes);   // "tiene unos 200 gramos": dato del mismo producto
      if (med) {
        k++;
        if ((t[k] || {}).n === 'y' && [.5, .25].includes((t[k + 1] || {}).num) && !/^(kilo|litro|kg|l|de)/.test((t[k + 2] || {}).n === 'de' ? '' : (t[k + 2] || {}).n || '')) { num += t[k + 1].num; k += 2; }
        // "… 2 kilos de arroz" después de un producto completo empieza otro
        if (hay(a) && !esTamano && !corrige && ((a.medida) || (t[k] || {}).n === 'de')) cerrar();
        a.medida = { num, u: med, tamano: esTamano, antes: !hay(a) }; i = k - 1; corte = false; continue;
      }
      if (env !== null) {
        if (hay(a) && (a.cuenta || a.medida || (t[k + 1] || {}).n === 'de' && !(t[k + 2] || {}).num)) cerrar();
        a.cuenta = num; a.envase = env; i = k; corte = false; continue;
      }
      if (x.n !== 'uno' || !hay(a)) {
        const fin = !sig.n || sig.corte;
        if (fin && hay(a) && !a.cuenta) { a.cuenta = num; corte = false; continue; } // "cantidad 3"
        if (hay(a)) cerrar();
        a.cuenta = num; corte = false; continue;
      }
      continue;
    }
    const env = envaseDe(n);
    if (/^(aluminio|metal|hojalata)$/.test(n)) { corte = false; continue; }
    if (env !== null && n !== 'sobre') {
      if (corte && hay(a) && a.envase) cerrar();
      if (!a.envase) a.envase = env;
      corte = false; continue;
    }
    if (!hay(a) && RELLENO.test(n)) continue;
    if (corte && hay(a) && !COLA.test(n)) cerrar();
    if (a.nombre.length && a.nombre[0].n === n && (t[i - 1] || {}).n === 'es') continue; // "yo sé que es chía"
    if (a.nombre.length && a.nombre[0].n === n && (a.marca || a.medida)) cerrar(); // "leche Gloria 400 gramos leche Pura Vida…"
    if (/^(cantidad|tamano|peso)$/.test(n) || x.fecha) continue;
    if (!COLA.test(n)) corte = false;
    if (RELLENO.test(n) && !hay(a)) continue;
    a.nombre.push(x);
  }
  cerrar();
  // "leche Gloria y Pura Vida": sin producto, se entiende el mismo de antes
  items.forEach((x, i) => { if (x.nombre.every(w => COLA.test(w.n))) { const ant = items[i - 1], l = db.lotes.find(y => y.marca === x.marca); x.fijo = (ant && ant.nombre.length && (!x.marcaDe || ant.fijo === x.marcaDe || x.marcaDe === capitalizar(ant.nombre[0].o)) && ant.nombre.filter(w => !COLA.test(w.n)).map(w => w.o).join(' ')) || x.marcaDe || (l && l.producto) || x.marca; } });
  if (paraTodos && paraTodos !== true) items.forEach(x => { if ('vence' in paraTodos && x.vence === undefined) x.vence = paraTodos.vence; if (paraTodos.compra && !x.compra) Object.assign(x, paraTodos); });
  // la caja dicha vale para lo dictado antes de nombrarla; lo que queda al final, para la última
  let caja = null;
  for (let i = items.length - 1; i >= 0; i--) { if (items[i].cajaId) caja = items[i].cajaId; else items[i].cajaId = caja; }
  for (const x of items) { if (x.cajaId) caja = x.cajaId; else x.cajaId = caja; }
  return { items: items.map(completar).filter(Boolean), sueltos, paraTodos: !!paraTodos, noEncontradas };
}

function completar(a) {
  let w = [...a.nombre], marca = a.marca;
  const limpiar = () => { while (w.length && COLA.test(w[w.length - 1].n)) w.pop(); while (w.length && RELLENO.test(w[0].n)) w.shift(); };
  limpiar();
  // marca desconocida: palabras con mayúscula después del nombre ("leche Bella Holandesa")
  if (!marca && w.length > 1 && !w.every(x => /^\p{Lu}/u.test(x.o))) {
    const i = w.findIndex((x, k) => k && /^\p{Lu}/u.test(x.o));
    if (i > 0) { let j = i; while (w[j] && /^\p{Lu}/u.test(w[j].o)) j++; marca = w.splice(i, j - i).map(x => x.o).join(' '); limpiar(); }
  }
  // conectores repetidos que quedan al sacar el envase, la marca o el tamaño
  w = w.filter((x, i) => !(w[i + 1] && /^(de|del|en|con|y)$/.test(x.n) && /^(de|del|en|con|y)$/.test(w[i + 1].n)));
  let producto = w.map((x, i) => i === 0 && SINGULAR[x.n] ? SINGULAR[x.n] : x.o).join(' ') || a.fijo || '';
  if (!producto) return null;
  producto = capitalizar(producto);
  const previo = db.lotes.find(l => norm(l.producto) === norm(producto));
  if (previo) producto = previo.producto;
  const r = { producto, marca, categoria: previo ? previo.categoria : categoriaDe(producto), cantidad: a.cuenta || 1, unidad: 'und', envase: a.envase || '', tamano: '', apodo: a.apodo, nota: a.nota,
    vence: a.vence, compra: a.compra || hoy(), compraAprox: a.compraAprox, cajaId: a.cajaId, dudosa: !a.cuenta };
  const m = a.medida;
  if (m) {
    const txt = `${nf.format(m.num)} ${m.u}`, suelto = !a.cuenta && !a.envase && !m.tamano && !a.apodo;
    if (r.categoria === 'Granel' && (m.u === 'kg' || m.u === 'g')) { // lo de granel siempre se cuenta en peso: 2 bolsas de 5 kg = 10 kg
      r.cantidad = redondear((a.cuenta || 1) * m.num); r.unidad = m.u; r.dudosa = false;
      r.apodo = '';   // en granel el peso ya dice todo
      r.nota = [a.cuenta && a.cuenta !== 1 ? `${nf.format(a.cuenta)} de ${txt}` : '', a.aprox ? 'Peso aproximado' : '', a.nota].filter(Boolean).join(' · ');
    } else if (suelto && (!marca || m.antes) && /^(kg|g|L)$/.test(m.u)) { r.cantidad = m.num; r.unidad = m.u; r.dudosa = false; }
    else r.tamano = txt;
  } else if (a.apodo) aplicarApodo(r);
  return r;
}
// "grande" y "chica" valen lo que se guardó la última vez para ese producto y envase.
// De inicio solo se sabe que la leche grande es el tarro de 400 g.
function aplicarApodo(x) {
  const igual = db.lotes.filter(l => l.apodo === x.apodo && l.tamano && norm(l.producto) === norm(x.producto) && (!x.envase || l.envase === x.envase))
    .sort((a, b) => (norm(a.marca || '') === norm(x.marca)) - (norm(b.marca || '') === norm(x.marca)) || (a.creado || '').localeCompare(b.creado || '')).pop();
  const lecheTarro = /^leche/.test(norm(x.producto)) && (!x.envase || x.envase === 'tarro');
  if (igual) { x.tamano = igual.tamano; x.envase = x.envase || igual.envase; }
  else if (lecheTarro) { x.envase = 'tarro'; if (x.apodo === 'grande') x.tamano = '400 g'; }
}

/* ---------- hoja de dictado ---------- */
const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
let reconocedor = null;
const dictado = { items: [], caja: '', dicho: '', estado: '' };
function detenerVoz() { if (reconocedor) { const r = reconocedor; reconocedor = null; try { r.abort(); } catch (e) { /* nada */ } } }

function abrirDictado() {
  const enCasa = cajasDe(estado.casa), ultima = leerPref('ultimaCaja');
  dictado.items = []; dictado.dicho = '';
  dictado.caja = estado.caja || (enCasa.some(c => c.id === ultima) ? ultima : (enCasa[0] || cajasDe('')[0]).id);
  dictado.estado = Reconocimiento ? '' : 'Este navegador no permite dictar. Escribe la frase o usa el micrófono del teclado.';
  pintarDictado();
  if (Reconocimiento) escuchar();
}
const opcionesCajas = valor => lugares().map(lu => `<optgroup label="${esc(lu.nombre)}">${opciones(cajasDe(lu.id).map(c => [c.id, c.nombre]), valor)}</optgroup>`).join('');
function tarjetaDictada(x, i) {
  return `<fieldset class="bloque dictado" data-i="${i}"><legend class="oculto">Producto ${i + 1}</legend>
    <div class="dos"><label class="lbl">Producto<input name="producto" value="${esc(x.producto)}" required maxlength="80" autocomplete="off"></label>
      <label class="lbl">Marca<input name="marca" value="${esc(x.marca)}" maxlength="60" autocomplete="off" placeholder="Opcional"></label></div>
    <label class="lbl${x.vence === undefined ? ' falta' : ''}">${x.vence === undefined ? 'Falta la fecha: ¿cuándo vence?' : 'Vence el'}<input type="date" name="vence" value="${esc(x.vence || '')}"></label>
    <label class="check"><input type="checkbox" name="sinVence"${x.vence === null ? ' checked' : ''}> No tiene fecha de vencimiento</label>
    <div class="dos"><label class="lbl">Cantidad<input name="cantidad" value="${esc(String(x.cantidad).replace('.', ','))}" inputmode="decimal" required autocomplete="off"></label>
      <label class="lbl">Medida<select name="unidad">${opciones([['und', 'Unidades'], ['kg', 'Kilos'], ['g', 'Gramos'], ['L', 'Litros']], x.unidad)}</select></label></div>
    ${x.nota ? `<p class="ayuda">${esc(x.nota)}</p>` : ''}
    ${x.dudosa ? '<p class="ayuda">No escuché la cantidad: puse 1.</p>' : ''}
    <div class="dos"><label class="lbl">Envase<select name="envase">${opcionesEnvase(x.envase)}</select></label>
      <label class="lbl">Peso o tamaño<input name="tamano" value="${esc(x.tamano)}" maxlength="40" autocomplete="off" placeholder="400 g"></label></div>
    ${x.apodo ? `<p class="ayuda">Dijiste “${esc(x.apodo)}”. ${x.tamano ? 'Si no es ese peso, corrígelo' : 'Escribe cuánto pesa'} y lo recordaré.</p>` : ''}
    <div class="dos"><label class="lbl">Comprado el<input type="date" name="compra" value="${esc(x.compra)}" max="${hoy()}" required></label>
      <label class="lbl">Caja<select name="cajaId">${opcionesCajas(x.cajaId)}</select></label></div>
    <button type="button" class="btn peligro" data-action="dictado-quitar" data-i="${i}">Quitar de la lista</button></fieldset>`;
}
// Recoge lo corregido a mano antes de volver a dibujar
function leerTarjetas() {
  document.querySelectorAll('.dictado').forEach(f => {
    const x = dictado.items[f.dataset.i], v = k => f.querySelector(`[name=${k}]`).value.trim();
    const c = numero(v('cantidad')), nombre = v('producto');
    if (norm(nombre) !== norm(x.producto)) x.categoria = categoriaDe(nombre);
    if (v('compra') !== x.compra) x.compraAprox = false;
    if (c !== x.cantidad) x.dudosa = false;
    Object.assign(x, { producto: nombre, marca: v('marca'), cantidad: c > 0 ? c : v('cantidad'), unidad: v('unidad'), envase: v('envase'), tamano: v('tamano'), cajaId: v('cajaId'), compra: v('compra'),
      vence: f.querySelector('[name=sinVence]').checked ? null : v('vence') || undefined });
  });
}
// La fecha y "no tiene" se excluyen entre sí
document.addEventListener('change', e => {
  const f = e.target.closest('.dictado'); if (!f) return;
  const fecha = f.querySelector('[name=vence]'), sin = f.querySelector('[name=sinVence]');
  if (e.target === fecha && fecha.value) sin.checked = false;
  if (e.target === sin && sin.checked) fecha.value = '';
});
function pintarDictado() {
  const hay = dictado.items.length;
  abrirSheet(`<h2>Dictar productos</h2>
    <button type="button" class="voz-mic${reconocedor ? ' escuchando' : ''}" id="vozMic" data-action="dictado-hablar"${Reconocimiento ? '' : ' hidden'}>
      <svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8"/></svg><span>${hay ? 'Dictar más' : 'Hablar'}</span></button>
    <p class="centro" id="vozEstado" role="status">${esc(dictado.estado)}</p>
    <p class="centro muted" id="vozTexto">${dictado.dicho ? '“' + esc(dictado.dicho) + '”' : ''}</p>
    ${hay ? '' : `<div class="bloque"><h3>Di la cantidad, el producto, la marca, el peso y cuándo vence</h3>
      <p class="muted">“2 tarros de leche Gloria de 400 gramos, vence en marzo de 2028, y 1 tarro de leche Gloria Light de 400 gramos, vence en mayo de 2028”</p>
      <p class="muted">“3 leches grandes Pura Vida, vencen en junio de 2028”</p>
      <p class="muted">“1 bolsa de chía de unos 200 gramos, sin marca ni vencimiento, comprada en octubre en el mercado”</p></div>`}
    <form id="fFrase"><label class="lbl">O escríbelo<input name="frase" autocomplete="off" placeholder="2 latas de atún, vence en junio de 2029"></label><button class="btn ghost">Agregar a la lista</button></form>
    ${hay ? `<form id="fDictado"><h3>Revisa antes de guardar</h3>${dictado.items.map(tarjetaDictada).join('')}
      <button class="btn primary">Guardar ${plural(hay, 'producto', 'productos')}</button></form>` : ''}`);
}
function agregarDictado(texto) {
  leerTarjetas();
  const r = interpretarDictado(texto);
  dictado.dicho = texto;
  const ultimo = dictado.items[dictado.items.length - 1];
  if (r.sueltos && ultimo) { // "vencen en marzo", dicho después: para el que no tiene fecha, o para todos
    const s = r.sueltos, sinFecha = dictado.items.filter(x => x.vence === undefined);
    if (s.vence !== undefined) (r.paraTodos ? sinFecha : [sinFecha[sinFecha.length - 1] || ultimo]).forEach(x => { x.vence = s.vence; });
    if (s.compra) (r.paraTodos ? dictado.items : [ultimo]).forEach(x => { x.compra = s.compra; x.compraAprox = s.compraAprox; });
    if (s.cajaId) ultimo.cajaId = s.cajaId;
  }
  r.items.forEach(x => { x.cajaId = x.cajaId || dictado.caja; dictado.items.push(x); });
  dictado.estado = r.noEncontradas.length ? `No encontré la ${r.noEncontradas[0]}. Revisa la caja elegida.`
    : r.items.length ? `Entendí ${plural(r.items.length, 'producto', 'productos')}.` + (r.items.some(x => x.vence === undefined) ? ' Falta cuándo vence.' : '')
      : r.sueltos && ultimo ? 'Actualicé la lista.' : 'No entendí el producto. Prueba diciendo la cantidad y el nombre.';
  pintarDictado();
  const nueva = r.items.length && document.querySelectorAll('.dictado')[dictado.items.length - r.items.length];
  if (nueva) nueva.scrollIntoView({ block: 'center' });
}
function escuchar() {
  if (!Reconocimiento) return;
  detenerVoz(); leerTarjetas();
  const r = new Reconocimiento();
  r.lang = 'es-PE'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  reconocedor = r; dictado.estado = 'Te escucho…'; dictado.dicho = '';
  pintarDictado();
  $('.sheet').scrollTop = 0;
  let todo = '', error = '';
  r.onresult = e => {
    todo = [...e.results].map(x => x[0].transcript.trim()).join(' ');
    const p = $('#vozTexto'); if (reconocedor === r && p) p.textContent = todo;
  };
  r.onerror = e => {
    error = { 'not-allowed': 'Permite el uso del micrófono para esta app en los ajustes del sitio.', 'service-not-allowed': 'Permite el uso del micrófono para esta app en los ajustes del sitio.',
      'no-speech': 'No te escuché. Toca el micrófono e inténtalo de nuevo.', 'audio-capture': 'No se encontró un micrófono.',
      network: 'El dictado necesita internet. Puedes escribir la frase.' }[e.error] || 'No se pudo escuchar. Toca el micrófono e inténtalo de nuevo.';
  };
  r.onend = () => {
    if (reconocedor !== r) return;
    reconocedor = null;
    if (todo.trim()) agregarDictado(todo.trim());
    else { leerTarjetas(); dictado.estado = error || 'No te escuché. Toca el micrófono e inténtalo de nuevo.'; pintarDictado(); }
  };
  try { r.start(); } catch (e) { reconocedor = null; dictado.estado = 'Toca el micrófono para hablar.'; pintarDictado(); }
}
function guardarDictado() {
  leerTarjetas();
  const mal = dictado.items.findIndex(x => !(x.cantidad > 0) || !x.producto || !buscar('cajas', x.cajaId));
  if (mal >= 0) { toast(`Revisa el producto ${mal + 1}: falta el nombre, la cantidad o la caja`); return; }
  const sinFecha = dictado.items.findIndex(x => x.vence === undefined);
  if (sinFecha >= 0) { // el dato más importante: no se guarda sin confirmarlo
    toast(`Falta cuándo vence: ${nombreDe(dictado.items[sinFecha])}`);
    const c = document.querySelectorAll('.dictado')[sinFecha].querySelector('[name=vence]'); c.scrollIntoView({ block: 'center' }); c.focus({ preventScroll: true }); return;
  }
  const ahora = new Date().toISOString();
  const ids = dictado.items.map(x => {
    const id = uid();
    poner('lotes', { id, creado: ahora, cajaId: x.cajaId, producto: x.producto, cantidad: x.cantidad, unidad: x.unidad, categoria: x.categoria, vence: x.vence || null, compra: x.compra, compraAprox: !!x.compraAprox, nota: x.nota, marca: x.marca, envase: x.envase, tamano: x.tamano, apodo: x.apodo });
    return id;
  });
  guardarPref('ultimaCaja', dictado.items[dictado.items.length - 1].cajaId);
  dictado.items = [];
  listo(`${plural(ids.length, 'producto guardado', 'productos guardados')}`, () => { ids.forEach(id => { if (buscar('lotes', id)) quitar('lotes', id); }); subir(); render(); });
}
