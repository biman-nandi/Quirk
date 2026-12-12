import { pool } from "@/dbConfig/db"
import { NextResponse } from "next/server"

export async function GET() {
  try {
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
        COUNT(r.user_id) AS rating_count 
      FROM products p
      LEFT JOIN reviews r
        ON p.id = r.product_id
      GROUP BY p.id;
    `)

    if (!products) {
      return NextResponse.json(
        { error: "No products found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { data: products.rows },
      { status: 200 }
    )

  } catch (error: any) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    )
  }
}