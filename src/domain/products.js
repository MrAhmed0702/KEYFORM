export const products = [
  [0, "Axis 75", "Graphite", 75, 4499, 5999, "#303034", "#47474a", "#ff580d"],
  [1, "Halo 65", "Chalk", 65, 3499, 4999, "#f6f3ed", "#c8c6be", "#ff590a"],
  [2, "Mono 80", "Carbon", 80, 5599, 6999, "#212223", "#333537", "#999fa2"],
  [3, "Flux 60", "Matcha", 60, 2899, 3999, "#e0e1d2", "#84957a", "#4c6657"],
  [4, "Nova 75", "Glacier", 75, 5199, 6499, "#eef2f5", "#afc6d8", "#3662a0"],
  [5, "Grid 65", "Ember", 65, 3999, 5999, "#363435", "#595250", "#ec4725"],
  [6, "Core 80", "Stone", 80, 6299, 7999, "#d2cbbf", "#928b83", "#fa601a"],
  [7, "Arc 60", "Lilac", 60, 3299, 4299, "#ece7f3", "#b4a4c9", "#674785"],
  [8, "Shift 75", "Sand", 75, 4799, 6999, "#efe5cb", "#c1aa8a", "#9a4629"],
  [9, "Wave 65", "Marine", 65, 4299, 5499, "#344256", "#19283d", "#49bfbf"],
  [10, "Block 80", "Frost", 80, 6999, 8499, "#fafafa", "#d4d6d8", "#888b8f"],
  [11, "Lite 60", "Ink", 60, 899, 1299, "#292932", "#414153", "#987ce8"],
].map(([id, name, finish, size, price, mrp, base, mod, accent]) => ({
  id,
  name,
  finish,
  size,
  price,
  mrp,
  base,
  mod,
  accent,
  off: Math.round(100 * (1 - price / mrp)),
}));
export const switches = ["Linear Red", "Tactile Brown", "Clicky Blue"];
export const byId = Object.fromEntries(products.map((p) => [p.id, p]));
