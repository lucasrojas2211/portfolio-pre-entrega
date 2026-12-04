const API_URL = "https://fakestoreapi.com/products/category/electronics";
const productosContainer = document.getElementById("productos-container");

async function cargarProductosAPI() {
  if (!productosContainer) return;

  productosContainer.innerHTML = "<p>Cargando productos desde la API...</p>";

  try {
    const respuesta = await fetch(API_URL);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const productos = await respuesta.json();
    renderizarProductosAPI(productos);
  } catch (error) {
    console.error("Error al consultar la API:", error);
    productosContainer.innerHTML =
      "<p class='msg-error'>No se pudieron cargar los productos de la tienda en este momento.</p>";
  }
}

function renderizarProductosAPI(productos) {
  productosContainer.innerHTML = "";

  productos.forEach((producto) => {
    const card = document.createElement("article");
    card.classList.add("card", "card-api");

    const precioFormateado = Number(producto.price).toFixed(2);

    card.innerHTML = `
      <img src="${producto.image}" alt="${producto.title}" />
      <div class="card-info">
        <h3>${producto.title}</h3>
        <p class="precio">USD $${precioFormateado}</p>
        <button
          type="button"
          class="btn btn-agregar"
          data-id="api-${producto.id}"
          data-title="${producto.title.replace(/"/g, "&quot;")}"
          data-price="${Number(producto.price)}"
        >
          Añadir al carrito
        </button>
      </div>
    `;

    productosContainer.appendChild(card);
  });
}

cargarProductosAPI();