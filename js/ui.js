export const mostrarSkeleton = (contenedor) => {
  // 6 cards falsas mientras carga
  const skeletons = Array(6)
    .fill(
      `
        <div class="skeleton-card">
            <div class="skeleton-img"></div>
            <div class="skeleton-text"></div>
            <div class="skeleton-text"></div>
            <div class="skeleton-btn"></div>
        </div>
    `
    )
    .join("");
  contenedor.innerHTML = skeletons;
};

// Renderizar Productos Reales
export const renderizarProductos = (productos, contenedor) => {
  contenedor.innerHTML = "";

  if (productos.length === 0) {
    contenedor.innerHTML =
      '<h3 class="no-result">No se encontraron productos</h3>';
    return;
  }

  productos.forEach((prod) => {
    const card = document.createElement("div");
    card.classList.add("card");
    const sinStock = prod.stock === 0;

    card.innerHTML = `
            <div class="img-container">
                <img src="${prod.imagen}" alt="${prod.nombre}">
                ${sinStock ? '<span class="badge-stock">Agotado</span>' : ""}
            </div>
            <div class="card-content">
                <h3>${prod.nombre}</h3>
                <p class="precio">$${prod.precio}</p>
                <p class="stock-info">Stock: ${prod.stock}</p>
                <button class="btn-add" id="add-${prod.id}" ${
      sinStock ? "disabled" : ""
    }>
                    ${sinStock ? "Sin Stock" : "Agregar"}
                </button>
            </div>
        `;
    contenedor.appendChild(card);
  });
};

// Renderizar Carrito
export const renderizarCarrito = (
  carritoInstancia,
  contenedorItems,
  precioTotalEl,
  contadorEl
) => {
  contenedorItems.innerHTML = "";
  const items = carritoInstancia.obtenerCarrito();

  if (items.length === 0) {
    contenedorItems.innerHTML = "<p>Tu carrito está vacío</p>";
  }

  items.forEach((item) => {
    const div = document.createElement("div");
    div.classList.add("carrito-row");
    div.innerHTML = `
            <div class="info">
                <h4>${item.nombre}</h4>
                <p>$${item.precio} x ${item.cantidad}</p>
            </div>
            <button class="btn-remove" data-id="${item.id}"><i class="fas fa-trash"></i></button>
        `;
    contenedorItems.appendChild(div);
  });

  precioTotalEl.innerText = carritoInstancia.getTotal();
  contadorEl.innerText = carritoInstancia.getCantidadTotal();
};

// Notificaciones
export const mostrarNotificacion = (msg, tipo = "success") => {
  Toastify({
    text: msg,
    duration: 2000,
    gravity: "bottom",
    position: "right",
    style: {
      background:
        tipo === "error"
          ? "#e74c3c"
          : "linear-gradient(to right, #00b09b, #96c93d)",
    },
  }).showToast();
};
