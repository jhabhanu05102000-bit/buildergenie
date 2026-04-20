// Import the centralized database utility
let prisma = null;

const getPrisma = async () => {
  if (!prisma) {
    // Dynamic import to prevent build-time execution
    const { default: prismaClient } = await import('@/lib/database');
    prisma = prismaClient;
  }
  return prisma;
};

export async function getAllAddons() {
	try {
		const client = await getPrisma();
		return await client.addon.findMany({
			select: {
				id: true,
				name: true,
				description: true,
				imageUrl: true,
				categoryId: true,
				status: true,
				category: {
					select: {
						id: true,
						name: true,
					},
				},
			},
			orderBy: {
				name: "asc",
			},
		});
	} catch (error) {
		console.error("Error in getAllAddons:", error);
		throw error;
	}
}

export async function getAddonsByCategory(categoryId) {
	try {
		const client = await getPrisma();
		return await client.addon.findMany({
			where: {
				categoryId: categoryId,
			},
			select: {
				id: true,
				name: true,
				description: true,
				imageUrl: true,
				categoryId: true,
				status: true,
				category: {
					select: {
						id: true,
						name: true,
					},
				},
			},
			orderBy: {
				name: "asc",
			},
		});
	} catch (error) {
		console.error("Error in getAddonsByCategory:", error);
		throw error;
	}
}

export async function createAddon(data) {
	try {
		const client = await getPrisma();
		return await client.addon.create({
			data: {
				name: data.name,
				description: data.description,
				imageUrl: data.imageUrl,
				categoryId: data.categoryId,
				status: data.status ?? true,
			},
			include: {
				category: {
					select: {
						name: true,
					},
				},
			},
		});
	} catch (error) {
		console.error("Error in createAddon:", error);
		throw error;
	}
}

export async function updateAddon(id, data) {
	try {
		const client = await getPrisma();
		return await client.addon.update({
			where: {
				id: id,
			},
			data: {
				name: data.name,
				description: data.description,
				imageUrl: data.imageUrl,
				categoryId: data.categoryId,
				status: data.status,
			},
			include: {
				category: {
					select: {
						name: true,
					},
				},
			},
		});
	} catch (error) {
		console.error("Error in updateAddon:", error);
		throw error;
	}
}

export async function deleteAddon(id) {
	try {
		const client = await getPrisma();
		await client.addon.delete({
			where: {
				id: id,
			},
		});
		return true;
	} catch (error) {
		console.error("Error in deleteAddon:", error);
		throw error;
	}
}
