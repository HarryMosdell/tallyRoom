import { config } from "dotenv";

config({ path: ".env.local" });

console.log("Test script started");

async function main() {
  const { sendEmail } = await import("../lib/email/index");

  console.log("About to send email");

  await sendEmail(
    "harry.mosdell1@gmail.com",
    "Tallyroom email test",
    "Success! Your Tallyroom application can now send emails using Resend."
  );

  console.log("Email sent successfully!");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});