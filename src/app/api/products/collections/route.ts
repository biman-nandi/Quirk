import { pool } from "@/dbConfig/db"
import { NextRequest, NextResponse } from "next/server"
import jwt from 'jsonwebtoken'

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

    const products = await pool.query(`
      SELECT 
        p.id, 
        p.title, 
        p.price, 
        p.original_price, 
        p.brand, 
        p.categories, 
        p.thumbnail,
        p.discount_percentage,

        ROUND(AVG(r.rating)::numeric, 1) AS rating_average, 
        COUNT(r.user_id) AS rating_count,

        CASE
          WHEN wi.product_id IS NOT NULL THEN TRUE
          ELSE FALSE
        END AS is_wishlisted

      FROM products p

      LEFT JOIN reviews r
        ON p.id = r.product_id
      
      LEFT JOIN wishlists w
        ON w.user_id = $1

      LEFT JOIN wishlist_items wi
        ON wi.wishlist_id = w.id
        AND wi.product_id = p.id
        
      GROUP BY p.id, wi.product_id;
    `, [userId])

    if (products.rows.length === 0) {
      return NextResponse.json(
        {
          data: [],
          message: "No products found"
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        data: products.rows,
        message: "Products fetched successfully"
      },
      { status: 200 }
    )

  } catch (error: any) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    )
  }
}