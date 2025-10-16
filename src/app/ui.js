import { save, load } from "./utils.js";

export function renderHeader({ cartCount }) {
  const header = document.createElement("header");
  header.innerHTML = `
    <h1>Tienda Jorge Gil</h1>
    <div class="header-right">
      <select id="categorySelect">
        <option value="">Todas las categorías</option>
      </select>
      <button id="toggleCart">🛒 Carrito <span id="cartBadge" class="badge">${cartCount}</span></button>
      <button id="goCart" class="primary">Ver carrito (tabla)</button>
      <button id="logout">Cerrar sesión</button>
    </div>`;
  return header;
}

export function renderLoginView() {
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <form id="loginForm">
      <h2>Inicia sesión</h2>
      <input id="user" placeholder="Usuario" required />
      <input id="pass" type="password" placeholder="Contraseña" required />
      <button class="primary" type="submit">Ingresar</button>
    </form>`;
  return wrap;
}

export function renderProductsGrid(products) {
  const c = document.createElement("div");
  c.className = "grid";
  products.forEach(p => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.thumbnail}" alt="${p.title}">
      <h4>${p.title}</h4>
      <p>$${Number(p.price).toFixed(2)}</p>
      <button class="primary">Agregar al carrito</button>`;
    card.querySelector("button").onclick = () => addToCart(p);
    c.appendChild(card);
  });
  return c;
}

// CARRITO INLINE (DESPLEGABLE) CON TOTAL
export function renderInlineCart() {
  const box = document.createElement("div");
  box.id = "cartInline";
  box.className = "container hidden";
  box.appendChild(buildInlineCartContent()); // contenido inicial
  return box;
}

function buildInlineCartContent() {
  const cart = load("cart", []);
  const wrap = document.createElement("div");

  if (!cart.length) {
    wrap.innerHTML = "Carrito vacío";
    return wrap;
  }

  const total = cart.reduce((acc, i) => acc + Number(i.price || 0), 0);

  // Lista simple + total
  wrap.innerHTML = `
    <div style="margin-bottom:8px;">
      ${cart.map(i => `• ${i.title} — $${Number(i.price).toFixed(2)}`).join("<br>")}
    </div>
    <div class="totales" style="display:flex;justify-content:flex-end;gap:8px;font-weight:600;">
      <span>Total (${cart.length} ${cart.length === 1 ? "artículo" : "artículos"}):</span>
      <span>$${total.toFixed(2)}</span>
    </div>
  `;
  return wrap;
}

// CARRITO EN TABLA (PÁGINA) CON TOTAL
export function renderCartTableView() {
  const cart = load("cart", []);
  const wrap = document.createElement("div");
  wrap.className = "container";

  const rows = cart.length
    ? cart.map(i => `<tr><td>${i.title}</td><td>${i.category}</td><td>$${Number(i.price).toFixed(2)}</td></tr>`).join("")
    : `<tr><td colspan="3">Carrito vacío</td></tr>`;

  const total = cart.reduce((acc, i) => acc + Number(i.price || 0), 0);

  wrap.innerHTML = `
    <h2>Carrito (Tabla)</h2>
    <table>
      <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="totales" style="margin:10px 0; font-size:16px; display:flex; justify-content:flex-end; gap:8px; font-weight:600;">
      <span>Total (${cart.length} ${cart.length === 1 ? "artículo" : "artículos"}):</span>
      <span>$${total.toFixed(2)}</span>
    </div>

    <div style="margin-top:10px;">
      <button id="confirmBuy" class="primary">Comprar</button>
      <button id="back">Volver</button>
    </div>`;
  return wrap;
}


export function updateCartBadge() {
  const n = load("cart", []).length;
  const b = document.getElementById("cartBadge");
  if (b) b.textContent = n;
}

// AGREGAR AL CARRITO + REFRESCAR INLINE 
function addToCart(p) {
  const cart = load("cart", []);
  cart.push({ id:p.id, title:p.title, price:p.price, category:p.category, thumbnail:p.thumbnail });
  save("cart", cart);
  updateCartBadge();

  // Si el panel inline está presente, vuelve a dibujar su contenido para reflejar el total actualizado
  const inline = document.getElementById("cartInline");
  if (inline) {
    inline.innerHTML = "";              // limpia
    inline.appendChild(buildInlineCartContent()); // redibuja
  }

  Swal.fire("Agregado", "Producto agregado al carrito", "success");
}




