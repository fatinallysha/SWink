import { GoogleGenAI } from "@google/genai";

// Turns a customer's own words into choices for the quotation form.
// Keep these options in step with serviceFields in src/App.jsx.
const SERVICES = {
  Clothing: {
    clothingType: ["T-Shirt", "Polo Shirt", "Hoodie", "Sweatshirt", "Jacket", "Jersey", "Apron"],
    cut: ["Standard / Short Sleeve (RM0)", "Long Sleeve (+RM2/pc)", "Muslimah (+RM5/pc)"],
    printingMethod: ["Sublimation", "DTF Heat Press"],
    material: ["Microfiber", "Cotton", "Polo Honeycomb", "Baby Terry", "Fleece", "Tricot", "Lycra", "Eyelet", "Interlock", "RJ", "Diamond", "MF Ultra", "Polyester Cotton"],
    gsm: "number",
    quantity: "number",
  },
  Banner: {
    product: ["Banner", "Bunting", "Backdrop", "Roll-Up Banner"],
    width: "number (inches)",
    height: "number (inches)",
    finishing: ["Eyelets / Hole", "Rope", "Pipe"],
    quantity: "number",
  },
  Sticker: {
    stickerType: ["Transparent", "Waterproof", "Label Sticker", "PVC Outdoor"],
    width: "number (inches)",
    height: "number (inches)",
    quantity: "number",
  },
  Booklet: {
    sizing: ["A6", "A5", "A4", "A3"],
    numberOfPages: "number",
    coverMaterial: ["Hard Cover", "Soft Cover"],
    contentMaterial: ["Simili", "Art Paper"],
    bindingOption: ["Wire-O-Ring", "Perfect Binding", "Saddle Stitch"],
    quantity: "number",
  },
  "Flyers / Brochures": {
    size: ["A5", "A4", "DL"],
    sidedness: ["Single Sided", "Double Sided"],
    foldType: ["None", "Bi-Fold", "Tri-Fold", "Z-Fold"],
    paper: ["128 gsm", "157 gsm", "210 gsm"],
    quantity: "number",
  },
  "Gifts & Corporate Items": {
    product: ["Mug", "Badge Keychain", "Custom Keychain", "Lanyard", "Notebook", "Pen", "Tumbler", "Calendar", "Non-Woven Bag"],
    printingMethod: ["UV Print", "UV DTF", "UV DTF Print", "DTF Print", "Laser Engraving", "Sublimation", "Silkscreen"],
    calendarType: ["Horse/Islamic Calendar", "Desk Calendar", "Tent Calendar"],
    calendarSize: ["Mini", "Big"],
    pageCount: "number",
    cover: ["Hard Cover", "Soft Cover"],
    packaging: ["Yes", "No", "Box packaging", "Plastic packaging", "Hard box", "Paper box"],
    size: ["25x35 cm", "35x40 cm"],
    quantity: "number",
  },
  "Name Card": {
    cardOrientation: ["Portrait (54 x 89 mm)", "Landscape (89 x 54 mm)"],
    paperOption: ["Paper Artcard 250 gsm", "Paper Artcard 310 gsm", "Linen 250 gsm", "Kraft 250 gsm"],
    printing: ["Single Sided", "Double Sided"],
    corners: ["Square", "Rounded"],
    lamination: ["Matte", "Gloss", "None"],
    quantity: "number",
  },
};

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL", "6XL", "7XL", "8XL", "9XL", "10XL"];

const SCHEMA = {
  type: "object",
  properties: {
    serviceType: { type: ["string", "null"], enum: [...Object.keys(SERVICES), null] },
    options: {
      type: "array",
      items: {
        type: "object",
        properties: { name: { type: "string" }, value: { type: "string" } },
        required: ["name", "value"],
      },
    },
    sizes: {
      type: "array",
      items: {
        type: "object",
        properties: { size: { type: "string", enum: SIZES }, quantity: { type: "integer" } },
        required: ["size", "quantity"],
      },
    },
    hasCollar: { type: "boolean" },
  },
  required: ["serviceType", "options", "sizes", "hasCollar"],
};

// Never trust the model: keep only known fields with allowed values.
export function toFormValues(raw) {
  const serviceType = raw?.serviceType;
  if (!Object.hasOwn(SERVICES, serviceType)) return { serviceType: null, details: {} };

  const rules = SERVICES[serviceType];
  const details = {};
  for (const { name, value } of Array.isArray(raw.options) ? raw.options : []) {
    if (!Object.hasOwn(rules, name)) continue;
    const rule = rules[name];
    const allowed = Array.isArray(rule)
      ? rule.includes(value)
      : Number.isFinite(Number(value)) && Number(value) > 0;
    if (allowed) details[name] = String(value);
  }

  if (serviceType === "Clothing" && details.clothingType && details.clothingType !== "Apron") {
    const sizes = Array.isArray(raw.sizes) ? raw.sizes : [];
    const sizeQuantities = Object.fromEntries(SIZES.map((size) => [size, ""]));
    for (const { size, quantity } of sizes) {
      if (SIZES.includes(size) && Number.isInteger(quantity) && quantity > 0) {
        sizeQuantities[size] = String(quantity);
      }
    }
    const total = Object.values(sizeQuantities).reduce((sum, value) => sum + Number(value), 0);
    Object.assign(details, {
      sizeQuantities,
      quantity: total || undefined,
      includeKids: false,
      hasCollar: raw.hasCollar === true,
    });
  }
  if (details.product === "Notebook") details.pageCount ??= "100";

  return { serviceType, details };
}

let client;
export async function readRequest(message) {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await client.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    contents: message,
    config: {
      systemInstruction:
        "Extract one print order item from the customer's message, which may be in English or Malay. " +
        "Pick the service, then list only the options the customer actually stated, using these " +
        `exact names and values: ${JSON.stringify(SERVICES)}. ` +
        "Fill sizes only when the customer gave a count for each size. Do not guess. Never give prices.",
      responseMimeType: "application/json",
      responseJsonSchema: SCHEMA,
    },
  });
  return toFormValues(JSON.parse(response.text));
}
