import pool from "../config/database.js";

// An invoice exists once the price is fixed, which happens at approval.
const invoiceStatuses = [
  "Approved – Waiting for Payment",
  "Pending Payment Verification",
  "Payment Rejected",
  "In Production",
  "Ready for Pickup",
  "Waiting for Delivery",
  "Completed",
];

function readDetails(value) {
  if (typeof value !== "string") return value || {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export async function getInvoice(req, res) {
  const id = /^[1-9]\d{0,9}$/.test(req.params.id) ? Number(req.params.id) : null;
  const notFound = () => res.status(404).json({ message: "Invoice not found." });
  if (!id) return notFound();

  // Customers can only open their own invoices; admins can open any.
  const ownOnly = req.user.role !== "admin";
  const [rows] = await pool.execute(
    `SELECT q.quotation_id AS id, q.name, q.company, q.contact_number AS phone,
            q.delivery_method AS deliveryMethod, q.delivery_address AS deliveryAddress,
            q.bus_terminal AS busTerminal, q.status, q.payment_status AS paymentStatus,
            q.item_total AS itemTotal, q.delivery_fee AS deliveryFee, q.final_total AS finalTotal,
            q.created_at AS createdAt, u.email
     FROM quotations q
     LEFT JOIN users u ON u.user_id = q.customer_id
     WHERE q.quotation_id = ?${ownOnly ? " AND q.customer_id = ?" : ""}`,
    ownOnly ? [id, req.user.id] : [id],
  );
  const quotation = rows[0];
  if (!quotation) return notFound();
  if (!invoiceStatuses.includes(quotation.status)) {
    return res.status(409).json({ message: "The invoice is ready once the quotation is approved." });
  }

  const [items] = await pool.execute(
    `SELECT item_id AS id, service_type AS serviceType, item_details AS details, quantity
     FROM quotation_items WHERE quotation_id = ? ORDER BY item_id`,
    [id],
  );
  const [history] = await pool.execute(
    `SELECT changed_at AS approvedAt FROM quotation_status_history
     WHERE quotation_id = ? AND status = 'Approved – Waiting for Payment'
     ORDER BY history_id LIMIT 1`,
    [id],
  );

  return res.json({
    invoice: {
      ...quotation,
      number: `INV-${String(quotation.id).padStart(5, "0")}`,
      date: history[0]?.approvedAt ?? quotation.createdAt,
      paid: quotation.paymentStatus === "Paid",
      items: items.map((item) => ({ ...item, details: readDetails(item.details) })),
    },
  });
}
