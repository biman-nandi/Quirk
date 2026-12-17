import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'
import { pool } from "@/dbConfig/db";


export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 }
      )
    }

    const secretKey = process.env.JWT_SECRET

    if (!secretKey) {
      return NextResponse.json(
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const body = await request.json()

    const fullName = body.fullName?.trim()
    const email = body.email?.trim().toLowerCase()
    const mobile = body.mobile?.trim()
    const gender = body.gender?.trim().toLowerCase()

    if (
      [
        fullName,
        email,
        mobile,
        gender
      ].some(field => !field || field.trim() === "")) {
      return NextResponse.json(
        { error: "Fullname, Phone, Email and Gender are required" },
        { status: 400 }
      )
    }

    if (!/^\d{10}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Enter a valid 10-digit mobile number" },
        { status: 400 }
      )
    }

    if (!["male", "female", "others"].includes(gender)) {
      return NextResponse.json(
        { error: "Gender can only be male, female and others" },
        { status: 400 }
      )
    }

    const existingUser = await pool.query(`
      SELECT email, mobile, is_email_verified, is_mobile_verified
      FROM users
      WHERE id = $1
    `, [userId])

    if (existingUser.rows.length === 0) {
      return NextResponse.json(
        { error: "User doesn't exists" },
        { status: 400 }
      )
    }

    const currentUser = existingUser.rows[0]

    if (currentUser.is_email_verified && currentUser.email !== email) {
      return NextResponse.json(
        { error: "Verified email cannot be changed" },
        { status: 400 }
      )
    }

    if (currentUser.is_mobile_verified && currentUser.mobile !== mobile) {
      return NextResponse.json(
        { error: "Verified mobile cannot be changed" },
        { status: 400 }
      )
    }

    const user = await pool.query(`
      UPDATE users
      SET 
        full_name = $1,
        email = $2,
        mobile = $3,
        gender = $4,
        updated_at = NOW()
      WHERE id = $5
      RETURNING id;
    `, [fullName, email, mobile, gender, userId])

    if (user.rows.length === 0) {
      return NextResponse.json(
        { error: "User not found, login again!" },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        data: user.rows[0],
        message: "Profile fetched successfully"
      },
      {
        status: 200
      }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" },
      { status: 500 }
    )
  }
}


export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized access" },
        { status: 401 }
      )
    }

    const secretKey = process.env.JWT_SECRET

    if (!secretKey) {
      return NextResponse.json(
        { error: "Ssecret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }

    const userId = decoded.id

    const userInfo = await pool.query(`
      SELECT 
        id,
        avatar,
        full_name,
        email,
        mobile,
        is_email_verified,
        is_mobile_verified,
        gender
      FROM users
      WHERE id = $1
    `, [userId])

    if (userInfo.rows.length === 0) {
      return NextResponse.json(
        { error: "User not found! please login first" },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        data: userInfo.rows[0],
        message: "User information fetched successfully"
      },
      {
        status: 200
      }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" }
    )
  }
}