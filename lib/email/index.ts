import { Resend } from "resend";

export async function sendEmail(
  to: string,
  subject: string,
  body: string
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing from environment variables");
  }

  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from: "Tallyroom <onboarding@resend.dev>",
    to,
    subject,
    text: body,
  });

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
}