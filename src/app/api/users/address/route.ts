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

    const name = body.name?.trim()
    const mobile = body.mobile?.trim()
    const pincode = body.pincode?.trim()
    const state = body.state?.trim()
    const addressLine1 = body.address_line1?.trim()
    const addressLine2 = body.address_line2?.trim()
    const city = body.city?.trim()
    const label = body.label?.trim().toLowerCase()

    if (
      [
        label,
        name,
        addressLine1,
        addressLine2,
        city,
        pincode,
        state,
        mobile
      ].some(field => !field || field === "")
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    let existingAddress = await pool.query(`
      SELECT id
      FROM address
      WHERE user_id = $1
    `, [userId])

    let addressId;

    if (existingAddress.rows.length === 0) {
      existingAddress = await pool.query(`
        INSER INTO address (user_id)
        VALUES ($1)
        RETURNING id;
      `, [userId])

      addressId = existingAddress.rows[0].id
    } else {
      addressId = existingAddress.rows[0].id
    }

    await pool.query(`
      INSERT INTO address_items (
        label,
        name,
        address_line1,
        address_line2,
        city,
        pincode,
        state,
        mobile,
        address_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [label, name, addressLine1, addressLine2, city, pincode, state, mobile, addressId])

    return NextResponse.json(
      { message: "Address created successfully" },
      { status: 201 }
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
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const address = await pool.query(`
      SELECT *
      FROM address a
      LEFT JOIN address_items ai
        ON ai.address_id = a.id
      WHERE a.user_id = $1
      ORDER BY ai.id
    `, [userId])

    if (address.rows.length === 0) {
      return NextResponse.json(
        { error: "No addresses found" },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { data: address.rows },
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

    const id = request.nextUrl.searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: "Address ID not found" },
        { status: 404 }
      )
    }

    const address = await pool.query(`
      SELECT id
      FROM address
      WHERE user_id = $1
    `, [userId])

    if (address.rows.length === 0) {
      return NextResponse.json(
        { error: "No addresses found" },
        { status: 404 }
      )
    }

    const addressId = address.rows[0].id

    const numberOfAddressItem = await pool.query(`
      SELECT COUNT(id) AS item_number
      FROM address_items
      WHERE address_id = $1
    `, [addressId])

    const addressItem = await pool.query(`
      SELECT *
      FROM address_items
      WHERE id = $1 
        AND address_id = $2
    `, [id, addressId])

    if (addressItem.rows.length === 0) {
      return NextResponse.json(
        { error: "Product Item ID not found" },
        { status: 404 }
      )
    }


    if (numberOfAddressItem.rows[0].item_number <= 1) {
      return NextResponse.json(
        { error: "Minimum one address is required" },
        { status: 400 }
      )
    }

    await pool.query(`
      DELETE FROM address_items
      WHERE id = $1 
        AND address_id = $2
      RETURNING id
    `, [id, addressId])



    return NextResponse.json(
      { message: "Address item deleted successfully" },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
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
    const id = body.id

    if (!id) {
      return NextResponse.json(
        { error: "Address ID not found" },
        { status: 404 }
      )
    }


    const name = body.name?.trim()
    const mobile = body.mobile?.trim()
    const pincode = body.pincode?.trim()
    const state = body.state?.trim()
    const addressLine1 = body.address_line1?.trim()
    const addressLine2 = body.address_line2?.trim()
    const city = body.city?.trim()
    const label = body.label?.trim().toLowerCase()

    if (
      [
        label,
        name,
        addressLine1,
        addressLine2,
        city,
        pincode,
        state,
        mobile
      ].some(field => !field || field === "")
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    const address = await pool.query(`
      SELECT id
      FROM address
      WHERE user_id = $1
    `, [userId])

    if (address.rows.length === 0) {
      return NextResponse.json(
        { error: "No addresses found" },
        { status: 404 }
      )
    }

    const addressId = address.rows[0].id

    const addressItem = await pool.query(`
      SELECT *
      FROM address_items
      WHERE id = $1 
        AND address_id = $2
    `, [id, addressId])

    if (addressItem.rows.length === 0) {
      return NextResponse.json(
        { error: "Product Item ID not found" },
        { status: 404 }
      )
    }


    await pool.query(`
      UPDATE address_items
      SET label = $1,
        name = $2,
        mobile = $3,
        pincode = $4,
        state = $5,
        address_line1 = $6,
        address_line2 = $7,
        city = $8
      WHERE id = $9 AND address_id = $10;
    `, [label, name, mobile, pincode, state, addressLine1, addressLine2, city, id, addressId])



    return NextResponse.json(
      { message: "Address item updated successfully" },
      { status: 200 }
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
        { error: "Secret key not found" },
        { status: 400 }
      )
    }

    const decoded = jwt.verify(token, secretKey) as { id: string }
    const userId = decoded.id

    const id = request.nextUrl.searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: "Address ID not found" },
        { status: 404 }
      )
    }

    const address = await pool.query(`
      SELECT id
      FROM address
      WHERE user_id = $1
    `, [userId])

    if (address.rows.length === 0) {
      return NextResponse.json(
        { error: "No addresses found" },
        { status: 404 }
      )
    }

    const addressId = address.rows[0].id

    await pool.query(`
      UPDATE address_items
      SET is_default = FALSE
      WHERE address_id = $1 AND is_default = TRUE;
    `, [addressId])

    await pool.query(`
      UPDATE address_items
      SET is_default = TRUE
      WHERE address_id = $1 AND id = $2;
    `, [addressId, id])

    return NextResponse.json(
      { message: "Address item deleted successfully" },
      { status: 200 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Something went wrong!" },
      { status: 500 }
    )
  }
}