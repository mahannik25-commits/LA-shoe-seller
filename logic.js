export const meta = { game: "LA Fashion Life", minPlayers: 1, maxPlayers: 1 };

const ITEMS = [
  { id:"tee_white", name:"Classic white tee", category:"tops", slot:"top", price:45, wholesale:22, color:"#e9e7df", shape:"tee" },
  { id:"tee_black", name:"Black graphic tee", category:"tops", slot:"top", price:55, wholesale:27, color:"#22252b", shape:"tee" },
  { id:"tee_coral", name:"LA sunset tee", category:"tops", slot:"top", price:60, wholesale:30, color:"#ed8069", shape:"tee" },
  { id:"hoodie_blue", name:"Ocean blue hoodie", category:"tops", slot:"top", price:95, wholesale:48, color:"#3b7396", shape:"hoodie" },
  { id:"hoodie_cream", name:"Cream hoodie", category:"tops", slot:"top", price:100, wholesale:50, color:"#d6c8a8", shape:"hoodie" },
  { id:"tank_gray", name:"Ribbed tank top", category:"tops", slot:"top", price:35, wholesale:17, color:"#777d83", shape:"tank" },
  { id:"undershirt", name:"Basic undershirt", category:"tops", slot:"top", price:25, wholesale:12, color:"#f3f1e9", shape:"tank" },
  { id:"jeans_blue", name:"Straight blue jeans", category:"bottoms", slot:"bottom", price:85, wholesale:42, color:"#42678a", shape:"pants" },
  { id:"jeans_black", name:"Black denim jeans", category:"bottoms", slot:"bottom", price:90, wholesale:45, color:"#272b32", shape:"pants" },
  { id:"cargo_olive", name:"Olive cargo pants", category:"bottoms", slot:"bottom", price:105, wholesale:52, color:"#737c55", shape:"pants" },
  { id:"shorts_sand", name:"Sand chino shorts", category:"bottoms", slot:"bottom", price:58, wholesale:29, color:"#c4ad84", shape:"shorts" },
  { id:"shorts_black", name:"Black street shorts", category:"bottoms", slot:"bottom", price:55, wholesale:27, color:"#292d33", shape:"shorts" },
  { id:"underwear_navy", name:"Navy boxer shorts", category:"underwear", slot:"underwear", price:22, wholesale:10, color:"#33465f", shape:"underwear" },
  { id:"cap_black", name:"LA black cap", category:"hats", slot:"hat", price:38, wholesale:18, color:"#20242a", shape:"cap" },
  { id:"cap_red", name:"Red baseball cap", category:"hats", slot:"hat", price:40, wholesale:19, color:"#bd5149", shape:"cap" },
  { id:"beanie", name:"Charcoal beanie", category:"hats", slot:"hat", price:32, wholesale:15, color:"#444950", shape:"beanie" },
  { id:"glasses_black", name:"Black sunglasses", category:"glasses", slot:"glasses", price:48, wholesale:23, color:"#20252b", shape:"glasses" },
  { id:"glasses_gold", name:"Gold frame shades", category:"glasses", slot:"glasses", price:65, wholesale:32, color:"#c49b50", shape:"glasses" },
  { id:"sneakers_white", name:"White street sneakers", category:"shoes", slot:"shoes", price:110, wholesale:55, color:"#e8e6dc", shape:"sneakers" },
  { id:"sneakers_red", name:"Red court sneakers", category:"shoes", slot:"shoes", price:125, wholesale:62, color:"#bd5149", shape:"sneakers" },
  { id:"boots_brown", name:"Brown city boots", category:"shoes", slot:"shoes", price:145, wholesale:72, color:"#76543c", shape:"boots" },
  { id:"watch_silver", name:"Silver wristwatch", category:"watches", slot:"watch", price:135, wholesale:67, color:"#b9c0c5", shape:"watch" },
  { id:"watch_black", name:"Black sport watch", category:"watches", slot:"watch", price:90, wholesale:44, color:"#282c31", shape:"watch" },
  { id:"bag_canvas", name:"Canvas shoulder bag", category:"bags", slot:"bag", price:75, wholesale:36, color:"#b49b73", shape:"bag" },
  { id:"bag_black", name:"Black crossbody bag", category:"bags", slot:"bag", price:88, wholesale:43, color:"#252a30", shape:"bag" },
];
const STARTER = ["tee_white","jeans_blue","sneakers_white"];
const slots = ["top","bottom","underwear","hat","glasses","shoes","watch","bag"];
const itemById = (id) => ITEMS.find((item) => item.id === id);

export function setup(players) {
  const owner = players[0];
  return {
    owner,
    cash: 500,
    lifetimeSales: 0,
    itemsSold: 0,
    inventory: ITEMS.map((item) => ({ id: item.id, qty: 5 })),
    wardrobe: [...STARTER],
    outfit: { top:"tee_white", bottom:"jeans_blue", shoes:"sneakers_white", underwear:null, hat:null, glasses:null, watch:null, bag:null },
    lastMessage: "Welcome to Los Angeles! Your streetwear shop is ready.",
    lastAction: "welcome",
  };
}

export function validateAction(state, playerId, action) {
  if (!state || playerId !== state.owner) return { ok:false, error:"This shop belongs to another player." };
  if (!action || typeof action.type !== "string") return { ok:false, error:"Invalid action." };
  const item = itemById(action.itemId);
  const stock = state.inventory.find((entry) => entry.id === action.itemId);
  if (action.type === "buy") {
    if (!item || !stock) return { ok:false, error:"That item is not in the catalogue." };
    if (stock.qty < 1) return { ok:false, error:"Out of stock. Restock it first." };
    if (state.cash < item.price) return { ok:false, error:"Not enough cash." };
    if (state.wardrobe.includes(item.id)) return { ok:false, error:"You already own this item." };
    return { ok:true };
  }
  if (action.type === "equip") {
    if (!item || !state.wardrobe.includes(item.id)) return { ok:false, error:"Buy this item before wearing it." };
    return { ok:true };
  }
  if (action.type === "sell") {
    if (!item || !stock || stock.qty < 1) return { ok:false, error:"No stock available for this sale." };
    return { ok:true };
  }
  if (action.type === "restock") {
    if (!item || !stock) return { ok:false, error:"Unknown product." };
    if (state.cash < item.wholesale * 3) return { ok:false, error:"Not enough cash to restock three pieces." };
    return { ok:true };
  }
  if (action.type === "unequip") {
    if (!slots.includes(action.slot)) return { ok:false, error:"Unknown outfit slot." };
    return { ok:true };
  }
  return { ok:false, error:"Unknown shop action." };
}

export function applyAction(state, playerId, action) {
  const item = itemById(action.itemId);
  if (action.type === "buy") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty-1} : entry);
    return { ...state, inventory, cash:state.cash-item.price, wardrobe:[...state.wardrobe,item.id], lastMessage:`Added ${item.name} to your wardrobe.`, lastAction:"buy" };
  }
  if (action.type === "equip") {
    return { ...state, outfit:{...state.outfit,[item.slot]:item.id}, lastMessage:`You're wearing ${item.name}.`, lastAction:"equip" };
  }
  if (action.type === "unequip") {
    return { ...state, outfit:{...state.outfit,[action.slot]:null}, lastMessage:`Removed ${action.slot}.`, lastAction:"equip" };
  }
  if (action.type === "sell") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty-1} : entry);
    return { ...state, inventory, cash:state.cash+item.price, lifetimeSales:state.lifetimeSales+item.price, itemsSold:state.itemsSold+1, lastMessage:`Customer bought ${item.name} for $${item.price}!`, lastAction:"sale" };
  }
  if (action.type === "restock") {
    const inventory = state.inventory.map((entry) => entry.id === item.id ? {...entry,qty:entry.qty+3} : entry);
    return { ...state, inventory, cash:state.cash-item.wholesale*3, lastMessage:`Restocked 3 × ${item.name}.`, lastAction:"restock" };
  }
  return state;
}

export function isGameOver() { return { over:false }; }
export function viewFor(state) {
  return { cash:state.cash, lifetimeSales:state.lifetimeSales, itemsSold:state.itemsSold, inventory:state.inventory, wardrobe:state.wardrobe, outfit:state.outfit, lastMessage:state.lastMessage, lastAction:state.lastAction, catalogue:ITEMS };
}
