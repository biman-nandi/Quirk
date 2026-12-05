import { pool } from "@/dbConfig/db";
import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const email = body.email?.trim().toLowerCase()
    const mobile = body.mobile?.trim()
    const verificationCode = body.verificationCode?.trim()

    if (!email && !mobile) {
      return NextResponse.json(
        { error: "Email ID or Mobile Number is required" },
        { status: 400 }
      )
    }

    if (!verificationCode) {
      return NextResponse.json(
        { error: "Please enter your OTP" },
        { status: 400 }
      )
    }

    const identifier = email ? "email" : "mobile"
    const value = email || mobile

    const otp = await pool.query(`
      SELECT *
      FROM otps
      WHERE ${identifier === "email" ? "LOWER(email)" : "mobile"} = $1 AND verification_code = $2 AND expires_at > NOW();
    `, [value, verificationCode])

    if (otp.rows.length === 0) {
      return NextResponse.json(
        { error: "Entered a wrong OTP or may expired" },
        { status: 400 }
      )
    }

    let user = await pool.query(`
      SELECT *
      FROM users
      WHERE ${identifier === "email" ? "LOWER(email)" : "mobile"} = $1;
    `, [value])

    if (user.rows.length === 0) {
      user = await pool.query(`
        INSERT INTO users (
        ${identifier}, ${identifier === "email" ? "is_email_verified" : "is_mobile_verified"}
        ) VALUES ($1, TRUE) RETURNING *;
      `, [value])
    } else {
      user = await pool.query(`
        UPDATE users
        SET ${identifier === "email" ? "is_email_verified" : "is_mobile_verified"} = TRUE
        WHERE ${identifier === "email" ? "LOWER(email)" : "mobile"} = $1
        RETURNING *;
      `, [value])
    }


    await pool.query(`
      DELETE FROM otps
      WHERE ${identifier === "email" ? "LOWER(email)" : "mobile"} = $1
      AND verification_code = $2;
    `, [value, verificationCode])

    const jwtToken = jwt.sign(
      {
        id: user.rows[0].id
      },
      process.env.JWT_SECRET!,
      {
        expiresIn: '7d'
      }
    )


    const response = NextResponse.json(
      {
        message: "Login successful",
        data: {
          id: user.rows[0].id,
          email: user.rows[0].email,
          mobile: user.rows[0].mobile,
          fullName: user.rows[0].full_name
        }
      },
      { status: 200 }
    )

    response.cookies.set('session_token', jwtToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Something went wrong during otp verification" },
      { status: 500 }
    )
  }
}