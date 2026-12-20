import { calculateEstimatedPrice } from "../../src/pricingLogic.js";

// The price a customer pays is worked out here, with the same rules the
// website uses (src/pricingLogic.js). The estimated_price sent by the browser
// is never trusted: it is replaced with this value before anything is saved.

// Keep in step with toApiItemDetails() in src/App.jsx, which copies a few
// fields to older names before the form is submitted.
const legacyGiftProducts = {
  "Badge Keychain": "Keychain",
  "Custom Keychain": "Keychain",
};
const legacyNameCardPaper = {
  "Paper Artcard 250 gsm": "Art Card",
  "Paper Artcard 310 gsm": "310 gsm",
  "Linen 250 gsm": "Linen",
  "Kraft 250 gsm": "Kraft",
};

// Puts the submitted details back into the shape the pricing rules expect.
// Returns null when the older and newer field names do not agree.
function toPricingDetails(serviceType, details) {
  if (serviceType === "Gifts & Corporate Items") {
    const product = details.productOption ?? details.product;
    if ((legacyGiftProducts[product] ?? product) !== details.product) return null;

    const usesPackagingOption = ["Notebook", "Pen"].includes(product);
    return {
      ...details,
      product,
      packaging: usesPackagingOption
        ? (details.packagingOption ?? details.packaging)
        : details.packaging,
    };
  }

  if (serviceType === "Name Card") {
    if (legacyNameCardPaper[details.paperOption] !== details.paper) return null;
  }

  return details;
}

// Returns { price } (a number, or null for "Price on request") or { error }.
export function priceItem(serviceType, details) {
  const pricingDetails = toPricingDetails(serviceType, details);
  if (!pricingDetails) {
    return { error: "The item options do not match. Please re-add this item." };
  }

  const price = calculateEstimatedPrice(serviceType, pricingDetails);
  return { price: Number.isFinite(price) && price >= 0 ? price : null };
}

// Overwrites any price the browser sent with the one worked out here.
export function applyServerPrice(item, price) {
  // The admin screens read Estimated_price when estimated_price is empty, so
  // a customer-supplied copy must not survive.
  delete item.item_details.Estimated_price;
  item.item_details.estimated_price = price;
}
