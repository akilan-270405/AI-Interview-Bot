import nodemailer from "nodemailer";

let transporter = null;

function getEmailConfig() {
  // Support both SMTP_* and EMAIL_* env prefixes
  const host = process.env.EMAIL_HOST || process.env.SMTP_HOST || "smtp.gmail.com";
  const portRaw = process.env.EMAIL_PORT || process.env.SMTP_PORT || "587";
  const port = Number(portRaw);
  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  const pass = process.env.EMAIL_PASS || process.env.SMTP_PASS;
  const secureEnv = process.env.EMAIL_SECURE ?? process.env.SMTP_SECURE;
  const secure = typeof secureEnv !== "undefined" ? String(secureEnv).toLowerCase() === "true" : port === 465;
  const from = process.env.MAIL_FROM || user || "no-reply@example.com";
  return { host, port, user, pass, secure, from };
}

export function initEmail() {
  if (transporter) return transporter;
  const { host, port, user, pass, secure } = getEmailConfig();
  transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });
  return transporter;
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function sendEmail({ to, subject, html, text, retries = 2, delayMs = 600 }) {
  const tx = initEmail();
  const { from } = getEmailConfig();

  let attempt = 0;
  let lastError = null;
  while (attempt <= retries) {
    try {
      await tx.sendMail({ from, to, subject, html, text });
      return true;
    } catch (err) {
      lastError = err;
      const canRetry = attempt < retries;
      console.warn(
        `[email] Attempt ${attempt + 1} failed${canRetry ? ", retrying" : ""}:`,
        err?.message || err
      );
      attempt += 1;
      if (canRetry) await delay(delayMs * attempt); // simple backoff
    }
  }

  // Fallback: log a safe summary so admins can manually share details
  console.warn("[email] All attempts failed. Fallback to console log.");
  console.log("================= EMAIL Fallback =================");
  console.log("To:", to);
  console.log("Subject:", subject);
  if (text) console.log("Text:", text);
  if (html) console.log("HTML:", html);
  console.log("==================================================");

  const safe = new Error(`Email send failed: ${lastError?.message || 'Unknown error'}`);
  safe.cause = lastError;
  throw safe;
}

