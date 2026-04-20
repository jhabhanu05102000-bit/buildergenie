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

// GET - Fetch a single featured product
export async function GET(request, { params }) {
	try {
		const { id } = params;

		const featuredProduct = await prisma.featuredProduct.findUnique({
			where: { id },
			include: {
				product: {
					include: {
						category: true,
						subcategory: true,
					},
				},
			},
		});

		if (!featuredProduct) {
			return NextResponse.json(
				{
					success: false,
					error: "Featured product not found",
				},
				{ status: 404 }
			);
		}

		return NextResponse.json({
			success: true,
			featuredProduct,
		});
	} catch (error) {
		console.error("Error fetching featured product:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to fetch featured product",
				message: error.message,
			},
			{ status: 500 }
		);
	}
}

// PUT - Update a featured product
export async function PUT(request, { params }) {
	try {
		const { id } = params;
		const body = await request.json();
		const { displayOrder, isPremium, collection } = body;

		const featuredProduct = await prisma.featuredProduct.update({
			where: { id },
			data: {
				...(displayOrder !== undefined && { displayOrder }),
				...(isPremium !== undefined && { isPremium }),
				...(collection !== undefined && { collection }),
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
		console.error("Error updating featured product:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to update featured product",
				message: error.message,
			},
			{ status: 500 }
		);
	}
}

// DELETE - Remove a product from featured products
export async function DELETE(request, { params }) {
	try {
		const { id } = params;

		await prisma.featuredProduct.delete({
			where: { id },
		});

		return NextResponse.json({
			success: true,
			message: "Featured product removed successfully",
		});
	} catch (error) {
		console.error("Error deleting featured product:", error);
		return NextResponse.json(
			{
				success: false,
				error: "Failed to delete featured product",
				message: error.message,
			},
			{ status: 500 }
		);
	}
}
