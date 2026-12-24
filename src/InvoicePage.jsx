import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorBanner, LoadingSpinner, PrimaryButton, SecondaryButton } from "./components.jsx";
import { formatDate } from "./dates.js";

const money = (value) =>
  new Intl.NumberFormat("en-MY", { style: "currency", currency: "MYR" }).format(Number(value || 0));

const readPrice = (details) => {
  const value = details.estimated_price ?? details.Estimated_price;
  return value === null || value === undefined || value === "" ? null : Number(value);
};

const label = (name) => name.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();

// A short line such as "cut: Long Sleeve · size quantities: M × 10, L × 5".
function describe(details) {
  const hidden = ["estimated_price", "Estimated_price", "quantity", "clothingType", "product",
    "productOption", "printingOption", "packagingOption", "includeKids", "hasCollar", "addOns"];
  const parts = Object.entries(details)
    .filter(([name]) => !hidden.includes(name))
    .filter(([name]) => !(name === "kidsSizeQuantities" && !details.includeKids))
    .map(([name, value]) => {
      const text = value && typeof value === "object"
        ? Object.entries(value).filter(([, n]) => Number(n) > 0).map(([size, n]) => `${size} × ${n}`).join(", ")
        : String(value ?? "");
      return text && `${label(name)}: ${text}`;
    });
  if (details.hasCollar === true) parts.push("with collar");
  return parts.filter(Boolean).join(" · ");
}

export default function InvoicePage() {
  const { quotationId } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/invoices/${encodeURIComponent(quotationId)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json().catch(() => null);
        if (!response.ok || !result) throw new Error(result?.message || "Could not load the invoice.");
        // Also used as the suggested file name when saving as PDF.
        document.title = `${result.invoice.number} - SWink`;
        setInvoice(result.invoice);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      });
    const title = document.title;
    return () => {
      controller.abort();
      document.title = title;
    };
  }, [quotationId]);

  // A new tab has nothing to go back to.
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <main className="min-h-screen bg-background px-3 py-4 text-text-primary print:min-h-0 print:bg-white print:p-0 sm:py-8">
      <div className="mx-auto mb-4 flex max-w-3xl justify-between gap-3 print:hidden">
        <SecondaryButton onClick={goBack}>Back</SecondaryButton>
        {invoice && <PrimaryButton onClick={() => window.print()}>Print / Save as PDF</PrimaryButton>}
      </div>

      {error && <div className="mx-auto max-w-3xl"><ErrorBanner message={error} /></div>}
      {!invoice && !error && <div className="flex justify-center py-10"><LoadingSpinner /></div>}

      {invoice && (
        <article className="mx-auto max-w-3xl rounded-lg bg-white p-5 text-sm text-neutral-900 print:max-w-none print:rounded-none print:p-0 sm:p-10">
          <header className="flex flex-wrap justify-between gap-4 border-b-2 border-neutral-900 pb-4">
            <div>
              <p className="text-lg font-bold">SW Personalize Signature</p>
              <p className="max-w-xs text-neutral-600">
                Lot 26, Jalan Pasir Hor, Kg Telaga Limau Pendek, 15150 Kota Bharu, Kelantan
              </p>
            </div>
            <div className="sm:text-right">
              <h1 className="text-2xl font-bold tracking-wide">INVOICE</h1>
              <p>{invoice.number}</p>
              <p>Date: {formatDate(invoice.date)}</p>
              <p>Quotation #{invoice.id}</p>
              <p className="mt-1 font-bold">{invoice.paid ? "PAID" : "UNPAID"}</p>
            </div>
          </header>

          <section className="grid gap-4 py-4 sm:grid-cols-2">
            <div className="break-words">
              <h2 className="font-semibold uppercase text-neutral-500">Bill to</h2>
              <p className="font-semibold">{invoice.name}</p>
              {invoice.company && <p>{invoice.company}</p>}
              {invoice.phone && <p>{invoice.phone}</p>}
              {invoice.email && <p>{invoice.email}</p>}
            </div>
            <div className="break-words">
              <h2 className="font-semibold uppercase text-neutral-500">Delivery</h2>
              <p>{invoice.deliveryMethod}</p>
              {invoice.deliveryMethod === "Courier" && <p className="whitespace-pre-wrap">{invoice.deliveryAddress}</p>}
              {invoice.deliveryMethod === "Bus" && <p>{invoice.busTerminal}</p>}
            </div>
          </section>

          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-y border-neutral-400">
                <th className="py-2 pr-2">Item</th>
                <th className="px-2 py-2 text-right">Qty</th>
                <th className="py-2 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item) => {
                const price = readPrice(item.details);
                const name = item.details.clothingType || item.details.productOption || item.details.stickerType || item.details.product;
                return (
                  <tr key={item.id} className="break-inside-avoid border-b border-neutral-200 align-top">
                    <td className="py-2 pr-2">
                      <p className="font-semibold">{item.serviceType}{name && name !== item.serviceType ? ` - ${name}` : ""}</p>
                      <p className="break-words text-xs text-neutral-600">{describe(item.details)}</p>
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums">{item.quantity ?? item.details.quantity ?? "-"}</td>
                    <td className="whitespace-nowrap py-2 pl-2 text-right tabular-nums">{price === null ? "-" : money(price)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <dl className="ml-auto mt-4 max-w-xs space-y-1 tabular-nums">
            <div className="flex justify-between gap-4"><dt>Item total</dt><dd>{money(invoice.itemTotal)}</dd></div>
            <div className="flex justify-between gap-4"><dt>Delivery fee</dt><dd>{money(invoice.deliveryFee)}</dd></div>
            <div className="flex justify-between gap-4 border-t-2 border-neutral-900 pt-1 text-base font-bold">
              <dt>Total</dt><dd>{money(invoice.finalTotal)}</dd>
            </div>
          </dl>
        </article>
      )}
    </main>
  );
}
