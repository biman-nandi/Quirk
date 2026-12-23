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
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const filter = request.nextUrl.searchParams.get('filter')

    const filterQuery = filter === "Active" ? "oi.status = 'Order Placed' OR oi.status = 'Confirmed' OR oi.status = 'Processing' OR oi.status = 'Shipped' OR oi.status = 'Out for Delivery' OR oi.status = 'Return Requested' OR oi.status = 'Refund Initiated'"
      : filter === "Delivered" ? "oi.status = 'Delivered'"
        : filter === "Cancelled" ? "oi.status = 'Cancelled' OR oi.status = 'Refunded'"
          : filter === "Returned" ? "oi.status = 'Returned' OR oi.status = 'Refunded'"
            : ""

    const orders = await pool.query(`
      SELECT
        o.id AS order_id,
        oi.id AS order_item_id,
        oi.status,
        oi.updated_at,
        p.brand,
        p.title,
        oi.quantity * p.price AS total_price,
        p.thumbnail
      FROM orders o
      INNER JOIN order_items oi
        ON o.id = oi.order_id 
        ${filterQuery ? `AND (${filterQuery})` : ""}
      INNER JOIN products p
        ON p.id = oi.product_id
      WHERE user_id = $1
    `, [userId])


    return NextResponse.json(
      { data: orders.rows },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" },
      { status: 500 }
    )
  }
}