import { NextRequest, NextResponse } from "next/server";

const OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/api/v0/product";

// Rough GST rate mapping based on product category keywords
function guessGSTRate(categories: string): number {
  const c = categories.toLowerCase();
  if (c.includes("biscuit") || c.includes("bread") || c.includes("milk") ||
      c.includes("curd") || c.includes("flour") || c.includes("rice") ||
      c.includes("wheat") || c.includes("salt") || c.includes("spice") ||
      c.includes("sugar") || c.includes("pulse") || c.includes("noodle") ||
      c.includes("pasta") || c.includes("tea") || c.includes("coffee")) {
    return 5;
  }
  if (c.includes("butter") || c.includes("ghee") || c.includes("cheese") ||
      c.includes("honey") || c.includes("jam") || c.includes("sauce") ||
      c.includes("ketchup") || c.includes("pickle") || c.includes("juice") ||
      c.includes("fruit") || c.includes("dry fruit") || c.includes("nut")) {
    return 12;
  }
  if (c.includes("shampoo") || c.includes("soap") || c.includes("detergent") ||
      c.includes("toothpaste") || c.includes("cosmetic") || c.includes("cream") ||
      c.includes("hair") || c.includes("face") || c.includes("snack") ||
      c.includes("chips") || c.includes("chocolate") || c.includes("candy") ||
      c.includes("beverage") || c.includes("drink") || c.includes("water")) {
    return 18;
  }
  return 12; // default
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const barcode = searchParams.get("barcode")?.trim();

  if (!barcode) {
    return NextResponse.json({ error: "Barcode is required" }, { status: 400 });
  }

  console.log("[API] Looking up barcode:", barcode);

  try {
    const res = await fetch(`${OPEN_FOOD_FACTS_URL}/${barcode}.json`, {
      headers: {
        "User-Agent": "BillEasy-IndianBillingApp/1.0 (contact@billeasy.in)",
      },
      next: { revalidate: 3600 }, // cache for 1 hour
    });

    if (!res.ok) {
      console.error("[API] Open Food Facts error:", res.status);
      return NextResponse.json({ error: "Failed to fetch from barcode database" }, { status: 502 });
    }

    const data = await res.json();

    if (data.status !== 1 || !data.product) {
      console.log("[API] Product not found in Open Food Facts for barcode:", barcode);
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const p = data.product;

    const name = p.product_name_en || p.product_name || p.abbreviated_product_name || "Unknown Product";
    const brand = p.brands || "";
    const category = p.categories || p.food_groups || "";
    const imageUrl = p.image_front_url || p.image_url || null;
    const quantity = p.quantity || "";
    const hsnCode = p.custom_fields?.hsn_code || "2106"; // default HSN

    const product = {
      id: barcode,
      barcode,
      name: brand ? `${brand} - ${name}` : name,
      brand,
      category,
      imageUrl,
      quantityStr: quantity,
      price: 0, // shopkeeper enters the actual retail price
      gstRate: guessGSTRate(category),
      hsnCode,
      unit: "pcs",
    };

    console.log("[API] Found product:", product.name);
    return NextResponse.json(product);
  } catch (err) {
    console.error("[API] Fetch error:", err);
    return NextResponse.json({ error: "Network error contacting barcode database" }, { status: 500 });
  }
}
