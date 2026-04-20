/**
 * Migration Script: Copy existing chat messages from Prisma DB to Firebase Realtime Database
 * 
 * Usage: node scripts/migrate-messages-to-firebase.js
 */

const { PrismaClient } = require('@prisma/client');
const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// You'll need to download your service account key from Firebase Console
// and save it as firebase-admin-key.json in the project root
try {
  const serviceAccount = require('../firebase-admin-key.json');
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: 'https://buildergenie-default-rtdb.firebaseio.com'
  });
} catch (error) {
  console.error('❌ Error: Could not load Firebase Admin credentials');
  console.error('Please download your service account key from Firebase Console:');
  console.error('1. Go to Firebase Console → Project Settings → Service Accounts');
  console.error('2. Click "Generate New Private Key"');
  console.error('3. Save as firebase-admin-key.json in project root');
  process.exit(1);
}

const prisma = new PrismaClient();
const db = admin.database();

async function migrateMessages() {
  console.log('🚀 Starting message migration from Prisma to Firebase...\n');
  
  try {
    // Fetch all projects
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        title: true,
        estimate: {
          select: {
            userId: true
          }
        },
        consultantId: true,
        contractorId: true
      }
    });
    
    console.log(`📊 Found ${projects.length} projects\n`);
    
    for (const project of projects) {
      console.log(`\n📁 Processing project: ${project.title} (${project.id})`);
      
      // Fetch messages for this project
      const messages = await prisma.projectChatMessage.findMany({
        where: {
          projectId: project.id
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              userType: true
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });
      
      console.log(`  📨 Found ${messages.length} messages`);
      
      if (messages.length === 0) {
        console.log('  ⏭️  No messages to migrate');
        continue;
      }
      
      // Initialize chat metadata in Firebase
      const metadata = {
        projectId: project.id,
        projectTitle: project.title,
        clientId: project.estimate?.userId || null,
        managerId: project.consultantId || null,
        contractorId: project.contractorId || null,
        createdAt: admin.database.ServerValue.TIMESTAMP,
        lastMessageAt: admin.database.ServerValue.TIMESTAMP,
        migratedAt: new Date().toISOString()
      };
      
      await db.ref(`chats/${project.id}/metadata`).set(metadata);
      console.log('  ✅ Initialized metadata');
      
      // Migrate messages
      let migratedCount = 0;
      for (const message of messages) {
        const firebaseMessage = {
          userId: message.userId,
          userName: message.user?.name || 'Unknown',
          userType: message.user?.userType || 'CUSTOMER',
          message: message.message,
          messageType: message.messageType || 'TEXT',
          mediaUrl: message.mediaUrl || null,
          fileName: message.fileName || null,
          createdAt: message.createdAt.toISOString(),
          updatedAt: message.updatedAt.toISOString(),
          // Keep original ID for reference
          prismaId: message.id
        };
        
        // Use push() to generate unique Firebase IDs
        await db.ref(`chats/${project.id}/messages`).push(firebaseMessage);
        migratedCount++;
      }
      
      console.log(`  ✅ Migrated ${migratedCount} messages`);
      
      // Add participants
      const participants = {
        [project.estimate?.userId]: {
          userId: project.estimate?.userId,
          role: 'client',
          joinedAt: admin.database.ServerValue.TIMESTAMP
        }
      };
      
      if (project.consultantId) {
        participants[project.consultantId] = {
          userId: project.consultantId,
          role: 'manager',
          joinedAt: admin.database.ServerValue.TIMESTAMP
        };
      }
      
      if (project.contractorId) {
        participants[project.contractorId] = {
          userId: project.contractorId,
          role: 'contractor',
          joinedAt: admin.database.ServerValue.TIMESTAMP
        };
      }
      
      await db.ref(`chats/${project.id}/participants`).set(participants);
      console.log(`  ✅ Added ${Object.keys(participants).length} participants`);
    }
    
    console.log('\n\n🎉 Migration completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Total projects: ${projects.length}`);
    console.log(`   - Check Firebase Console to verify data`);
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    process.exit(0);
  }
}

// Run migration
migrateMessages();

