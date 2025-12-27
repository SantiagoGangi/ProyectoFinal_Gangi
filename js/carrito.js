export class Carrito {
  constructor() {
    this.carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  }

  agregar(producto) {
    const itemExistente = this.carrito.find((p) => p.id === producto.id);

    if (itemExistente) {
      // Valida en main.js antes de llamar
      itemExistente.cantidad++;
      return { success: true, msg: "Cantidad actualizada" };
    } else {
      this.carrito.push({ ...producto, cantidad: 1 });
      return { success: true, msg: "Producto agregado" };
    }
  }

  eliminar(id) {
    const item = this.carrito.find((p) => p.id === id);
    if (item) {
      item.cantidad--;
      if (item.cantidad === 0) {
        this.carrito = this.carrito.filter((p) => p.id !== id);
      }
    }
  }

  vaciar() {
    this.carrito = [];
  }

  getTotal() {
    return this.carrito.reduce(
      (acc, item) => acc + item.precio * item.cantidad,
      0
    );
  }

  getCantidadTotal() {
    return this.carrito.reduce((acc, item) => acc + item.cantidad, 0);
  }

  guardar() {
    localStorage.setItem("carrito", JSON.stringify(this.carrito));
  }

  obtenerCarrito() {
    return this.carrito;
  }
}
