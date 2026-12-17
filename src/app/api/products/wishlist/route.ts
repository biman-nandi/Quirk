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

    const secretToken = process.env.JWT_SECRET

    if (!secretToken) {
      return NextResponse.json(
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretToken) as { id: string }
    const userId = decoded.id

    const productId = request.nextUrl.searchParams.get('productId')

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID not found" },
        { status: 400 }
      )
    }

    let wishlist = await pool.query(`
      SELECT id
      FROM wishlists
      WHERE user_id = $1
    `, [userId])

    let wishId;

    if (wishlist.rows.length === 0) {
      wishlist = await pool.query(`
        INSERT INTO wishlists (user_id)
        VALUES ($1) 
        RETURNING id;
      `, [userId])

      wishId = wishlist.rows[0].id;

    } else {
      wishId = wishlist.rows[0].id;

      await pool.query(`
        UPDATE wishlists
        SET updated_at = NOW()
        WHERE id = $1;
      `, [wishId])
    }

    const productExist = await pool.query(`
      SELECT id
      FROM wishlist_items
      WHERE product_id = $1 AND wishlist_id = $2;
    `, [productId, wishId])

    if (productExist.rows.length > 0) {
      await pool.query(`
        DELETE FROM wishlist_items
        WHERE id = $1
      `, [productExist.rows[0].id])

      return NextResponse.json(
        { message: "Product deleted from wishlist" },
        { status: 200 }
      )
    }

    await pool.query(`
      INSERT INTO wishlist_items (wishlist_id, product_id)
      VALUES ($1, $2);
    `, [wishId, productId])

    return NextResponse.json(
      { message: "Product added to wishlist" },
      { status: 200 }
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
        { status: 400 }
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

    const wishlist = await pool.query(`
      SELECT
        p.id,
        p.categories,
        p.brand,
        p.title,
        p.thumbnail,
        p.price,
        p.original_price,
        p.discount_percentage,
        
        CASE
          WHEN ci.product_id IS NOT NULL THEN TRUE
          ELSE FALSE
        END AS is_added_to_cart
      FROM wishlists w

      JOIN wishlist_items i
        ON w.id = i.wishlist_id

      JOIN products p
        ON p.id = i.product_id
      
      LEFT JOIN carts c
        ON c.user_id = $1
      
      LEFT JOIN cart_items ci
        ON ci.cart_id = c.id
        AND ci.product_id = p.id
        
        WHERE w.user_id = $2
    `, [userId, userId])

    if (wishlist.rows.length === 0) {
      return NextResponse.json(
        {
          data: [],
          message: "Wishlist is empty"
        },
        { status: 200 }
      )
    }

    return NextResponse.json(
      {
        data: wishlist.rows,
        message: "Wishlist fetched successfully"
      },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized access' },
        { status: 401 }
      )
    }

    const secretKey = process.env.JWT_SECRET

    if (!secretKey) {
      return NextResponse.json(
        { error: 'Secret key not found' },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }

    const userId = decoded.id

    const productId = request.nextUrl.searchParams.get("productId")

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID missing" },
        { status: 400 }
      )
    }

    await pool.query(`
      DELETE FROM wishlist_items i
      USING wishlists w
      WHERE i.wishlist_id = w.id
        AND w.user_id = $1 
        AND i.product_id = $2;
    `, [userId, productId])

    return NextResponse.json(
      { message: "Product deleted successfully" },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : "Something went wrong!"
      },
      { status: 500 }
    )
  }
}