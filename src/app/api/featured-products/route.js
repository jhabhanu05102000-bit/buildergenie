import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

// Use singleton pattern to avoid multiple instances
const globalForPrisma = globalThis;

const prisma =
	globalForPrisma.prisma ||
	new PrismaClient({
		log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
	});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// GET - Fetch all featured products
export async function GET() {
	try {
		const featuredProducts = await prisma.featuredProduct.findMany({
			include: {
				product: {
					include: {
						category: true,
						subcategory: true,
					},
				},
			},
			orderBy: {
				displayOrder: "asc",
			},
		});

		return NextResponse.json({
			success: true,
			featuredProducts,
		});
	} catch (error) {
		console.error("Error fetching featured products:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to fetch featured products",
				message: error.message,
			},
			{ status: 500 }
		);
	}
}

// POST - Add a product to featured products
export async function POST(request) {
	try {
		const body = await request.json();
		const { productId, displayOrder, isPremium, collection } = body;

		if (!productId) {
			return NextResponse.json(
				{
					success: false,
					error: "Product ID is required",
				},
				{ status: 400 }
			);
		}

		// Check if product already exists in featured products
		const existing = await prisma.featuredProduct.findUnique({
			where: { productId },
		});

		if (existing) {
			return NextResponse.json(
				{
					success: false,
					error: "Product is already featured",
				},
				{ status: 400 }
			);
		}

		const featuredProduct = await prisma.featuredProduct.create({
			data: {
				productId,
				displayOrder: displayOrder || 0,
				isPremium: isPremium || false,
				collection: collection || null,
			},
			include: {
				product: {
					include: {
						category: true,
						subcategory: true,
					},
				},
			},
		});

		return NextResponse.json({
			success: true,
			featuredProduct,
		});
	} catch (error) {
		console.error("Error creating featured product:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to create featured product",
				message: error.message,
			},
			{ status: 500 }
		);
	}
}
