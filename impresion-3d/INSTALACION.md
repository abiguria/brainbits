# Calculadora de impresión 3D: instalación

La calculadora tiene tres partes:

1. **El formulario.** Vive en este repo y se publica con GitHub Pages en `https://abiguria.github.io/brainbits/impresion-3d/`.
2. **El registro.** Es una Google Sheet tuya; cada impresión se agrega como una fila nueva.
3. **Wix.** Muestra el formulario con un elemento "Embed a Site".

Sin el paso B, el formulario ya calcula costos, pero no guarda nada (aparece como "Modo local").

---

## A. Activar GitHub Pages (una sola vez)

1. Entra a github.com/abiguria/brainbits → **Settings** → **Pages**.
2. En **Source** elige **Deploy from a branch**.
3. En **Branch** elige `main` y la carpeta `/ (root)` → **Save**.
4. Espera 1 o 2 minutos. La calculadora queda disponible en:
   `https://abiguria.github.io/brainbits/impresion-3d/`

## B. Crear la Google Sheet del registro (una sola vez)

1. Crea una hoja nueva en Google Drive con el nombre **brainbits · Registro impresión 3D**.
2. Abre el menú **Extensiones → Apps Script**.
3. Borra lo que aparece en el editor y pega todo el contenido de `apps-script/Codigo.gs`.
4. En la línea `const PIN = 'cambia-este-pin';` escribe tu propio PIN entre las comillas. Ese PIN es lo que se escribe en el formulario para poder registrar.
5. Guarda con el ícono de disco.
6. Arriba, en el selector de funciones, elige **setup** y presiona **Ejecutar**.
   - Google va a pedir permisos: **Revisar permisos → tu cuenta → Configuración avanzada → Ir a (proyecto) → Permitir**. Es normal: el script es tuyo y solo escribe en esta hoja.
   - Se crean las pestañas Registro, Filamento, Ubicaciones, Historial tarifas, Materiales, Comparación y Resumen.
7. Arriba a la derecha haz clic en **Implementar → Nueva implementación**.
   - Tipo (ícono de engranaje): **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier usuario**. Esto es necesario para que el formulario pueda escribir; el PIN impide que otros registren.
   - **Implementar** → copia la **URL de la aplicación web**, que termina en `/exec`.
8. Envíale esa URL a Claude o pégala en `config.js`, dentro de `SCRIPT_URL: ""`.

> Si después cambias el código del script, usa **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión**. Así la URL no cambia.

## C. Insertar en Wix

1. En el editor de Wix: **Agregar (+) → Insertar código → Insertar un sitio** ("Embed a Site").
2. Pega `https://abiguria.github.io/brainbits/impresion-3d/`.
3. Ajusta el bloque a todo el ancho y unos **1,600 px de alto** en desktop. En móvil, el formulario se apila en una columna, así que el bloque necesita más alto.
4. Publica. De aquí en adelante, cualquier cambio en GitHub aparece en Syntropy en uno o dos minutos, sin tocar Wix.

---

## Cómo se usa

1. **Ubicación:** la primera vez, usa **+ Nueva ubicación** y sube el PDF de la factura (EEGSA o Energuate). Si no lo puede leer, escribe a mano el total en Q y los kWh. Tarifa efectiva = total ÷ kWh.
2. **Filamento:** elige el material, el proveedor y el color, el precio del rollo en Q y los gramos de "Total Filament" del slicer. El precio se recuerda por material + proveedor. Si usaste varios cabezales, agrega hasta 4 filamentos.
3. **Tiempo:** pega el "Total time" del slicer tal cual (ej. `6h25m`).
4. **Perfil:** 250 W para PLA/PETG o 550 W para materiales de ingeniería con la cámara a 65 °C. Son estimaciones: cuando midas la máquina con un medidor de enchufe, elige "Medido" y escribe los watts reales.
5. **Registrar:** escribe el PIN (se recuerda en ese navegador) → **Registrar impresión**.

## Qué guarda la hoja

| Pestaña | Contenido |
|---|---|
| Registro | Una fila por impresión: proyecto, ubicación, máquina, gramos, tiempo, kWh, costos y precio sugerido |
| Filamento | Una fila por material usado en cada impresión, con proveedor y color (control de consumo de rollos) |
| Ubicaciones | La tarifa vigente de cada sede |
| Historial tarifas | Cada factura cargada, para ver cómo cambia la tarifa mes a mes |
| Materiales | El último precio por rollo de cada material, compartido entre computadoras |
| Comparación | Cuánto habría costado la electricidad de todo lo registrado en cada ubicación y la diferencia contra la más barata |
| Resumen | Totales por proyecto, por ubicación, por material y por material + color + proveedor |

## Notas

- La lectura del PDF funciona con facturas **digitales** (descargadas de la agencia virtual), no con fotos ni escaneos. Siempre compara los números con la factura antes de guardar.
- El PDF se lee en el navegador y no se sube a ningún servidor.
- Potencia máxima publicada de la Creator 5 Pro: 1,200 W (10 A a 120 V).
