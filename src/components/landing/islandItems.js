// Which items float where, all above the island. `at` is the block they hover over
// ([x, z], whole numbers from -3 to 3), `lift` how high above that block's roof.
// The blocks under each item are kept low, like small plazas, so nothing hides it.
// `spot` links the item to the chips and info cards in spots.js.
// Spread in a diamond so each item has its own patch of sky in the isometric view.
export const ISLAND_ITEMS = [
  { id: "notes", spot: "books", at: [-3, -3], lift: 1.9, scale: 1 },
  { id: "headphones", spot: "electronics", at: [2, -3], lift: 1.8, scale: 1.05 },
  { id: "books", spot: "books", at: [-3, 2], lift: 1.7, scale: 1 },
  { id: "tee", spot: "clothing", at: [0, -1], lift: 1.9, scale: 1.05 },
  { id: "keys", spot: "idkeys", at: [-1, 1], lift: 1.7, scale: 0.95 },
  { id: "bottle", spot: "bags", at: [2, 0], lift: 1.7, scale: 0.95 },
  { id: "idcard", spot: "idkeys", at: [3, 3], lift: 1.7, scale: 1 },
];
