import { obtenerProductos } from "./api.js";
import { Carrito } from "./carrito.js";
import {
  renderizarProductos,
  renderizarCarrito,
  mostrarNotificacion,
  mostrarSkeleton,
} from "./ui.js";

// --- INSTANCIAS Y SELECTORES ---
const carrito = new Carrito();
const contenedorProductos = document.getElementById("contenedor-productos");
const inputBusqueda = document.getElementById("input-busqueda");
const botonesCategorias = document.querySelectorAll(".btn-cat");
const btnAbrir = document.getElementById("boton-carrito");
const modal = document.getElementById("modal-container");
const btnCerrar = document.getElementById("cerrar-modal");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const itemsCarrito = document.getElementById("carrito-items");
const precioTotal = document.getElementById("precio-total");
const contadorCarrito = document.getElementById("contador-carrito");

let baseDeDatos = [];

// --- INICIALIZACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
  // 1. Mostrar skeleton
  mostrarSkeleton(contenedorProductos);

  // Simula un delay de 1.5s para que se aprecie el skeleton
  setTimeout(async () => {
    try {
      // 2. Persistencia de stock
      const stockGuardado = localStorage.getItem("stock_productos");

      if (stockGuardado) {
        baseDeDatos = JSON.parse(stockGuardado);
      } else {
        baseDeDatos = await obtenerProductos();
      }

      renderizarProductos(baseDeDatos, contenedorProductos);
      actualizarInterfazCarrito();
    } catch (error) {
      Swal.fire("Error", "No se pudo conectar con el servidor", "error");
    }
  }, 1500);
});

// --- LÓGICA DE FILTROS ---
const filtrarProductos = () => {
  const texto = inputBusqueda.value.toLowerCase();
  const botonActivo = document.querySelector(".btn-cat.active");
  const categoriaSeleccionada = botonActivo ? botonActivo.dataset.cat : "todos";

  const filtrados = baseDeDatos.filter((prod) => {
    const coincideNombre = prod.nombre.toLowerCase().includes(texto);
    const coincideCategoria =
      categoriaSeleccionada === "todos" ||
      prod.categoria === categoriaSeleccionada;
    return coincideNombre && coincideCategoria;
  });

  renderizarProductos(filtrados, contenedorProductos);
};

inputBusqueda.addEventListener("input", filtrarProductos);

botonesCategorias.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    botonesCategorias.forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    filtrarProductos();
  });
});

// --- EVENTOS DEL CARRITO ---
contenedorProductos.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-add")) {
    const id = parseInt(e.target.id.split("-")[1]);
    const producto = baseDeDatos.find((p) => p.id === id);

    if (producto.stock > 0) {
      // Verifica si la cantidad en carrito no supera el stock
      const itemEnCarrito = carrito.obtenerCarrito().find((p) => p.id === id);
      const cantidadActual = itemEnCarrito ? itemEnCarrito.cantidad : 0;

      if (cantidadActual < producto.stock) {
        const resultado = carrito.agregar(producto);
        if (resultado.success) {
          mostrarNotificacion(resultado.msg, "success");
          actualizarInterfazCarrito();

          const iconoCarrito = document.querySelector(".btn-icon i");
          iconoCarrito.classList.add("animacion-carrito");
          // Quita la clase al terminar para poder animar de nuevo despues
          setTimeout(() => {
            iconoCarrito.classList.remove("animacion-carrito");
          }, 500);

          // Animación shake
          const icono = document.querySelector(".btn-icon");
          icono.classList.add("animacion-carrito");
          setTimeout(() => icono.classList.remove("animacion-carrito"), 500);
        }
      } else {
        mostrarNotificacion("No hay más stock disponible", "error");
      }
    }
  }
});

itemsCarrito.addEventListener("click", (e) => {
  if (e.target.closest(".btn-remove")) {
    const id = parseInt(e.target.closest(".btn-remove").dataset.id);
    carrito.eliminar(id);
    actualizarInterfazCarrito();
    mostrarNotificacion("Producto eliminado", "info");
  }
});

// --- COMPRA Y STOCK ---
const procesarCompra = () => {
  if (carrito.obtenerCarrito().length === 0) {
    Swal.fire("Error", "Carrito vacío", "error");
    return;
  }

  btnComprar.innerText = "Procesando...";

  setTimeout(() => {
    const itemsComprados = carrito.obtenerCarrito();
    itemsComprados.forEach((itemC) => {
      const prod = baseDeDatos.find((p) => p.id === itemC.id);
      if (prod) {
        prod.stock -= itemC.cantidad;
        if (prod.stock < 0) prod.stock = 0;
      }
    });

    // Guardar nuevo stock en LocalStorage
    localStorage.setItem("stock_productos", JSON.stringify(baseDeDatos));

    carrito.vaciar();
    actualizarInterfazCarrito();
    filtrarProductos(); // Repintar la grilla con nuevo stock

    modal.classList.add("oculto");
    btnComprar.innerText = "Comprar";

    Swal.fire("¡Compra Exitosa!", "Gracias por tu compra", "success");
  }, 1500);
};

// --- INTERFAZ GLOBAL ---
const actualizarInterfazCarrito = () => {
  renderizarCarrito(carrito, itemsCarrito, precioTotal, contadorCarrito);
  carrito.guardar();
};

btnAbrir.addEventListener("click", () => modal.classList.remove("oculto"));
btnCerrar.addEventListener("click", () => modal.classList.add("oculto"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("oculto");
});

btnVaciar.addEventListener("click", () => {
  if (carrito.obtenerCarrito().length > 0) {
    Swal.fire({
      title: "¿Vaciar carrito?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí",
      cancelButtonText: "No",
    }).then((res) => {
      if (res.isConfirmed) {
        carrito.vaciar();
        actualizarInterfazCarrito();
      }
    });
  }
});

btnComprar.addEventListener("click", procesarCompra);

// --- RESETEAR STOCK ---
const btnReset = document.getElementById("btn-reset-stock");

if (btnReset) {
  btnReset.addEventListener("click", () => {
    // Borra la memoria del stock
    localStorage.removeItem("stock_productos");

    // Borra también el carrito para empezar de cero
    localStorage.removeItem("carrito");

    // Recarga la página automáticamente
    location.reload();
  });
}
