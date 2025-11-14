// Simple script to verify Gmail SMTP
import { sendMail } from "./src/utils/mailer.js";
import dotenv from "dotenv";

dotenv.config();

async function main() {
  const ok = await sendMail(
    "test@example.com",
    "SMTP Test",
    "Hello nanba, Gmail SMTP working!"
  );
  console.log("Test mail status:", ok ? "SUCCESS" : "FAILED");
}

main().catch((e) => console.error(e));


