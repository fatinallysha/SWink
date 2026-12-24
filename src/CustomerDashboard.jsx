import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import EnableNotificationsButton from "./EnableNotificationsButton.jsx";
import NotificationInfoBanner from "./NotificationInfoBanner.jsx";
import jerseyImg from "./assets/products/jersey.jpg";
import keychainImg from "./assets/products/keychain.jpg";
import mugImg from "./assets/products/mug.jpg";
import {
  Alert,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageShell,
  PageTitle,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
  TabBar,
} from "./components.jsx";
import { hasInvoice, linkButtonClassName } from "./invoice.js";

const productImages = {
  Jersey: jerseyImg,
  Keychain: keychainImg,
  Mug: mugImg,
};

const categories = [
  { label: "Clothing", value: "Clothing", aliases: ["Clothing"] },
  { label: "Banner", value: "Banner", aliases: ["Banner"] },
  { label: "Sticker", value: "Sticker", aliases: ["Sticker"] },
  { label: "Booklet", value: "Booklet", aliases: ["Booklet"] },
  {
    label: "Flyers",
    value: "Flyers / Brochures",
    aliases: ["Flyers", "Flyers / Brochures"],
  },
  {
    label: "Gifts",
    value: "Gifts & Corporate Items",
    aliases: ["Gifts", "Gifts & Corporate Items"],
  },
  { label: "Name Card", value: "Name Card", aliases: ["Name Card"] },
];

const clothingMaterials = {
  "T-Shirt": ["Microfiber", "Cotton"],
  "Polo Shirt": ["Microfiber", "Polo Honeycomb"],
  Hoodie: ["Baby Terry", "Fleece"],
  Sweatshirt: ["Baby Terry", "Fleece"],
  Jacket: ["Tricot", "Lycra"],
  Jersey: ["Eyelet", "Interlock", "Lycra", "RJ", "Diamond", "MF Ultra"],
  Apron: ["Polyester Cotton"],
};

function ProductCriteria({ product }) {
  const category = product.category;
  let lines = [];
  let addOns = [];

  if (category === "Clothing") {
    const name = product.product_name;
    const materials = clothingMaterials[name] || [];
    lines.push({ label: "Materials", value: materials.join(", ") });
    if (name !== "Apron") {
      lines.push({ label: "Printing", value: "Sublimation, DTF Heat Press" });
      lines.push({
        label: "GSM",
        value: ["T-Shirt", "Jersey", "Polo Shirt"].includes(name)
          ? "155–280 GSM"
          : "180–320 GSM",
      });
      addOns = [
        "Extra Size (3XL–10XL): +RM2 to +RM9/pc",
        "Kids Size: -RM2/pc",
        "Collar: +RM2/pc",
        "Muslimah: +RM5/pc",
        "Long Sleeve: +RM2/pc",
      ];
    } else {
      lines.push({ label: "Printing", value: "Sublimation, DTF Heat Press" });
      lines.push({ label: "Note", value: "No GSM or add-ons" });
    }
  } else if (category === "Banner") {
    lines = [
      { label: "Finishing", value: "Eyelets / Hole, Rope, Pipe" },
      { label: "Size", value: "Width × Height (inches)" },
    ];
  } else if (category === "Sticker") {
    const types = ["Transparent", "Waterproof", "Label Sticker", "PVC Outdoor"];
    lines = [{ label: "Types", value: types.join(", ") }];
  } else if (category === "Booklet") {
    lines = [
      { label: "Cover", value: "Hard Cover, Soft Cover" },
      { label: "Content", value: "Simili, Art Paper" },
      { label: "Binding", value: "Wire-O-Ring, Perfect Binding, Saddle Stitch" },
      { label: "Pages", value: "Including front and back cover" },
    ];
  } else if (category === "Flyers / Brochures") {
    const size = product.product_name.startsWith("A4")
      ? "A4"
      : product.product_name.startsWith("A5")
        ? "A5"
        : "DL";
    lines = [
      { label: "Size", value: size },
      { label: "Fold", value: "None, Bi-Fold, Tri-Fold, Z-Fold" },
      { label: "Paper", value: "128 gsm, 157 gsm, 210 gsm" },
    ];
  } else if (category === "Gifts & Corporate Items") {
    lines = [
      { label: "Products", value: "Mug, Keychain, Lanyard, Notebook, Pen, Tumbler, USB Drive, Calendar" },
      { label: "Printing", value: "UV Print, Laser Engraving, Sublimation, Silkscreen" },
      { label: "Packaging", value: "Yes / No" },
    ];
  } else if (category === "Name Card") {
    lines = [
      { label: "Size", value: product.product_name.startsWith("Custom") ? "Custom" : "Standard" },
      { label: "Paper", value: "260 gsm, 310 gsm, Art Card, Linen, Kraft" },
      { label: "Printing", value: "Single / Double Sided" },
      { label: "Corners", value: "Square / Rounded" },
      { label: "Lamination", value: "Matte, Gloss, None" },
    ];
  }

  if (lines.length === 0) return null;

  return (
    <div className="space-y-1.5 text-xs leading-5 text-text-muted">
      <dl className="space-y-1">
        {lines.map((line) => (
          <div key={line.label} className="flex min-w-0 gap-1.5">
            <dt className="shrink-0 font-medium text-text-secondary">{line.label}:</dt>
            <dd className="min-w-0">{line.value}</dd>
          </div>
        ))}
      </dl>
      {addOns.length > 0 && (
        <div>
          <p className="mb-1 font-medium text-text-secondary">Add-ons:</p>
          <ul className="flex flex-wrap gap-1">
            {addOns.map((addOn) => (
              <li
                key={addOn}
                className="rounded-full border border-border bg-surface-muted px-2 py-0.5 text-[11px] leading-4"
              >
                {addOn}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function dashboardPath(view, customerId) {
  return `/dashboard/${view}`;
}

function quotationRequestPath(customerId) {
  return "/request-quotation";
}

async function getJson(url, signal) {
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Could not reach the server. Please try again.");
  }

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.message || "Could not load this information.");
  }
  return result;
}

function formatDetailLabel(key) {
  const text = key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatDetailValue(key, value) {
  if (/^estimated_price$/i.test(key)) {
    return value === null || value === undefined || value === "" ? "Price on request" : formatPrice(value);
  }
  return Array.isArray(value) ? value.join(", ") : String(value);
}

function formatPrice(price) {
  const amount = Number(price);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-MY", {
        style: "currency",
        currency: "MYR",
      }).format(amount)
    : String(price ?? "XX.XX");
}

function getProductStartingPrice(product) {
  const prices = {
    Clothing: {
      "T-Shirt": "RM 11.00/pc",
      "Polo Shirt": "RM 13.00/pc",
      Hoodie: "RM 40.00/pc",
      Sweatshirt: "RM 37.00/pc",
      Jacket: "RM 35.00/pc",
      Jersey: "RM 13.00/pc",
      Apron: "RM 12.00/pc",
    },
    Banner: {
      Banner: "RM 0.02/sq inch",
      Bunting: "RM 0.02/sq inch",
      Backdrop: "RM 0.05/sq inch",
      "Roll-Up Banner": "RM 150.00/pc",
    },
    Sticker: {
      "Transparent Sticker": "RM 10.00/sheet",
      "Waterproof Sticker": "RM 13.00/sheet",
      "Label Sticker": "RM 5.00/sheet",
      "PVC Outdoor Sticker": "RM 0.06/sq inch",
    },
    Booklet: {
      "Wire-O-Ring Booklet": "RM 1.20/pc",
      "Perfect Binding Booklet": "RM 1.20/pc",
      "Saddle Stitch Booklet": "RM 1.20/pc",
    },
    "Flyers / Brochures": {
      "A4 Flyer / Brochure": "RM 0.70/pc",
      "A5 Flyer / Brochure": "RM 0.35/pc",
      "DL Flyer / Brochure": "RM 0.35/pc",
    },
    "Gifts & Corporate Items": {
      Mug: "RM 7.00/pc",
      Keychain: "RM 2.00/pc",
      Lanyard: "RM 4.00/pc",
      Notebook: "RM 15.00/pc",
      Pen: "RM 4.00/pc",
      Tumbler: "RM 15.00/pc",
      "USB Drive": "Price on request",
      Calendar: "RM 1.50/pc",
      "Non-Woven Bag": "RM 3.00/pc",
    },
    "Name Card": {
      "Standard Name Card": "RM 15.00",
      "Custom Name Card": "RM 15.00",
    },
  };

  return prices[product.category]?.[product.product_name] || "Price on request";
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : new Intl.DateTimeFormat("en-MY", { dateStyle: "medium" }).format(date);
}

function InvoiceLink({ quotation, className = "" }) {
  if (!hasInvoice(quotation.status)) return null;
  return (
    <a href={`/invoice/${quotation.quotation_id}`} className={`${linkButtonClassName} ${className}`}>
      Invoice
    </a>
  );
}

function DashboardNavigation({ pathname }) {
  const location = useLocation();
  const navigate = useNavigate();
  const productsPath = dashboardPath("products");
  const historyPath = dashboardPath("quotations");
  const tabs = [
    { key: productsPath, label: "Products" },
    { key: historyPath, label: "Quotation History" },
  ];
  const current =
    pathname === historyPath
      ? historyPath
      : ["/", "/dashboard", productsPath].includes(pathname)
        ? productsPath
        : null;

  return (
    <TabBar
      label="Customer dashboard"
      tabs={tabs}
      current={current}
      onSelect={(path) => navigate(path, { state: location.state })}
      className="mb-6"
    />
  );
}

function ProductCatalogue({ customerId, quotationDraft, onRequestQuotation, headerActions }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    getJson("/api/products", controller.signal)
      .then((result) => setProducts(Array.isArray(result.products) ? result.products : []))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const categoryProducts = selectedCategory
    ? products.filter((product) =>
        selectedCategory.aliases.includes(product.category),
      )
    : [];

  return (
    <>
      <PageTitle
        title="Product Catalogue"
        description="Browse our product categories and request a quotation for the items you need."
        actions={
          <>
            {headerActions}
            <PrimaryButton
              type="button"
              onClick={() =>
                onRequestQuotation(quotationRequestPath(customerId), {
                  serviceType: selectedCategory?.value,
                  quotationDraft,
                })
              }
            >
              Request Quotation
            </PrimaryButton>
          </>
        }
      />

      {error && (
        <div className="mt-6">
          <ErrorBanner message={error} onDismiss={() => setError("")} />
        </div>
      )}

      {loading ? (
        <div className="flex min-h-40 items-center justify-center gap-3 text-text-secondary">
          <LoadingSpinner />
          Loading products...
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <section aria-labelledby="categories-heading">
            <h2
              id="categories-heading"
              className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted"
            >
              Categories
            </h2>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {categories.map((category) => {
                const selected = selectedCategory?.value === category.value;
                return (
                  <button
                    key={category.value}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={selected}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-md border px-4 py-2.5 text-left text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                      selected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-surface text-text-primary hover:border-border-strong hover:bg-neutral-800"
                    }`}
                  >
                    {category.label}
                    <span aria-hidden="true" className="hidden text-text-muted lg:inline">
                      ›
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section aria-live="polite" className="min-w-0">
            {selectedCategory ? (
              <>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">
                    {selectedCategory.label} products
                    <span className="ml-2 text-sm font-normal text-text-muted">
                      {categoryProducts.length}
                    </span>
                  </h2>
                  <SecondaryButton
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                  >
                    All categories
                  </SecondaryButton>
                </div>
                {categoryProducts.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {categoryProducts.map((product) => (
                      <Card
                        key={`${product.category}-${product.product_name}`}
                        className="flex flex-col gap-3 p-4"
                      >
                        {productImages[product.product_name] ? (
                          <div className="flex h-[180px] w-full items-center justify-center rounded-lg bg-neutral-100 p-2">
                            <img
                              src={productImages[product.product_name]}
                              alt={product.product_name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="h-[180px] rounded-lg border border-dashed border-border-strong bg-background"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-semibold">
                            {product.product_name}
                          </h3>
                          <div className="mt-2">
                            <ProductCriteria product={product} />
                          </div>
                        </div>
                        <div className="border-t border-border pt-3 text-sm">
                          <p className="text-text-secondary">
                            Starting from{" "}
                            <span className="font-semibold text-text-primary">
                              {getProductStartingPrice(product)}
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted">
                            Price varies by quantity
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="p-4">
                    <EmptyState
                      heading={`No ${selectedCategory.label.toLowerCase()} products yet`}
                      description="Products in this category will appear here when available."
                    />
                  </Card>
                )}
              </>
            ) : (
              <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-muted p-5">
                <EmptyState
                  heading="Choose a category"
                  description="Select a category to browse its available products."
                />
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

function QuotationDetailsModal({ quotationId, customerId, onClose }) {
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getJson(
      `/api/customer/quotations/${encodeURIComponent(quotationId)}`,
      controller.signal,
    )
      .then(setQuotation)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [quotationId, customerId]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="quotation-detail-heading"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border-strong bg-surface p-5 shadow-2xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 id="quotation-detail-heading" className="text-xl font-semibold tracking-tight">
              Quotation #{quotationId}
            </h2>
            {quotation && (
              <p className="mt-1 text-sm text-text-secondary">
                Submitted {formatDate(quotation.date_submitted)}
              </p>
            )}
          </div>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>
        </div>

        {loading ? (
          <div className="flex min-h-32 items-center justify-center gap-3 text-text-secondary">
            <LoadingSpinner />
            Loading quotation details...
          </div>
        ) : error ? (
          <ErrorBanner message={error} />
        ) : (
          <>
            <div className="mb-4">
              <StatusBadge status={quotation.status}>
                {quotation.status}
              </StatusBadge>
            </div>
            <ProgressTimeline quotation={quotation} />
            {quotation.payment_reject_reason && (
              <ErrorBanner message={`Payment rejection remark: ${quotation.payment_reject_reason}`} />
            )}
            <Card inset className="mb-4 p-4">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-text-muted">Delivery Method</dt>
                  <dd className="text-text-primary">{quotation.delivery_method || "Not provided"}</dd>
                </div>
                {quotation.delivery_method === "Courier" && (
                  <div>
                    <dt className="text-text-muted">Delivery Address</dt>
                    <dd className="whitespace-pre-wrap text-text-primary">{quotation.delivery_address || "Not provided"}</dd>
                  </div>
                )}
                {quotation.delivery_method === "Bus" && (
                  <div>
                    <dt className="text-text-muted">Bus Terminal</dt>
                    <dd className="text-text-primary">{quotation.bus_terminal || "Not provided"}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-text-muted">Item Total</dt>
                  <dd className="font-semibold">{formatPrice(quotation.item_total)}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Delivery Fee</dt>
                  <dd className="font-semibold">{formatPrice(quotation.delivery_fee)}</dd>
                </div>
                <div>
                  <dt className="text-text-muted">Total Price</dt>
                  <dd className="font-semibold text-primary">{formatPrice(quotation.final_total)}</dd>
                </div>
              </dl>
            </Card>
            {quotation.items.length === 0 ? (
              <p className="text-sm text-text-muted">No items were found.</p>
            ) : (
              <div className="space-y-3">
                {quotation.items.map((item) => (
                  <Card inset key={item.item_id} className="p-4">
                    <h3 className="font-semibold">
                      {item.service_type}
                      {item.quantity ? ` · Qty ${item.quantity}` : ""}
                    </h3>
                    <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
                      {Object.entries(item.item_details || {}).map(([key, value]) => (
                        <div key={key} className="min-w-0 text-sm">
                          <dt className="text-text-muted">{formatDetailLabel(key)}</dt>
                          <dd className="break-words text-text-primary">
                            {formatDetailValue(key, value)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {item.artwork?.length > 0 && (
                      <div className="mt-4 border-t border-border pt-3">
                        <h4 className="text-sm font-medium">Uploaded artwork</h4>
                        <ul className="mt-2 space-y-1">
                          {item.artwork.map((file, index) => (
                            <li
                              key={`${file.artwork_id}-${index}`}
                              className="break-all text-sm text-text-secondary"
                            >
                              Artwork file ({file.file_type})
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function ProgressTimeline({ quotation }) {
  const steps = [
    "Approved",
    "Paid",
    "In Production",
    quotation.delivery_method === "Pickup" ? "Ready for Pickup" : "Waiting for Delivery",
    "Completed",
  ];
  const currentStep = {
    "Approved – Waiting for Payment": 0,
    "Pending Payment Verification": 0,
    "Payment Rejected": 0,
    "In Production": 2,
    "Ready for Pickup": 3,
    "Waiting for Delivery": 3,
    Completed: 4,
  }[quotation.status] ?? -1;

  return (
    <section aria-label="Order progress" className="mb-4 rounded-lg border border-border bg-surface-muted p-4">
      <h3 className="font-semibold">Order progress</h3>
      {["Rejected", "Cancelled"].includes(quotation.status) ? (
        <p className="mt-2 text-sm text-text-secondary">{quotation.status}</p>
      ) : (
        <ol className="mt-3 grid gap-2 sm:grid-cols-5">
          {steps.map((step, index) => (
            <li
              key={step}
              className={`rounded-md border px-3 py-2 text-xs font-medium ${
                index <= currentStep
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border bg-surface text-text-muted"
              }`}
            >
              {step}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function NotificationBanners({ onPayNow }) {
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getJson("/api/customer/notifications", controller.signal)
      .then((result) => setNotifications(result.notifications || []))
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      });
    return () => controller.abort();
  }, []);

  async function dismiss(id) {
    try {
      const response = await fetch(`/api/customer/notifications/${id}/read`, { method: "PATCH" });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || "Could not dismiss this notification.");
      }
      setNotifications((current) => current.filter((notification) => notification.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (!notifications.length && !error) return null;
  return (
    <section aria-label="Unread notifications" className="mb-5 space-y-3">
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}
      {notifications.map((notification) => (
        <Alert
          key={notification.id}
          actions={
            <>
              {notification.type === "quotation_approved" && notification.quotationId && (
                <PrimaryButton onClick={() => onPayNow(notification.quotationId)}>Pay Now</PrimaryButton>
              )}
              <SecondaryButton onClick={() => dismiss(notification.id)}>Dismiss</SecondaryButton>
            </>
          }
        >
          {notification.message}
        </Alert>
      ))}
    </section>
  );
}

function QuotationHistory({ customerId, onPayNow, onRequestQuotation, quotationDraft, headerActions }) {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedQuotationId, setSelectedQuotationId] = useState(null);

  useEffect(() => {
    if (!customerId) {
      setQuotations([]);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");
    getJson("/api/customer/quotations", controller.signal)
      .then((result) =>
        setQuotations(Array.isArray(result.quotations) ? result.quotations : []),
      )
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [customerId]);

  function renderNextStep(quotation) {
    if (quotation.status === "Approved – Waiting for Payment") {
      return <PrimaryButton onClick={() => onPayNow(quotation.quotation_id)}>Pay Now</PrimaryButton>;
    }
    if (quotation.status === "Pending Payment Verification") {
      return <span className="text-sm text-text-secondary">Waiting for admin to verify payment</span>;
    }
    if (quotation.status === "Payment Rejected") {
      return (
        <div className="space-y-2">
          <p className="max-w-xs whitespace-pre-wrap text-sm text-red-200">
            {quotation.payment_reject_reason || "Payment rejected"}
          </p>
          <SecondaryButton onClick={() => onPayNow(quotation.quotation_id)}>Re-upload Receipt</SecondaryButton>
        </div>
      );
    }
    if (["Completed", "Rejected", "Cancelled"].includes(quotation.status)) {
      return <span aria-label="No further action" className="text-text-muted">—</span>;
    }
    return <span className="text-sm text-text-muted">{quotation.status}</span>;
  }

  return (
    <>
      <PageTitle
        title="Quotation History"
        description="Review your submitted quotation requests and their details."
        actions={
          <>
            {headerActions}
            <PrimaryButton
              type="button"
              onClick={() =>
                onRequestQuotation(quotationRequestPath(customerId), { quotationDraft })
              }
            >
              New Quotation Request
            </PrimaryButton>
          </>
        }
      />

      <div className="mt-6 space-y-4">
        {!customerId && (
          <ErrorBanner message="Log in as a customer to view quotation history." />
        )}
        {error && <ErrorBanner message={error} />}
      </div>

      {loading ? (
        <div className="mt-6 flex min-h-40 items-center justify-center gap-3 text-text-secondary">
          <LoadingSpinner />
          Loading quotation history...
        </div>
      ) : customerId && quotations.length === 0 && !error ? (
        <Card className="mt-6 p-5">
          <EmptyState
            heading="No quotation requests yet"
            description="Requests you submit will appear here."
          />
        </Card>
      ) : customerId && quotations.length > 0 ? (
        <>
        <ul className="mt-6 space-y-3 md:hidden">
          {quotations.map((quotation) => (
            <li key={quotation.quotation_id}>
              <Card className="overflow-hidden">
                <div className="flex items-start justify-between gap-3 border-b border-border bg-surface-muted px-4 py-3">
                  <div>
                    <p className="font-semibold tabular-nums">#{quotation.quotation_id}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {formatDate(quotation.date_submitted)} · {quotation.total_items} {Number(quotation.total_items) === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <StatusBadge status={quotation.status}>{quotation.status}</StatusBadge>
                </div>
                <div className="space-y-3 px-4 py-3">
                  {renderNextStep(quotation)}
                  <SecondaryButton
                    type="button"
                    className="w-full"
                    onClick={() => setSelectedQuotationId(quotation.quotation_id)}
                  >
                    View Details
                  </SecondaryButton>
                  <InvoiceLink quotation={quotation} className="w-full" />
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <Card className="mt-6 hidden overflow-hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Quotation ID</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Date Submitted</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Total Items</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Next Step</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {quotations.map((quotation) => (
                  <tr key={quotation.quotation_id} className="transition hover:bg-neutral-800/40">
                    <td className="px-4 py-3 font-semibold tabular-nums">
                      #{quotation.quotation_id}
                    </td>
                    <td className="px-4 py-3 text-text-secondary">
                      {formatDate(quotation.date_submitted)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={quotation.status}>
                        {quotation.status}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">{quotation.total_items}</td>
                    <td className="px-4 py-3">
                      {renderNextStep(quotation)}
                    </td>
                    <td className="px-4 py-3">
                      <SecondaryButton
                        type="button"
                        onClick={() =>
                          setSelectedQuotationId(quotation.quotation_id)
                        }
                      >
                        View Details
                      </SecondaryButton>
                      <InvoiceLink quotation={quotation} className="ml-2" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        </>
      ) : null}

      {selectedQuotationId && customerId && (
        <QuotationDetailsModal
          quotationId={selectedQuotationId}
          customerId={customerId}
          onClose={() => setSelectedQuotationId(null)}
        />
      )}
    </>
  );
}

function CustomerPaymentPage({ quotationId }) {
  const [quotation, setQuotation] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getJson(`/api/customer/quotations/${encodeURIComponent(quotationId)}`, controller.signal)
      .then(setQuotation)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [quotationId]);

  async function submitReceipt(event) {
    event.preventDefault();
    if (!file) {
      setError("Choose a payment receipt before continuing.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.append("receipt", file);
      const response = await fetch(
        `/api/quotations/customer/${encodeURIComponent(quotationId)}/payment-receipt`,
        { method: "POST", body },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.message || "Could not upload the payment receipt.");
      }
      setQuotation((current) => ({
        ...current,
        status: result.status,
        payment_status: result.paymentStatus,
        payment_reject_reason: null,
      }));
      setFile(null);
      window.alert("Your payment will be reviewed by admin.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-40 items-center justify-center gap-3 text-text-secondary">
        <LoadingSpinner />
        Loading payment details...
      </div>
    );
  }
  if (!quotation) {
    return <ErrorBanner message={error || "Could not load this quotation."} />;
  }

  const acceptsReceipt = [
    "Approved – Waiting for Payment",
    "Payment Rejected",
  ].includes(quotation.status);

  return (
    <div className="space-y-5">
      <PageTitle
        title={`Payment for quotation #${quotation.quotation_id}`}
        description="Upload proof of payment to continue your order."
      />
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      <Card className="p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Quotation items</h2>
        <div className="mt-3 space-y-3">
          {quotation.items.map((item) => {
            const details = item.item_details || {};
            const estimatedPrice = details.estimated_price ?? details.Estimated_price;
            return (
              <article key={item.item_id} className="rounded-lg border border-border bg-surface-muted p-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <h3 className="font-semibold">
                    {item.service_type}{item.quantity ? ` · Qty ${item.quantity}` : ""}
                  </h3>
                  <span className="font-medium text-primary">{formatPrice(estimatedPrice)}</span>
                </div>
                <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
                  {Object.entries(details).map(([key, value]) => (
                    <div key={key} className="text-sm">
                      <dt className="text-text-muted">{formatDetailLabel(key)}</dt>
                      <dd className="break-words text-text-primary">
                        {formatDetailValue(key, value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
        <dl className="mt-4 grid gap-2 border-t border-border pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-text-muted">Item Total</dt>
            <dd className="font-semibold">{formatPrice(quotation.item_total)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Delivery Fee</dt>
            <dd className="font-semibold">{formatPrice(quotation.delivery_fee)}</dd>
          </div>
          <div>
            <dt className="text-text-muted">Final Total</dt>
            <dd className="font-bold text-primary">{formatPrice(quotation.final_total)}</dd>
          </div>
        </dl>
      </Card>

      <Card className="grid gap-5 p-4 sm:grid-cols-[180px_1fr] sm:p-5">
        <div className="flex flex-col items-center gap-2">
          <img
            src="/payment-qr-placeholder.svg"
            alt="Placeholder for SWink payment QR code"
            className="size-40 rounded-lg border border-border-strong bg-white p-1"
          />
          <span className="text-xs text-text-muted">QR code placeholder</span>
        </div>
        <div>
          <h2 className="text-lg font-semibold">Payment details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="inline text-text-muted">Bank Name: </dt><dd className="inline">[Bank Name]</dd></div>
            <div><dt className="inline text-text-muted">Account Number: </dt><dd className="inline">[Account Number]</dd></div>
            <div><dt className="inline text-text-muted">Account Name: </dt><dd className="inline">[Account Name]</dd></div>
          </dl>
        </div>
      </Card>

      {quotation.status === "Payment Rejected" && (
        <ErrorBanner
          message={`Payment rejected: ${quotation.payment_reject_reason || "Please upload a new receipt."}`}
        />
      )}
      {acceptsReceipt ? (
        <Card className="p-4 sm:p-5">
          <form onSubmit={submitReceipt}>
            <label htmlFor="payment-receipt" className="text-sm font-medium">
              Payment Receipt <span className="text-primary" aria-hidden="true">*</span>
            </label>
            <p className="mb-2 mt-1 text-xs text-text-muted">Required. JPG, PNG, or PDF; maximum 10 MB.</p>
            <input
              id="payment-receipt"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              required
              onChange={(event) => {
                setFile(event.currentTarget.files?.[0] || null);
                setError("");
              }}
              className="min-h-11 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-sm file:mr-3 file:min-h-8 file:rounded-md file:border file:border-border-strong file:bg-neutral-800 file:px-3 file:font-semibold file:text-text-primary"
            />
            <PrimaryButton type="submit" loading={saving} className="mt-4">
              Confirm Payment
            </PrimaryButton>
          </form>
        </Card>
      ) : quotation.status === "Pending Payment Verification" ? (
        <p role="status" className="rounded-lg border border-primary/40 border-l-4 border-l-primary bg-primary/10 px-4 py-3 text-sm text-text-primary">
          Waiting for admin to verify payment.
        </p>
      ) : (
        <p role="status" className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-sm text-text-secondary">
          Payment is not available for this quotation status: {quotation.status}.
        </p>
      )}
    </div>
  );
}

export default function CustomerDashboard({ user, userMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const customerId = user?.role === "user" ? String(user.id) : null;
  const quotationDraft = location.state?.quotationDraft;
  const { pathname } = location;
  const isHistory = pathname === "/dashboard/quotations";
  const isPayment = pathname.startsWith("/dashboard/payment/");
  const paymentQuotationId = isPayment ? pathname.split("/")[3] : null;

  // Shown beside the page title for logged-in customers.
  const headerActions = user?.role === "user" ? <EnableNotificationsButton /> : null;

  function onPayNow(quotationId) {
    navigate(`/dashboard/payment/${encodeURIComponent(quotationId)}`);
  }

  function onRequestQuotation(path, state) {
    if (user?.role === "admin") {
      navigate("/admin");
      return;
    }

    if (user === null) {
      const queryIndex = path.indexOf("?");
      navigate("/login", {
        state: {
          from: {
            pathname: queryIndex === -1 ? path : path.slice(0, queryIndex),
            search: queryIndex === -1 ? "" : path.slice(queryIndex),
            state,
          },
        },
      });
      return;
    }

    navigate(path, { state });
  }

  return (
    <PageShell userMenu={userMenu}>
      {user?.role === "user" && (
        <NotificationBanners onPayNow={onPayNow} />
      )}
      <DashboardNavigation pathname={pathname} />
      {user?.role === "user" && (
        <div className="mb-5">
          <NotificationInfoBanner />
        </div>
      )}
      {isPayment ? (
        <CustomerPaymentPage quotationId={paymentQuotationId} />
      ) : isHistory ? (
        <QuotationHistory
          customerId={customerId}
          onPayNow={onPayNow}
          onRequestQuotation={onRequestQuotation}
          quotationDraft={quotationDraft}
          headerActions={headerActions}
        />
      ) : (
        <ProductCatalogue
          customerId={customerId}
          quotationDraft={quotationDraft}
          onRequestQuotation={onRequestQuotation}
          headerActions={headerActions}
        />
      )}
    </PageShell>
  );
}
