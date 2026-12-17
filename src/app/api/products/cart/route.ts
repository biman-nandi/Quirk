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
        { error: "Secrete key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const productId = request.nextUrl.searchParams.get("id")

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      )
    }

    let cart = await pool.query(`
      SELECT id
      FROM carts
      WHERE user_id = $1;
    `, [userId])
    let cartId;

    if (cart.rows.length === 0) {
      cart = await pool.query(`
        INSERT INTO carts (user_id)
        VALUES ($1) RETURNING id;
      `, [userId])

      cartId = cart.rows[0].id
    } else {
      cartId = cart.rows[0].id
    }

    await pool.query(`
      INSERT INTO cart_items (cart_id, product_id)
      VALUES ($1, $2)
      ON CONFLICT (cart_id, product_id)
      DO NOTHING;
    `, [cartId, productId])

    return NextResponse.json(
      {
        message: "Product added to your cart"
      },
      {
        status: 201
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
        { error: "Secrete key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const cart = await pool.query(`
      SELECT 
        p.id,
        p.thumbnail,
        p.title,
        p.price,
        p.original_price,
        p.discount_percentage,
        i.quantity,

        (i.quantity * p.price) AS item_total,
        SUM(i.quantity) OVER() AS cart_items,
        SUM(i.quantity * p.price) OVER() AS total_checkout_price
        
      FROM carts c

      JOIN cart_items i
        ON i.cart_id = c.id

      JOIN products p
        ON i.product_id = p.id
      WHERE c.user_id = $1
    `, [userId])

    if (cart.rows.length === 0) {
      return NextResponse.json(
        {
          data: [],
          summary: {
            cart_items: 0,
            total_checkout_price: 0
          },
          message: "Your cart is empty"
        },
        {
          status: 200
        }
      )
    }

    return NextResponse.json(
      {
        data: cart.rows.map(({ cart_items, total_checkout_price, ...item }) => item),
        summary: {
          cart_items: cart.rows[0].cart_items,
          total_checkout_price: cart.rows[0].total_checkout_price
        },
        message: "Cart products fetched successfully"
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

export async function DELETE(request: NextRequest) {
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

    const productId = request.nextUrl.searchParams.get('id')

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID not found" },
        { status: 400 }
      )
    }

    const cart = await pool.query(`
      SELECT id
      FROM carts
      WHERE user_id = $1
    `, [userId])

    if (cart.rows.length === 0) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      )
    }

    const updatedProducts = await pool.query(`
      DELETE FROM cart_items
      WHERE cart_id = $1 
        AND product_id = $2
      RETURNING id;
    `, [cart.rows[0].id, productId])

    if (updatedProducts.rows.length === 0) {
      return NextResponse.json(
        { error: "Product not found in cart" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        message: "Product deleted successfully from your cart"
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

export async function PATCH(request: NextRequest) {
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

    const productId = request.nextUrl.searchParams.get('id')
    const action = request.nextUrl.searchParams.get('action')

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID not found" },
        { status: 400 }
      )
    }

    if (!action) {
      return NextResponse.json(
        { error: "Action not found" },
        { status: 400 }
      )
    }

    const option = action === "increase" ? "+" : action === "decrease" ? "-" : null

    if (!option) {
      return NextResponse.json(
        { error: "Invalid option" },
        { status: 400 }
      )
    }

    const cart = await pool.query(`
      SELECT id
      FROM carts
      WHERE user_id = $1
    `, [userId])

    if (cart.rows.length === 0) {
      return NextResponse.json(
        { error: "Cart not found" },
        { status: 404 }
      )
    }

    const updatedProducts = await pool.query(`
      UPDATE cart_items
      SET quantity = quantity ${option} 1
      WHERE cart_id = $1 
        AND product_id = $2
        ${action === "decrease" ? "AND quantity > 1" : ""}
      RETURNING id;
    `, [cart.rows[0].id, productId])

    if (updatedProducts.rows.length === 0) {
      return NextResponse.json(
        {
          error: action === "decrease"
            ? "Product not found or quantity is already 1"
            : "Product not found in cart"
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        message: `Product quantity ${action === "increase" ? "increased" : "decreased"} successfully from your cart`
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