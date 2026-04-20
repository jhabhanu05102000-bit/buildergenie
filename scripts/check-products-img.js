const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function checkProducts() {
	const products = await prisma.product.findMany({
		include: {
			category: true,
			subcategory: true
		}
	});
	console.log(JSON.stringify(products.map(p => ({
		name: p.name,
		img: p.imageUrl,
		category: p.category?.name,
		subcategory: p.subcategory?.name
	})), null, 2));
}

checkProducts()
	.catch(e => console.error(e))
	.finally(() => prisma.$disconnect());
