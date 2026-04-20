/**
 * Local Chat Service (Prisma-based)
 * 
 * This service replaces the Firebase Realtime Database Chat Service
 * with calls to our local Next.js API routes that use Prisma and PostgreSQL.
 */

// Send a text message
export const sendMessage = async (projectId, userId, userName, userType, messageText) => {
  try {
    const response = await fetch(`/api/chat/${projectId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: messageText,
        senderId: userId,
        type: 'TEXT'
      })
    });
    
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    
    return { success: true, messageId: data.message.id };
  } catch (error) {
    console.error('Error sending message:', error);
    return { success: false, error: error.message };
  }
};

// Send an image message
export const sendImageMessage = async (projectId, userId, userName, userType, imageUrl, fileName) => {
  try {
    const response = await fetch(`/api/chat/${projectId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: imageUrl,
        senderId: userId,
        type: 'IMAGE',
        mediaUrl: imageUrl,
        fileName: fileName || 'image.jpg'
      })
    });
    
    const data = await response.json();
    if (!data.success) throw new Error(data.error);
    
    return { success: true, messageId: data.message.id };
  } catch (error) {
    console.error('Error sending image message:', error);
    return { success: false, error: error.message };
  }
};

// Listen to messages in real-time (using Polling for Local Mode)
export const subscribeToMessages = (projectId, callback, limit = 100) => {
  const userId = JSON.parse(localStorage.getItem('user'))?.id;
  
  if (!userId) {
    console.error('No user found in local storage for chat subscription');
    return () => {};
  }

  const fetchMessages = async () => {
    try {
      const response = await fetch(`/api/chat/${projectId}/messages?userId=${userId}`);
      const data = await response.json();
      if (data.success) {
        // Map Prisma model to match the expected UI structure if necessary
        const formattedMessages = data.messages.map(msg => ({
          ...msg,
          userName: msg.user.name,
          userType: msg.user.userType,
          userId: msg.userId
        }));
        callback(formattedMessages);
      }
    } catch (error) {
      console.error('Error polling messages:', error);
    }
  };

  // Initial fetch
  fetchMessages();

  // Polling every 3 seconds for local development
  const intervalId = setInterval(fetchMessages, 3000);
  
  // Return unsubscribe function (clears interval)
  return () => clearInterval(intervalId);
};

// Get messages once
export const getMessages = async (projectId, limit = 100) => {
  try {
    const userId = JSON.parse(localStorage.getItem('user'))?.id;
    if (!userId) return { success: false, error: 'User not logged in', messages: [] };

    const response = await fetch(`/api/chat/${projectId}/messages?userId=${userId}`);
    const data = await response.json();
    
    if (data.success) {
      const formattedMessages = data.messages.map(msg => ({
        ...msg,
        userName: msg.user.name,
        userType: msg.user.userType,
        userId: msg.userId
      }));
      return { success: true, messages: formattedMessages };
    }
    
    return { success: false, error: data.error, messages: [] };
  } catch (error) {
    console.error('Error getting messages:', error);
    return { success: false, error: error.message, messages: [] };
  }
};

// Add participant to chat (In Prisma, participants are managed via Project/Estimate relations)
export const addParticipant = async (projectId, userId, userName, userType, role) => {
  console.log(`Mock: Participant ${userName} added with role ${role} (Managed via Prisma relations)`);
  return { success: true };
};

// Get participants
export const getParticipants = async (projectId) => {
  try {
    const userId = JSON.parse(localStorage.getItem('user'))?.id;
    const response = await fetch(`/api/chat/${projectId}/messages?userId=${userId}`);
    const data = await response.json();
    
    if (data.success && data.project && data.project.participants) {
      return { success: true, participants: data.project.participants };
    }
    return { success: false, participants: {} };
  } catch (error) {
    console.error('Error getting participants:', error);
    return { success: false, error: error.message, participants: {} };
  }
};

// Initialize chat metadata
export const initializeChatMetadata = async (projectId, projectTitle, clientId, managerId, contractorId) => {
  console.log(`Mock: Initializing chat metadata for ${projectTitle} (Handled by Prisma Project creation)`);
  return { success: true };
};

// Check if user has access to chat
export const checkChatAccess = async (projectId, userId) => {
  try {
    const response = await fetch(`/api/chat/${projectId}/messages?userId=${userId}`);
    const data = await response.json();
    
    if (data.success) {
      return { hasAccess: true, reason: 'Access granted', metadata: data.project };
    }
    return { hasAccess: false, reason: data.error || 'Access denied' };
  } catch (error) {
    console.error('Error checking chat access:', error);
    return { hasAccess: false, reason: error.message };
  }
};

// Mark messages as read
export const markMessagesAsRead = async (projectId, userId) => {
  console.log(`Mock: Marking messages as read for ${userId} in ${projectId}`);
  return { success: true };
};

// Delete a message
export const deleteMessage = async (projectId, messageId, userId) => {
  console.log(`Mock: Deleting message ${messageId} (Not implemented in local Prisma service yet)`);
  return { success: true };
};
