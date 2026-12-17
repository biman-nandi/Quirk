import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'
import { pool } from "@/dbConfig/db";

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
        { error: "Secrete key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const cartItems = await pool.query(`
      SELECT 
        COALESCE(SUM(i.quantity), 0)::int AS cart_items
      FROM carts c
      LEFT JOIN cart_items i
        ON i.cart_id = c.id
      WHERE c.user_id = $1
    `, [userId])

    return NextResponse.json(
      {
        data: cartItems.rows[0],
        message: "Cart count fetched successfully"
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