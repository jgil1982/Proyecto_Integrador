import {
  loginUser,
  getAllProductsSorted,
  getProductsByCategorySlug,
  getCategoryList
} from "./api.js";

import { save, load, del, $, go } from "./utils.js";
import {
  renderHeader, renderLoginView, renderProductsGrid,
  renderInlineCart, renderCartTableView, updateCartBadge
} from "./ui.js";

const app = document.getElementById("app");

// helpers
function requireAuth() {
  const s = load("session");
  if (!s) go("#/login");
}

function mount(node) {
  app.innerHTML = "";
  app.appendChild(node);
}

// views 
async function viewLogin() {
  const node = renderLoginView();
  mount(node);
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const u = $("#user").value.trim();
    const p = $("#pass").value.trim();
    try {
      const data = await loginUser(u, p);
      if (data.username !== "emilys") throw new Error("Usuario no autorizado");
      save("session", { username: data.username, token: data.token });
      go("#/products");
    } catch (err) {
      Swal.fire("Error", err.message || "Credenciales incorrectas", "error");
    }
  });
}

async function viewProducts() {
  requireAuth();

  const header = renderHeader({ cartCount: load("cart", []).length });
  const container = document.createElement("div");
  container.className = "container";
  const inlineCart = renderInlineCart();
  const gridWrap = document.createElement("div");

  try {
    // Categorías
    const cats = await getCategoryList();
    const sel = header.querySelector("#categorySelect");
    sel.innerHTML = `<option value="">Todas las categorías</option>`;
    (cats || []).forEach(c => {
      const slug = typeof c === "string" ? c : c.slug;
      const name = typeof c === "string" ? c : c.name;
      const o = document.createElement("option");
      o.value = slug; o.textContent = name;
      sel.appendChild(o);
    });

    // Si hay categoría guardada, úsala; si no, todos ordenados
    const storedCat = load("selectedCategory", "");
    if (storedCat) sel.value = storedCat;

    const initialList = storedCat
      ? await getProductsByCategorySlug(storedCat)
      : await getAllProductsSorted();

    gridWrap.appendChild(renderProductsGrid(initialList));

    // Eventos header
    header.querySelector("#toggleCart").onclick = () => {
      inlineCart.classList.toggle("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    header.querySelector("#goCart").onclick = () => go("#/cart");
    header.querySelector("#logout").onclick = () => { del("session"); go("#/login"); };

    // Cambio de categoría
    sel.onchange = async (e) => {
      const slug = e.target.value;
      save("selectedCategory", slug || "");
      const list = slug
        ? await getProductsByCategorySlug(slug)
        : await getAllProductsSorted();
      gridWrap.innerHTML = "";
      gridWrap.appendChild(renderProductsGrid(list));
    };
  } catch {
    gridWrap.innerHTML = `<p>No se pudieron cargar productos.</p>`;
  }

  // Montaje
  mount(document.createElement("div"));
  app.appendChild(header);
  container.appendChild(inlineCart);
  container.appendChild(gridWrap);
  app.appendChild(container);
  updateCartBadge();
}

async function viewCart() {
  requireAuth();

  const header = renderHeader({ cartCount: load("cart", []).length });
  const node = renderCartTableView();

  // llenar categorías en la vista carrito y navegar a productos al cambiar
  try {
    const cats = await getCategoryList();
    const sel = header.querySelector("#categorySelect");
    sel.innerHTML = `<option value="">Todas las categorías</option>`;
    (cats || []).forEach(c => {
      const slug = typeof c === "string" ? c : c.slug;
      const name = typeof c === "string" ? c : c.name;
      const o = document.createElement("option");
      o.value = slug; o.textContent = name;
      sel.appendChild(o);
    });

    // Preseleccionar si había algo guardado
    const storedCat = load("selectedCategory", "");
    if (storedCat) sel.value = storedCat;

    sel.onchange = (e) => {
      const slug = e.target.value;
      save("selectedCategory", slug || "");
      go("#/products"); // navegar a productos para ver el listado filtrado
    };
  } catch {
    // si falla, dejamos el select con "Todas"
  }
  // ------------------------------------------------------------------------

  mount(document.createElement("div"));
  app.appendChild(header);
  app.appendChild(node);

  header.querySelector("#logout").onclick = () => { del("session"); go("#/login"); };
  header.querySelector("#toggleCart").onclick = () => go("#/products");

  $("#back").onclick = () => go("#/products");
  $("#confirmBuy").onclick = async () => {
    const res = await Swal.fire({
      title: "¿Confirmar compra?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, comprar"
    });
    if (res.isConfirmed) {
      del("cart");
      updateCartBadge();
      Swal.fire("Listo", "Compra realizada", "success").then(() => go("#/products"));
    }
  };
}

/* ------------ router ------------- */
function router() {
  const h = location.hash || "#/login";
  if (h.startsWith("#/login")) return viewLogin();
  if (h.startsWith("#/products")) return viewProducts();
  if (h.startsWith("#/cart")) return viewCart();
  go("#/login");
}

window.addEventListener("hashchange", router);
window.addEventListener("load", router);

