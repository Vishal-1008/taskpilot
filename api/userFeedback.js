import { readFileSync } from "node:fs";
import { join } from "node:path";
import nodemailer from "nodemailer";

// The same limits are on the feedback form
const MAX_TITLE = 200;
const MAX_MESSAGE = 5000;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const title = cleanText(req.body?.title);
  const message = cleanText(req.body?.message);

  if (!title || !message || title.length > MAX_TITLE || message.length > MAX_MESSAGE) {
    return res.status(400).json({ error: "Subject or description is missing or too long" });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
      },
    });
    const logo = readLogo();

    await transporter.sendMail({
      from: { name: "Taskpilot", address: process.env.EMAIL },
      to: process.env.EMAIL,
      subject: `Taskpilot feedback: ${title}`,
      text: `${title}\n\n${message}\n\nSent anonymously from Taskpilot's feedback form`,
      html: feedbackEmail(title, message, logo !== null),
      // Sent along with the email, and shown by the "cid:logo" image
      attachments: logo ? [{ filename: "taskpilot.png", content: logo, cid: "logo", contentDisposition: "inline" }] : [],
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Feedback email failed:", error);
    return res.status(500).json({ error: "Email failed" });
  }
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

/** The app's logo as PNG, as Gmail doesn't show SVG. Without it the email is still sent */
function readLogo() {
  try {
    return readFileSync(join(process.cwd(), "src/assets/icon-180.png"));
  } catch (error) {
    console.error("Feedback email without logo:", error);
    return null;
  }
}

/** Shows what the user typed as plain text, so it can't add links, images or other HTML to the email */
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

/** Email apps need styles on each element and tables for columns. The colours are the ones in src/styles.css */
function feedbackEmail(title, message, hasLogo) {
  const logo = hasLogo
    ? `<td style="padding-right: 8px;"><img src="cid:logo" width="32" height="32" alt="" style="display: block; border-radius: 50%; background: #ffffff;"></td>`
    : "";

  return `
  <div style="max-width: 560px; margin: 0 auto; font-family: Poppins, Arial, sans-serif; border: 1px solid #dddddd; border-radius: 16px; overflow: hidden;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background: #111111;">
      <tr>
        <td style="padding: 16px 24px;">
          <table role="presentation" cellpadding="0" cellspacing="0">
            <tr>
              ${logo}
              <td style="color: #ffffff; font-size: 17px; font-weight: 600;">taskpilot</td>
            </tr>
          </table>
        </td>
        <td align="right" style="padding: 16px 24px;">
          <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; background: #1f2417; color: #89ac46; font-size: 12px; font-weight: 600;">Feedback</span>
        </td>
      </tr>
    </table>
    <div style="padding: 24px; background: #ffffff; color: #222222; overflow-wrap: anywhere;">
      <h2 style="margin: 0 0 12px; font-size: 18px; font-weight: 600;">${escapeHtml(title)}</h2>
      <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
    <p style="margin: 0; padding: 12px 24px; background: #ffffff; border-top: 1px solid #dddddd; color: #777777; font-size: 12px;">
      Sent anonymously from Taskpilot's feedback form
    </p>
  </div>`;
}
