const bookletPageRates = {
  A6: 0.2,
  A5: 0.4,
  A4: 0.7,
  A3: 1.2,
};

const nameCardBasePrices = {
  "Paper Artcard 250 gsm": { "Single Sided": 15, "Double Sided": 18 },
  "Paper Artcard 310 gsm": { "Single Sided": 20, "Double Sided": 25 },
  "Linen 250 gsm": { "Single Sided": 30, "Double Sided": 35 },
  "Kraft 250 gsm": { "Single Sided": 20, "Double Sided": 25 },
};

const flyerRates = {
  A5: [
    { max: 99, rate: 0.5 },
    { max: 199, rate: 0.45 },
    { max: 299, rate: 0.42 },
    { max: 399, rate: 0.41 },
    { max: 499, rate: 0.4 },
    { max: Infinity, rate: 0.35 },
  ],
  A4: [
    { max: 99, rate: 0.9 },
    { max: 199, rate: 0.85 },
    { max: 299, rate: 0.83 },
    { max: 399, rate: 0.8 },
    { max: 499, rate: 0.79 },
    { max: Infinity, rate: 0.7 },
  ],
};

const quantityRules = {
  "Flyers / Brochures": { minimum: 50, maximum: 10000, bundleSize: 50 },
  "Name Card": { minimum: 100, maximum: 5000, bundleSize: 100 },
};

function positiveNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function roundCurrency(amount) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function areaPrice(details, rate) {
  const width = positiveNumber(details.width);
  const height = positiveNumber(details.height);
  const quantity = positiveNumber(details.quantity);
  if (width === null || height === null || quantity === null) return null;
  return width * height * rate * quantity;
}

function priceBanner(details) {
  const quantity = positiveNumber(details.quantity);
  if (quantity === null) return null;

  if (details.product === "Roll-Up Banner") return quantity * 150;
  if (details.product === "Backdrop") return areaPrice(details, 0.05);
  if (details.product === "Banner" || details.product === "Bunting") {
    return areaPrice(details, 0.02);
  }
  return null;
}

function priceSticker(details) {
  const quantity = positiveNumber(details.quantity);
  if (quantity === null) return null;

  if (details.stickerType === "PVC Outdoor") return areaPrice(details, 0.06);

  const pricePerSheet = {
    Transparent: 10,
    Waterproof: 13,
    "Label Sticker": 5,
  }[details.stickerType];
  return pricePerSheet === undefined ? null : pricePerSheet * quantity;
}

function priceBooklet(details) {
  const quantity = positiveNumber(details.quantity);
  const pages = positiveNumber(details.numberOfPages);
  const pageRate = bookletPageRates[details.sizing];
  if (
    quantity === null ||
    quantity < 10 ||
    pages === null ||
    !Number.isInteger(pages) ||
    pages < 6 ||
    pageRate === undefined ||
    !details.coverMaterial ||
    !details.bindingOption
  ) {
    return null;
  }

  const largeFormat = details.sizing === "A4" || details.sizing === "A3";
  const addonRate = largeFormat ? 2 : 1;
  const coverAddon = details.coverMaterial === "Hard Cover" ? addonRate : 0;
  const bindingAddon =
    details.bindingOption === "Saddle Stitch" ? 0 : addonRate;
  return pages * pageRate * quantity + (coverAddon + bindingAddon) * quantity;
}

function priceNameCard(details) {
  const quantity = positiveNumber(details.quantity);
  const sidedPrices = nameCardBasePrices[details.paperOption];
  const basePrice = sidedPrices?.[details.printing];
  if (
    quantity === null ||
    quantity < 100 ||
    quantity > 5000 ||
    basePrice === undefined ||
    !details.cardOrientation ||
    !details.corners ||
    !details.lamination
  ) {
    return null;
  }

  const hundreds = Math.ceil(quantity / 100);
  const regularExtraHundreds = Math.min(Math.max(hundreds - 1, 0), 4);
  const premiumExtraHundreds = Math.max(hundreds - 5, 0);
  const tierPrice =
    basePrice + regularExtraHundreds * 10 + premiumExtraHundreds * 5;
  const cornerAddon = details.corners === "Rounded" ? 3 : 0;
  const laminationAddon = details.lamination === "None" ? 0 : 5;
  return tierPrice + (cornerAddon + laminationAddon) * hundreds;
}

function priceFlyers(details) {
  const quantity = positiveNumber(details.quantity);
  const sizeRates = flyerRates[details.size];
  if (
    quantity === null ||
    quantity < 50 ||
    quantity > 10000 ||
    !sizeRates ||
    !details.sidedness ||
    !details.foldType ||
    !details.paper
  ) {
    return null;
  }

  const tier = sizeRates.find(({ max }) => quantity <= max);
  const sidednessAddon = details.sidedness === "Double Sided" ? 3 : 0;
  const foldAddon = details.foldType === "None" ? 0 : 5;
  const paperAddon =
    details.paper === "157 gsm" ? 3 : details.paper === "210 gsm" ? 5 : 0;
  return quantity * tier.rate + sidednessAddon + foldAddon + paperAddon;
}

export function calculateEstimatedPrice(serviceType, details = {}) {
  let amount;

  switch (serviceType) {
    case "Banner":
      amount = priceBanner(details);
      break;
    case "Sticker":
      amount = priceSticker(details);
      break;
    case "Booklet":
      amount = priceBooklet(details);
      break;
    case "Name Card":
      amount = priceNameCard(details);
      break;
    case "Flyers / Brochures":
      amount = priceFlyers(details);
      break;
    default:
      return null;
  }

  return amount === null ? null : roundCurrency(amount);
}

export function getMinimumQuantity(serviceType) {
  if (serviceType === "Booklet") return 10;
  return quantityRules[serviceType]?.minimum || 1;
}

export function getQuantityRules(serviceType) {
  return quantityRules[serviceType] || {
    minimum: getMinimumQuantity(serviceType),
    maximum: null,
    bundleSize: 1,
  };
}

export function normalizeBundleQuantity(serviceType, value) {
  const rules = quantityRules[serviceType];
  if (!rules || value === undefined || String(value).trim() === "") return null;

  const quantity = Number(value);
  if (!Number.isFinite(quantity)) return null;

  let adjustedQuantity;
  let notice;
  if (quantity > rules.maximum) {
    adjustedQuantity = rules.maximum;
    notice = `Quantity capped at the maximum (${rules.maximum.toLocaleString("en-MY")} pcs).`;
  } else if (
    quantity < rules.minimum &&
    quantity % rules.bundleSize === 0
  ) {
    adjustedQuantity = rules.minimum;
    notice = `Quantity adjusted to the minimum (${rules.minimum} pcs).`;
  } else {
    adjustedQuantity = Math.max(
      rules.minimum,
      Math.ceil(quantity / rules.bundleSize) * rules.bundleSize,
    );
    if (adjustedQuantity > rules.maximum) adjustedQuantity = rules.maximum;
    notice = `Quantity adjusted to the nearest bundle (${rules.bundleSize} pcs).`;
  }

  return adjustedQuantity === quantity
    ? null
    : { quantity: adjustedQuantity, notice };
}
