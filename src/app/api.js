const BASE = "https://dummyjson.com";

//LOGIN
export async function loginUser(username, password) {
  const r = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  if (!r.ok) throw new Error("Credenciales inválidas");
  return r.json();
}

//PRODUCTS
export async function getProducts() {
  // Todos los productos
  const r = await fetch(`${BASE}/products`);
  const data = await r.json();
  return data.products || [];
}

export async function getAllProductsSorted() {
  // Todos, ordenados por título asc
  const r = await fetch(`${BASE}/products?sortBy=title&order=asc`);
  const data = await r.json();
  return data.products || [];
}

export async function getProductsByCategorySlug(slug) {
  // Productos por categoría (usando el slug)
  const r = await fetch(`${BASE}/products/category/${encodeURIComponent(slug)}?sortBy=title&order=asc`);
  const data = await r.json();
  return data.products || [];
}

//CATEGORIES
export async function getCategoryList() {
  // Devuelve [{slug, name, url}, ...]
  const r = await fetch(`${BASE}/products/category-list`);
  return r.json();
}


