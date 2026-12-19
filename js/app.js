const CATALOGO_INICIAL = [
  { codigo: '7501055300075', nombre: 'Coca-Cola 600ml', precio: 18, proveedor: 'Arca/FEMSA', stock: 10, vendidos: 0 },
  { codigo: '7501011115644', nombre: 'Sabritas Original', precio: 20, proveedor: 'PepsiCo', stock: 10, vendidos: 0 },
  { codigo: '7501055305414', nombre: 'Agua Natural 1L', precio: 14, proveedor: 'Bonafont', stock: 10, vendidos: 0 },
  { codigo: '7501000111206', nombre: 'Pan Blanco Grande', precio: 48, proveedor: 'Bimbo', stock: 10, vendidos: 0 }
];

const TELEFONO_WA = '521XXXXXXXXXX';

let inventario = structuredClone(CATALOGO_INICIAL);
let ticket = [];

function setEstadoSimulador(texto, tipo = '') {
  const el = document.getElementById('sim-status');
  if (!el) return;
  el.textContent = texto;
  el.className = `sim-status ${tipo}`.trim();
}

function agregarProducto(codigo) {
  const prod = inventario.find(p => p.codigo === codigo);
  if (!prod) return;

  if (prod.stock <= 0) {
    setEstadoSimulador(`Sin stock de ${prod.nombre}`, 'is-warn');
    return;
  }

  const enTicket = ticket.find(t => t.codigo === codigo);
  const cantActual = enTicket ? enTicket.cantidad : 0;

  if (cantActual + 1 > prod.stock) {
    setEstadoSimulador(`Solo quedan ${prod.stock} pzas de ${prod.nombre}`, 'is-warn');
    return;
  }

  if (enTicket) {
    enTicket.cantidad += 1;
  } else {
    ticket.push({ codigo, nombre: prod.nombre, precio: prod.precio, cantidad: 1 });
  }

  renderTicket();
  setEstadoSimulador(`Escaneado: ${prod.nombre}`);
}

function cobrarVenta() {
  if (ticket.length === 0) {
    setEstadoSimulador('Agrega productos al ticket antes de cobrar', 'is-warn');
    return;
  }

  let total = 0;

  ticket.forEach(item => {
    const prod = inventario.find(p => p.codigo === item.codigo);
    if (!prod) return;
    prod.stock -= item.cantidad;
    prod.vendidos += item.cantidad;
    total += item.precio * item.cantidad;
  });

  ticket = [];
  renderTicket();
  renderInventarioYEstadisticas();
  setEstadoSimulador(`Venta cobrada por $${total.toFixed(2)}`, 'is-ok');
}

function ingresarProveedor(codigo, cantidad) {
  const cant = Number(cantidad);
  if (!cant || cant <= 0) return;

  const prod = inventario.find(p => p.codigo === codigo);
  if (!prod) return;

  prod.stock += cant;
  renderInventarioYEstadisticas();
  setEstadoSimulador(`+${cant} pzas de ${prod.nombre} ingresadas`, 'is-ok');
}

function limpiarTicket() {
  ticket = [];
  renderTicket();
  setEstadoSimulador('Ticket limpio');
}

function poblarSelectProveedores() {
  const select = document.getElementById('select-producto');
  if (!select) return;

  select.innerHTML = inventario
    .map(p => `<option value="${p.codigo}">${p.nombre} — ${p.proveedor}</option>`)
    .join('');
}

function manejarIngresoProveedor(event) {
  event.preventDefault();

  const codigo = document.getElementById('select-producto')?.value;
  const input = document.getElementById('input-cantidad');
  const cantidad = Number(input?.value);

  if (!codigo || !cantidad || cantidad <= 0) return;

  ingresarProveedor(codigo, cantidad);
  if (input) input.value = 6;
}

function reiniciarSimulador() {
  inventario = structuredClone(CATALOGO_INICIAL);
  ticket = [];
  renderTicket();
  renderInventarioYEstadisticas();
  setEstadoSimulador('Demo reiniciada (10 pzas c/u)');
}

function renderTicket() {
  const cont = document.getElementById('ticket-items');
  const totalEl = document.getElementById('ticket-total-val');
  if (!cont || !totalEl) return;

  if (ticket.length === 0) {
    cont.innerHTML = '<p class="empty-msg">Escanea un producto para empezar...</p>';
    totalEl.textContent = '$0.00';
    return;
  }

  let total = 0;
  cont.innerHTML = ticket.map(item => {
    const sub = item.precio * item.cantidad;
    total += sub;
    return `<div class="ticket-row"><span>${item.cantidad}x ${item.nombre}</span><span>$${sub.toFixed(2)}</span></div>`;
  }).join('');

  totalEl.textContent = `$${total.toFixed(2)}`;
}

function renderInventarioYEstadisticas() {
  const invBody = document.getElementById('tabla-inventario');
  const statsBody = document.getElementById('tabla-estadisticas');

  if (invBody) {
    invBody.innerHTML = inventario.map(p =>
      `<tr><td>${p.nombre}</td><td>${p.proveedor}</td><td class="num">${p.stock}</td></tr>`
    ).join('');
  }

  if (statsBody) {
    const ranking = [...inventario].sort((a, b) => b.vendidos - a.vendidos);
    statsBody.innerHTML = ranking.map(p => {
      const bajo = p.stock <= 3;
      const badge = bajo
        ? '<span class="badge-stock badge-low">Pedir reposición</span>'
        : '<span class="badge-stock badge-ok">OK</span>';
      return `<tr><td>${p.nombre}</td><td class="num">${p.vendidos}</td><td>${badge}</td></tr>`;
    }).join('');
  }
}

function inicializarCotizacion() {
  document.querySelectorAll('.btn-cotizar[data-paquete]').forEach(btn => {
    btn.addEventListener('click', () => {
      const select = document.getElementById('cot-paquete');
      if (select) select.value = btn.dataset.paquete;
    });
  });

  const form = document.getElementById('form-cotizacion');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();

    const negocio = document.getElementById('cot-negocio')?.value.trim() || 'Sin especificar';
    const giro = document.getElementById('cot-giro')?.value.trim() || 'No indicado';
    const paquete = document.getElementById('cot-paquete')?.value || 'Compacto Android';
    const cajas = document.getElementById('cot-cajas')?.value || '1';
    const carga = document.getElementById('cot-carga')?.checked ? 'Sí' : 'No';
    const demo = document.getElementById('cot-demo')?.checked ? 'Sí' : 'No';
    const dudas = document.getElementById('cot-dudas')?.value.trim() || 'Ninguna';

    const mensaje = [
      'Hola, quiero cotizar un sistema POS:',
      `- Negocio: ${negocio}`,
      `- Giro: ${giro}`,
      `- Paquete: ${paquete}`,
      `- Cajas: ${cajas}`,
      `- Carga inicial de inventario: ${carga}`,
      `- Demo presencial: ${demo}`,
      `- Dudas: ${dudas}`
    ].join('\n');

    const feedback = document.getElementById('cot-feedback');
    if (feedback) feedback.textContent = 'Abriendo WhatsApp con tu cotización...';

    window.open(`https://wa.me/${TELEFONO_WA}?text=${encodeURIComponent(mensaje)}`, '_blank', 'noopener');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  poblarSelectProveedores();
  renderTicket();
  renderInventarioYEstadisticas();
  inicializarCotizacion();
});
