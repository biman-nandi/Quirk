import { pool } from "@/dbConfig/db";
import { sendEmail } from "@/helpers/sendEmail";
import { sendMessage } from "@/helpers/sendMessage";
import { NextRequest, NextResponse } from "next/server";
import { randomInt } from 'node:crypto'

function generateOtp() {
  return randomInt(100000, 1000000).toString()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = body.email?.trim().toLowerCase()
    const mobile = body.mobile?.trim()

    if (!email && !mobile) {
      return NextResponse.json(
        { error: "Email ID or Mobile Number is required" },
        { status: 400 }
      )
    }

    const identifier = email ? "email" : "mobile"
    const value = email || mobile

    const randomOtp = generateOtp()
    const randomOtpExpiry = new Date(Date.now() + 5 * 60 * 1000)



    const query = identifier === "email"
      ? `
        INSERT INTO otps (email, verification_code, expires_at)
        VALUES ($1, $2, $3)
        ON CONFLICT (LOWER(email))
        WHERE email IS NOT NULL
        DO UPDATE SET
          verification_code = EXCLUDED.verification_code,
          expires_at = EXCLUDED.expires_at,
          created_at = NOW();
      `: `
        INSERT INTO otps (mobile, verification_code, expires_at)
        VALUES ($1, $2, $3)
        ON CONFLICT (mobile)
        WHERE mobile IS NOT NULL
        DO UPDATE SET
          verification_code = EXCLUDED.verification_code,
          expires_at = EXCLUDED.expires_at,
          created_at = NOW();
      `
      
    await pool.query(query, [value, randomOtp, randomOtpExpiry])



    if (email) {
      const result = await sendEmail(email, randomOtp);

      if (!result.success) {
        return NextResponse.json(
          {error: result.error},
          {status: 500}
        )
      }

    } else {
      await sendMessage(mobile, randomOtp)
    }

    return NextResponse.json(
      { message: `Your OTP sent to your provided ${email ? "Email ID" : "Mobile Number"}` },
      { status: 200 }
    )

  } catch (error: any) {
    console.error("Send OTP Error:", error);

    return NextResponse.json(
      { error: "Unable to send OTP. Please try again later." },
      { status: 500 }
    );
  }
}