const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");

const prisma = new PrismaClient();

const PUBLIC_DIR = path.join(__dirname, "../public");

async function updateImage(model, id, imageUrl, type, categoryImageUrl = null) {
	if (!imageUrl || !imageUrl.includes("s3.ap-south-1.amazonaws.com")) return;

	const baseName = path.basename(imageUrl, path.extname(imageUrl));
	const possiblePaths = [
		`/images/${type}/${baseName}.png`,
		`/images/${type}/${baseName}.webp`,
		`/images/${type}/${baseName}.jpg`,
		`/images/${type}/${baseName}.jpeg`,
		`/images/categories/${baseName}.png`,
		`/images/categories/${baseName}.webp`
	];

	// Add partial name matches if needed (e.g. "interior-paint" -> "painting.png")
	if (baseName.includes('paint')) possiblePaths.push('/images/categories/painting.png');
	if (baseName.includes('ceiling')) possiblePaths.push('/images/categories/false-ceiling.png');
	if (baseName.includes('tile') || baseName.includes('floor')) possiblePaths.push('/images/categories/flooring.png');
	if (baseName.includes('kitchen')) possiblePaths.push('/images/categories/kitchen.png');
	if (baseName.includes('bath')) possiblePaths.push('/images/categories/bathroom.png');

	// If a category image is provided, use it as a last resort
	if (categoryImageUrl) possiblePaths.push(categoryImageUrl);

	for (const localPath of possiblePaths) {
		const fullPath = path.join(PUBLIC_DIR, localPath);
		if (fs.existsSync(fullPath)) {
			console.log(`Updating ${model} ${id}: ${imageUrl} -> ${localPath}`);
			await prisma[model.toLowerCase()].update({
				where: { id },
				data: { imageUrl: localPath }
			});
			return true;
		}
	}

	console.log(`No local image found for ${model} ${id} (${imageUrl})`);
	return false;
}

async function fixImages() {
	console.log("Starting to fix image paths...");

	// Fix Categories
	const categories = await prisma.category.findMany();
	const catMap = {};
	for (const cat of categories) {
		await updateImage("Category", cat.id, cat.imageUrl, "categories");
		catMap[cat.id] = (await prisma.category.findUnique({ where: { id: cat.id } })).imageUrl;
	}

	// Fix Subcategories
	const subcategories = await prisma.subcategory.findMany();
	for (const sub of subcategories) {
		await updateImage("Subcategory", sub.id, sub.imageUrl, "subcategories", catMap[sub.categoryId]);
	}

	// Fix Products
	const products = await prisma.product.findMany();
	for (const prod of products) {
		await updateImage("Product", prod.id, prod.imageUrl, "products", catMap[prod.categoryId]);
	}

	console.log("Finished fixing image paths.");
}

fixImages()
	.catch((e) => {
		console.error("Error fixing images:", e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
