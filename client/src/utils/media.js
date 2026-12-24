const LOCAL_FOOD_IMAGES = {
    biryani: "/images/biryani.jpg",
    pizza: "/images/pizza.jpg",
    burger: "/images/burger.jpg",
    indian: "/images/indian.jpg",
    sides: "/images/sides.jpg",
    dessert: "/images/dessert.jpg",
};

const SVG_FALLBACK =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF4EA"/><stop offset="100%" stop-color="#FFE0C7"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><circle cx="320" cy="200" r="95" fill="#F45A00" opacity="0.14"/><text x="320" y="212" text-anchor="middle" font-family="sans-serif" font-size="36" font-weight="700" fill="#F45A00">QuickBite</text></svg>`
    );

export const resolveFoodImage = (imageUrl, hintText = "") => {
    if (typeof imageUrl === "string" && imageUrl.trim().length > 0) {
        return imageUrl.trim();
    }

    const text = String(hintText || "").toLowerCase();
    if (text.includes("pizza") || text.includes("margherita") || text.includes("farmhouse")) {
        return LOCAL_FOOD_IMAGES.pizza;
    }
    if (text.includes("biryani") || text.includes("rice") || text.includes("pulao")) {
        return LOCAL_FOOD_IMAGES.biryani;
    }
    if (text.includes("burger") || text.includes("sandwich") || text.includes("fries") || text.includes("fast")) {
        return LOCAL_FOOD_IMAGES.burger;
    }
    if (text.includes("garlic") || text.includes("bread") || text.includes("side") || text.includes("snack")) {
        return LOCAL_FOOD_IMAGES.sides;
    }
    if (text.includes("dessert") || text.includes("brownie") || text.includes("cake") || text.includes("drink") || text.includes("coffee") || text.includes("shake") || text.includes("beverage")) {
        return LOCAL_FOOD_IMAGES.dessert;
    }
    if (text.includes("paneer") || text.includes("tikka") || text.includes("indian") || text.includes("curry") || text.includes("thali")) {
        return LOCAL_FOOD_IMAGES.indian;
    }

    // Deterministic variety across local images based on text hash
    const pool = Object.values(LOCAL_FOOD_IMAGES);
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
        hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    }
    return pool[hash % pool.length] || LOCAL_FOOD_IMAGES.pizza;
};

export const resolveRestaurantImage = (restaurant) => {
    const raw = restaurant?.coverImage || restaurant?.logo || "";
    const hint = `${restaurant?.restaurantName || ""} ${(restaurant?.cuisines || []).join(" ")}`;
    return resolveFoodImage(raw, hint);
};

export const handleImageError = (event) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied === "2") return;
    if (img.dataset.fallbackApplied === "1") {
        img.dataset.fallbackApplied = "2";
        img.src = SVG_FALLBACK;
        return;
    }
    img.dataset.fallbackApplied = "1";
    img.src = LOCAL_FOOD_IMAGES.pizza;
};
