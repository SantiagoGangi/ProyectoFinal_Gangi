export const obtenerProductos = async () => {
  try {
    const response = await fetch("./data/productos.json");
    if (!response.ok) throw new Error("Error HTTP");
    return await response.json();
  } catch (error) {
    throw error;
  }
};
