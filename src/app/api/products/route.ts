import { pool } from "@/dbConfig/db";
import { NextRequest, NextResponse } from "next/server";
import jwt from 'jsonwebtoken'

function trimArrItems(array: string[]) {
  if (!Array.isArray(array)) return []
  return array
    .filter((item): item is string => typeof item === "string")
    .map(item => item.trim())
    .filter(Boolean)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const title = body.title?.trim()
    const description = body.description?.trim()
    const brand = body.brand?.trim()
    const price = body.price
    const originalPrice = body.original_price
    const thumbnail = body.thumbnail?.trim()
    const shippingInfo = body.shipping_information?.trim()
    const codAvailable = body.cod_available?.trim()
    const returnPolicy = body.return_policy?.trim()
    const images = trimArrItems(body.images)
    const categories = trimArrItems(body.categories)
    const highlights = trimArrItems(body.highlights)
    const specifications = body.specifications

    if ([title, description, brand, thumbnail, shippingInfo, codAvailable, returnPolicy].some(field => !field)) {
      return NextResponse.json(
        { error: "Please enter all the fields properly" },
        { status: 400 }
      )
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 })
    }

    if (!Number.isFinite(originalPrice) || originalPrice < price) {
      return NextResponse.json({ error: "Invalid original price" }, { status: 400 })
    }

    if (images.length < 2) {
      return NextResponse.json(
        { error: "Minimum of 2 images are required" },
        { status: 400 }
      )
    }

    if (categories.length === 0) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      )
    }

    if (highlights.length === 0) {
      return NextResponse.json(
        { error: "Product highlights is required" },
        { status: 400 }
      )
    }

    if (specifications.length === 0) {
      return NextResponse.json(
        { error: "Product specifications is required" },
        { status: 400 }
      )
    }


    const products = await pool.query(`
      INSERT INTO products (
        title,
        description,
        brand,
        price,
        original_price,
        thumbnail,
        shipping_information,
        cod_available,
        return_policy,
        images,
        categories,
        highlights,
        specifications
      )
      VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) 
      RETURNING id;
    `, [title, description, brand, price, originalPrice, thumbnail, shippingInfo, codAvailable, returnPolicy, images, categories, highlights, JSON.stringify(specifications)])

    return NextResponse.json(
      {
        data: products.rows[0],
        message: "Product added successfully"
      },
      { status: 201 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong" },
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
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const productId = request.nextUrl.searchParams.get("id")

    if (!productId) {
      return NextResponse.json(
        { error: "Product Id not present" },
        { status: 400 }
      )
    }

    const product = await pool.query(`
      SELECT 
        p.id,
        p.title, 
        p.description,
        p.brand, 
        p.images,
        p.price, 
        p.original_price, 
        p.discount_percentage,
        p.shipping_information,
        p.cod_available,
        p.return_policy,
        p.highlights,
        p.specifications,

        ROUND(AVG(r.rating)::numeric, 1) AS rating_average, 
        COUNT(r.user_id) AS rating_count,
        COUNT(r.review_comment) AS review_count,

        CASE
          WHEN wi.product_id IS NOT NULL THEN TRUE
          ELSE FALSE
        END AS is_wishlisted,

        CASE
          WHEN ci.product_id IS NOT NULL THEN TRUE
          ELSE FALSE
        END AS is_added_to_cart

      FROM products p

      LEFT JOIN reviews r
        ON p.id = r.product_id
      
      LEFT JOIN wishlists w
        ON w.user_id = $1
      
      LEFT JOIN wishlist_items wi
        ON wi.wishlist_id = w.id
        AND wi.product_id = p.id
      
      LEFT JOIN carts c
        ON c.user_id = $2
      
      LEFT JOIN cart_items ci
        ON ci.cart_id = c.id
        AND ci.product_id = p.id

      WHERE p.id = $3
      GROUP BY p.id, wi.product_id, ci.product_id;
    `, [userId, userId, productId])

    const reviews = await pool.query(`
      SELECT 
        r.rating, 
        r.review_comment,
        u.full_name,
        u.email,
        u.created_at
      FROM reviews r
      LEFT JOIN users u
        ON r.user_id = u.id
      WHERE product_id = $1
    `, [productId])

    const formattedReviwes = reviews
      .rows.map(r => ({ rating: r.rating, comment: r.review_comment, fullName: r.full_name, email: r.email, date: r.created_at }))
      .filter(Boolean)

    if (product.rows.length === 0) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      )
    }

    const completeProductInfo = { ...product.rows[0], reviews: formattedReviwes }

    return NextResponse.json(
      { data: completeProductInfo },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong" },
      { status: 500 }
    )
  }
}