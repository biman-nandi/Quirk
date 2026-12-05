import { transporter } from "@/lib/mail";
import { verifyEmailMailgenContent } from "./mailgenContents";

export async function sendEmail(email: string, otp: string) {
  const mail = {
    from: `"Quirk Team" <bimannandib@gmail.com>`,
    to: email,
    subject: "Verify your Email",
    text: "Your Quirk verification OTP is ${otp}. It is valid for 5 minutes.",
    html: verifyEmailMailgenContent(otp)
  }

  try {
    const info = await transporter.sendMail(mail)

    return {
      success: true,
      messageId: info.messageId
    }

  } catch (error) {
    console.error("Email sending failed", error)

    return {
      success: false,
      error: "Failed to send verification email"
    }
  }
}