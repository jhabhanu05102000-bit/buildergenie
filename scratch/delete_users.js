const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function deleteUsers() {
  const usersToDelete = [
    { email: 'jhabhanu12@gmail.com', phone: '8837749752' },
    { email: 'jhabhanu13@gmail.com', phone: '7761824072' }
  ];

  for (const userData of usersToDelete) {
    try {
      // Find user first to get the ID
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: userData.email },
            { phone: userData.phone }
          ]
        }
      });

      if (user) {
        console.log(`Deleting user: ${user.name} (${user.email || user.phone})`);
        await prisma.user.delete({
          where: { id: user.id }
        });
        console.log('Successfully deleted.');
      } else {
        console.log(`User not found for: ${userData.email}`);
      }
    } catch (error) {
      console.error(`Error deleting user ${userData.email}:`, error.message);
    }
  }

  await prisma.$disconnect();
}

deleteUsers();
