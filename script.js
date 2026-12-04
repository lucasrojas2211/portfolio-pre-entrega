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
// --- LÓGICA DEL CARRITO DE COMPRAS + LOCALSTORAGE ---
const STORAGE_KEY = "carrito_lucas_portfolio";
let carrito = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

const listaCarrito = document.getElementById("lista-carrito");
const carritoVacio = document.getElementById("carrito-vacio");
const totalCarrito = document.getElementById("total-carrito");
const contadorCarrito = document.getElementById("contador-carrito");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const mensajeCompra = document.getElementById("mensaje-compra");

function guardarCarrito() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

function agregarAlCarrito(id, title, price) {
  const existente = carrito.find((item) => item.id === id);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({
      id,
      title,
      price: Number(price),
      cantidad: 1,
    });
  }

  guardarCarrito();
  renderizarCarrito();
}

function cambiarCantidad(id, delta) {
  const item = carrito.find((prod) => prod.id === id);
  if (!item) return;

  item.cantidad += delta;

  if (item.cantidad <= 0) {
    carrito = carrito.filter((prod) => prod.id !== id);
  }

  guardarCarrito();
  renderizarCarrito();
}

function eliminarDelCarrito(id) {
  carrito = carrito.filter((prod) => prod.id !== id);
  guardarCarrito();
  renderizarCarrito();
}

function renderizarCarrito() {
  if (!listaCarrito) return;

  listaCarrito.innerHTML = "";

  if (carrito.length === 0) {
    carritoVacio.style.display = "block";
  } else {
    carritoVacio.style.display = "none";

    carrito.forEach((item) => {
      const li = document.createElement("li");
      li.classList.add("carrito-item");

      const subtotal = (item.price * item.cantidad).toFixed(2);

      li.innerHTML = `
        <div class="carrito-item-info">
          <strong>${item.title}</strong>
          <span>USD $${item.price.toFixed(2)} x ${item.cantidad} = USD $${subtotal}</span>
        </div>
        <div class="carrito-controles">
          <button type="button" class="btn-mini" data-accion="restar" data-id="${item.id}" aria-label="Restar unidad">-</button>
          <span>${item.cantidad}</span>
          <button type="button" class="btn-mini" data-accion="sumar" data-id="${item.id}" aria-label="Sumar unidad">+</button>
          <button type="button" class="btn-mini btn-eliminar" data-accion="eliminar" data-id="${item.id}" aria-label="Eliminar producto">X</button>
        </div>
      `;

      listaCarrito.appendChild(li);
    });
  }

  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalMonto = carrito.reduce((acc, item) => acc + item.price * item.cantidad, 0);

  if (contadorCarrito) contadorCarrito.textContent = totalUnidades;
  if (totalCarrito) totalCarrito.textContent = totalMonto.toFixed(2);
}

// Delegación de eventos para botones "Añadir al carrito" (servicios fijos + API)
document.addEventListener("click", (e) => {
  const btnAgregar = e.target.closest(".btn-agregar");
  if (btnAgregar) {
    const { id, title, price } = btnAgregar.dataset;
    agregarAlCarrito(id, title, price);
    if (mensajeCompra) {
      mensajeCompra.textContent = "";
      mensajeCompra.className = "mensaje-feedback";
    }
    return;
  }

  const btnControl = e.target.closest("[data-accion]");
  if (btnControl) {
    const { accion, id } = btnControl.dataset;
    if (accion === "sumar") cambiarCantidad(id, 1);
    if (accion === "restar") cambiarCantidad(id, -1);
    if (accion === "eliminar") eliminarDelCarrito(id);
  }
});

if (btnVaciar) {
  btnVaciar.addEventListener("click", () => {
    carrito = [];
    guardarCarrito();
    renderizarCarrito();
    if (mensajeCompra) {
      mensajeCompra.textContent = "El carrito fue vaciado.";
      mensajeCompra.className = "mensaje-feedback";
    }
  });
}

if (btnComprar) {
  btnComprar.addEventListener("click", () => {
    if (!mensajeCompra) return;

    if (carrito.length === 0) {
      mensajeCompra.textContent = "Agregá al menos un producto o servicio antes de finalizar.";
      mensajeCompra.className = "mensaje-feedback msg-error";
      return;
    }

    carrito = [];
    guardarCarrito();
    renderizarCarrito();
    mensajeCompra.textContent = "¡Compra confirmada! Gracias por elegir Lucas Rojas Dev & Hardware.";
    mensajeCompra.className = "mensaje-feedback msg-exito";
  });
}

// Inicializar vista del carrito al cargar la página
renderizarCarrito();
// --- VALIDACIÓN DEL FORMULARIO DE CONTACTO ---
const formContacto = document.getElementById("form-contacto");

if (formContacto) {
  let feedbackForm = document.getElementById("form-feedback");
  if (!feedbackForm) {
    feedbackForm = document.createElement("p");
    feedbackForm.id = "form-feedback";
    feedbackForm.className = "mensaje-feedback";
    formContacto.appendChild(feedbackForm);
  }

  formContacto.addEventListener("submit", (e) => {
    const nombre = document.getElementById("nombre").value.trim();
    const email = document.getElementById("email").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (nombre.length < 2) {
      e.preventDefault();
      feedbackForm.textContent = "Por favor, ingresá tu nombre completo (mínimo 2 caracteres).";
      feedbackForm.className = "mensaje-feedback msg-error";
      return;
    }

    if (!regexEmail.test(email)) {
      e.preventDefault();
      feedbackForm.textContent = "Ingresá un correo electrónico válido (ej: usuario@dominio.com).";
      feedbackForm.className = "mensaje-feedback msg-error";
      return;
    }

    if (mensaje.length < 10) {
      e.preventDefault();
      feedbackForm.textContent = "Escribí una consulta de al menos 10 caracteres.";
      feedbackForm.className = "mensaje-feedback msg-error";
      return;
    }

    feedbackForm.textContent = "Validación correcta. Enviando consulta...";
    feedbackForm.className = "mensaje-feedback msg-exito";
  });
}