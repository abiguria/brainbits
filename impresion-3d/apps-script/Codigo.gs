/**
 * brainbits · Registro de impresión 3D
 * Pega este código en Extensiones → Apps Script de tu Google Sheet.
 * 1) Cambia el PIN de abajo.
 * 2) Ejecuta la función "setup" una vez (crea las hojas).
 * 3) Implementar → Nueva implementación → Aplicación web
 *    · Ejecutar como: Yo   · Quién tiene acceso: Cualquier usuario
 * 4) Copia la URL que termina en /exec y pégala en config.js.
 */

const PIN = 'cambia-este-pin';   // ← cámbialo. Es lo que se escribe en el formulario para registrar.

const HOJAS = {
  registro: 'Registro',
  filamento: 'Filamento',
  ubicaciones: 'Ubicaciones',
  historial: 'Historial tarifas',
  materiales: 'Materiales',
  comparacion: 'Comparación',
  resumen: 'Resumen'
};

const CABECERAS = {
  Registro: ['ID', 'Registrado', 'Fecha impresión', 'Proyecto / cliente', 'Pieza', 'Ubicación', 'Máquina', 'Materiales',
    'Gramos modelo', 'Desperdicio %', 'Gramos con desperdicio', 'Costo filamento (Q)', 'Minutos', 'Horas', 'Perfil',
    'Potencia (W)', 'kWh', 'Tarifa (Q/kWh)', 'Costo electricidad (Q)', 'Costo directo (Q)', 'Margen %', 'Precio sugerido (Q)', 'Notas'],
  Filamento: ['ID impresión', 'Registrado', 'Fecha impresión', 'Proyecto / cliente', 'Ubicación', 'Cabezal', 'Material',
    'Gramos modelo', 'Gramos con desperdicio', 'Precio rollo (Q)', 'Peso rollo (g)', 'Costo (Q)', 'Proveedor', 'Color'],
  Ubicaciones: ['Ubicación', 'Distribuidora', 'Total factura (Q)', 'kWh', 'Tarifa (Q/kWh)', 'Período', 'Actualizado'],
  'Historial tarifas': ['Registrado', 'Ubicación', 'Distribuidora', 'Total factura (Q)', 'kWh', 'Tarifa (Q/kWh)', 'Período'],
  Materiales: ['Clave', 'Material', 'Proveedor', 'Precio rollo (Q)', 'Peso rollo (g)', 'Actualizado']
};

// ---------- Configuración inicial ----------
function setup() {
  const ss = SpreadsheetApp.getActive();
  // La hoja Materiales cambió de formato (v2): si tiene el formato anterior, se limpia.
  const mOld = ss.getSheetByName(HOJAS.materiales);
  if (mOld && mOld.getRange('A1').getValue() !== 'Clave') mOld.clear();
  Object.keys(CABECERAS).forEach(function (nombre) {
    let sh = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
    const h = CABECERAS[nombre];
    sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#131511').setFontColor('#ece7da');
    sh.setFrozenRows(1);
  });

  const reg = ss.getSheetByName(HOJAS.registro);
  reg.getRange('I:L').setNumberFormat('0.00');
  reg.getRange('N:N').setNumberFormat('0.00');
  reg.getRange('Q:Q').setNumberFormat('0.000');
  reg.getRange('R:R').setNumberFormat('0.0000');
  reg.getRange('S:V').setNumberFormat('0.00');
  ss.getSheetByName(HOJAS.ubicaciones).getRange('E:E').setNumberFormat('0.0000');
  ss.getSheetByName(HOJAS.historial).getRange('F:F').setNumberFormat('0.0000');

  // Comparación de ubicaciones
  let cmp = ss.getSheetByName(HOJAS.comparacion) || ss.insertSheet(HOJAS.comparacion);
  cmp.clear();
  cmp.getRange('A1:B3').setValues([
    ['kWh registrados (todas las ubicaciones)', '=SUM(Registro!Q2:Q)'],
    ['Horas de impresión registradas', '=SUM(Registro!N2:N)'],
    ['Impresiones registradas', '=COUNTA(Registro!A2:A)']
  ]);
  cmp.getRange('A1:A3').setFontWeight('bold');
  const h = ['Ubicación', 'Tarifa (Q/kWh)', 'Costo si todo se imprimiera aquí (Q)', 'Diferencia vs. más barata (Q)',
    'Costo real registrado aquí (Q)', 'kWh registrados aquí', 'Impresiones aquí'];
  cmp.getRange(5, 1, 1, h.length).setValues([h]).setFontWeight('bold').setBackground('#131511').setFontColor('#ece7da');
  const filas = [];
  for (let i = 0; i < 50; i++) {
    const r = 6 + i, u = 2 + i;
    filas.push([
      '=IF(Ubicaciones!A' + u + '="","",Ubicaciones!A' + u + ')',
      '=IF(A' + r + '="","",Ubicaciones!E' + u + ')',
      '=IF(A' + r + '="","",B' + r + '*$B$1)',
      '=IF(A' + r + '="","",C' + r + '-MIN($C$6:$C$55))',
      '=IF(A' + r + '="","",SUMIF(Registro!F:F,A' + r + ',Registro!S:S))',
      '=IF(A' + r + '="","",SUMIF(Registro!F:F,A' + r + ',Registro!Q:Q))',
      '=IF(A' + r + '="","",COUNTIF(Registro!F:F,A' + r + '))'
    ]);
  }
  cmp.getRange(6, 1, 50, h.length).setFormulas(filas);
  cmp.getRange('B6:B55').setNumberFormat('0.0000');
  cmp.getRange('C6:E55').setNumberFormat('"Q "#,##0.00');
  cmp.getRange('F6:F55').setNumberFormat('0.00');
  cmp.setFrozenRows(5);
  cmp.autoResizeColumns(1, h.length);

  // Resumen por proyecto, ubicación y material
  let res = ss.getSheetByName(HOJAS.resumen) || ss.insertSheet(HOJAS.resumen);
  res.clear();
  res.getRange('A1').setValue('Por proyecto / cliente').setFontWeight('bold');
  res.getRange('A2').setFormula('=IFERROR(QUERY(Registro!A:W,"select D, count(A), sum(K), sum(N), sum(Q), sum(T) where A is not null group by D label count(A) \'Impresiones\', sum(K) \'Gramos\', sum(N) \'Horas\', sum(Q) \'kWh\', sum(T) \'Costo directo (Q)\'",1),"Sin registros")');
  res.getRange('H1').setValue('Por ubicación').setFontWeight('bold');
  res.getRange('H2').setFormula('=IFERROR(QUERY(Registro!A:W,"select F, count(A), sum(N), sum(Q), sum(S) where A is not null group by F label count(A) \'Impresiones\', sum(N) \'Horas\', sum(Q) \'kWh\', sum(S) \'Electricidad (Q)\'",1),"Sin registros")');
  res.getRange('N1').setValue('Por material').setFontWeight('bold');
  res.getRange('N2').setFormula('=IFERROR(QUERY(Filamento!A:N,"select G, sum(I), sum(L) where A is not null group by G label sum(I) \'Gramos consumidos\', sum(L) \'Costo (Q)\'",1),"Sin registros")');
  res.getRange('R1').setValue('Por material, color y proveedor').setFontWeight('bold');
  res.getRange('R2').setFormula('=IFERROR(QUERY(Filamento!A:N,"select G, N, M, count(A), sum(I), sum(L) where A is not null group by G, N, M label N \'Color\', M \'Proveedor\', count(A) \'Usos\', sum(I) \'Gramos consumidos\', sum(L) \'Costo (Q)\'",1),"Sin registros")');

  const def = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0) ss.deleteSheet(def);
}

// ---------- Lectura (tarifas y precios de materiales) ----------
function doGet(e) {
  const ss = SpreadsheetApp.getActive();
  const ubic = filas(ss.getSheetByName(HOJAS.ubicaciones)).map(function (r) {
    return { nombre: r[0], distribuidora: r[1], total: r[2], kwh: r[3], qkwh: r[4], periodo: r[5] };
  });
  const mats = filas(ss.getSheetByName(HOJAS.materiales)).map(function (r) {
    return { material: r[1], proveedor: r[2], precio: r[3], peso: r[4] };
  });
  return json({ ok: true, ubicaciones: ubic, materiales: mats });
}

// ---------- Escritura ----------
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (String(b.pin || '') !== PIN) return json({ ok: false, error: 'PIN incorrecto.' });
    const ss = SpreadsheetApp.getActive();
    const ahora = new Date();

    if (b.tipo === 'tarifa') {
      const u = b.ubicacion;
      const sh = ss.getSheetByName(HOJAS.ubicaciones);
      const fila = [u.nombre, u.distribuidora, Number(u.total), Number(u.kwh), Number(u.qkwh), u.periodo || '', ahora];
      upsert(sh, u.nombre, fila);
      ss.getSheetByName(HOJAS.historial).appendRow([ahora, u.nombre, u.distribuidora, Number(u.total), Number(u.kwh), Number(u.qkwh), u.periodo || '']);
      return json({ ok: true });
    }

    if (b.tipo === 'impresion') {
      const p = b.impresion;
      const id = 'P-' + Utilities.formatDate(ahora, 'America/Guatemala', 'yyMMdd-HHmmss');
      const fecha = p.fecha ? new Date(p.fecha + 'T12:00:00') : ahora;
      ss.getSheetByName(HOJAS.registro).appendRow([
        id, ahora, fecha, p.proyecto, p.pieza, p.ubicacion, p.maquina, p.materiales,
        n(p.gramos), n(p.desperdicioPct), n(p.gramosConDesperdicio), n(p.costoFilamento),
        n(p.minutos), n(p.minutos) / 60, p.perfil, n(p.watts), n(p.kwh), n(p.qkwh),
        n(p.costoElectricidad), n(p.costoDirecto), n(p.margenPct), n(p.precioSugerido), p.notas
      ]);
      const shF = ss.getSheetByName(HOJAS.filamento), shM = ss.getSheetByName(HOJAS.materiales);
      (b.filamentos || []).forEach(function (f) {
        shF.appendRow([id, ahora, fecha, p.proyecto, p.ubicacion, f.slot, f.material, n(f.gramos), n(f.gramosConDesperdicio), n(f.precioRollo), n(f.pesoRollo), n(f.costo), f.proveedor || '', f.color || '']);
        if (n(f.precioRollo) > 0) {
          const clave = f.material + '|' + String(f.proveedor || '').trim().toLowerCase();
          upsert(shM, clave, [clave, f.material, f.proveedor || '', n(f.precioRollo), n(f.pesoRollo) || 1000, ahora]);
        }
      });
      return json({ ok: true, id: id });
    }

    return json({ ok: false, error: 'Tipo de solicitud desconocido.' });
  } catch (err) {
    return json({ ok: false, error: 'Error en el servidor: ' + err.message });
  } finally {
    lock.releaseLock();
  }
}

// ---------- Utilidades ----------
function filas(sh) {
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues().filter(function (r) { return r[0] !== ''; });
}
function upsert(sh, clave, fila) {
  const datos = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues() : [];
  const k = String(clave).trim().toLowerCase();
  for (let i = 0; i < datos.length; i++) {
    if (String(datos[i][0]).trim().toLowerCase() === k) { sh.getRange(i + 2, 1, 1, fila.length).setValues([fila]); return; }
  }
  sh.appendRow(fila);
}
function n(v) { const x = Number(v); return isFinite(x) ? x : ''; }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
