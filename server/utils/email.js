import nodemailer from "nodemailer";

export async function sendQuotationApprovedEmail({ to, name, totalPrice }) {
  if (!to) {
    console.log("Quotation approved, but the customer email is unavailable.");
    return;
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM;

  if (!host || !port || !user || !pass || !from) {
    console.log(
      `Email not sent (SMTP env missing). Approved quotation for ${name || "customer"}; total price: RM ${Number(totalPrice).toFixed(2)}; recipient: ${to}`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    subject: "Your SWink quotation has been approved",
    text:
      `Hello ${name || "Customer"},\n\n` +
      `Your quotation has been approved. Total Price: RM ${Number(totalPrice).toFixed(2)}.\n` +
      "Please pay the full amount before production begins.\n\nSWink",
  });
}

export async function sendQuotationRejectedEmail({
  to,
  name,
  reason,
  paymentRejected = false,
}) {
  const subject = paymentRejected
    ? "Your SWink payment receipt needs attention"
    : "Your SWink quotation request update";
  const message = paymentRejected
    ? "Your payment receipt was rejected."
    : "Your quotation request was rejected.";

  if (!to) {
    console.log(`${message} Customer email is unavailable. Remark: ${reason}`);
    return;
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM;

  if (!host || !port || !user || !pass || !from) {
    console.log(
      `Email not sent (SMTP env missing). ${message} Recipient: ${to}; remark: ${reason}`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  await transporter.sendMail({
    from,
    to,
    subject,
    text: `Hello ${name || "Customer"},\n\n${message}\nRemark: ${reason}\n\nSWink`,
  });
}

// Sends one plain-text email. Uses Mailjet's web API when its keys are set, because
// Railway blocks SMTP below its Pro plan; otherwise falls back to the SMTP_* settings.
export function isEmailConfigured() {
  const { MAILJET_API_KEY, MAILJET_SECRET_KEY, MAIL_FROM, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } =
    process.env;
  return Boolean(
    MAIL_FROM &&
      ((MAILJET_API_KEY && MAILJET_SECRET_KEY) || (SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS)),
  );
}

export async function sendEmail({ to, subject, text }) {
  const { MAILJET_API_KEY, MAILJET_SECRET_KEY, MAIL_FROM, SMTP_HOST, SMTP_USER, SMTP_PASS } =
    process.env;

  if (MAILJET_API_KEY && MAILJET_SECRET_KEY) {
    const keys = Buffer.from(`${MAILJET_API_KEY}:${MAILJET_SECRET_KEY}`).toString("base64");
    const response = await fetch("https://api.mailjet.com/v3.1/send", {
      method: "POST",
      headers: { Authorization: `Basic ${keys}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        Messages: [
          {
            From: { Email: MAIL_FROM, Name: "SWink" },
            To: [{ Email: to }],
            Subject: subject,
            TextPart: text,
          },
        ],
      }),
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.Messages?.[0]?.Status !== "success") {
      throw new Error(`Mailjet replied ${response.status}: ${JSON.stringify(result)}`);
    }
    return;
  }

  const port = Number(process.env.SMTP_PORT);
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({ from: MAIL_FROM, to, subject, text });
}
