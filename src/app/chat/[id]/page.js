"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./chat.module.css";

const ChatPage = () => {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id;
  
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [project, setProject] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check if user is logged in
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  // Fetch messages from Prisma API
  const fetchMessages = async () => {
    if (!user?.id || !projectId) return;

    try {
      const response = await fetch(`/api/chat/${projectId}/messages?userId=${user.id}`);
      const data = await response.json();
      
      if (response.ok) {
        setMessages(data.messages || []);
        if (data.project) {
          setProject(data.project);
        }
        setError(null);
      } else {
        if (response.status === 403) {
          setError('You do not have access to this chat');
        } else {
          setError('Failed to load chat');
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  // Set up polling for new messages
  useEffect(() => {
    if (user?.id && projectId) {
      fetchMessages();
      
      // Set up polling interval (every 5 seconds)
      const interval = setInterval(fetchMessages, 5000);
      
      return () => clearInterval(interval);
    }
  }, [user, projectId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      const response = await fetch(`/api/chat/${projectId}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: newMessage.trim(),
          senderId: user.id,
          type: 'TEXT'
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setNewMessage("");
        fetchMessages(); // Refresh immediately
      } else {
        alert('Failed to send message: ' + result.error);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('senderId', user.id);
      formData.append('type', 'IMAGE');

      const response = await fetch(`/api/chat/${projectId}/messages`, {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        fetchMessages(); // Refresh immediately
      } else {
        const result = await response.json();
        alert('Failed to upload file: ' + result.error);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Network error: ' + error.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleBack = () => {
    // Go back to the appropriate dashboard based on user role
    switch (user?.userType) {
      case 'CUSTOMER':
        router.push('/dashboard');
        break;
      case 'CONSULTANT':
        router.push('/manager-dashboard');
        break;
      case 'CONTRACTOR':
        router.push('/contractor-dashboard');
        break;
      case 'ADMIN':
      case 'VENDOR':
        router.push('/admin');
        break;
      default:
        router.push('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Loading chat...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>{error}</div>
        <button onClick={fetchMessages} className={styles.retryButton}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className={styles.chatContainer}>
      {/* Chat Header */}
      <div className={styles.chatHeader}>
        <button onClick={handleBack} className={styles.backButton}>
          ← Back
        </button>
        <div className={styles.headerInfo}>
          <h2>{project?.title || 'Project Chat'}</h2>
          <div className={styles.participants}>
            {project?.participants?.client && (
              <span className={styles.participant}>👤 {project.participants.client.name}</span>
            )}
            {project?.participants?.manager && (
              <span className={styles.participant}>👨‍💼 {project.participants.manager.name}</span>
            )}
            {project?.participants?.contractor && (
              <span className={styles.participant}>👷 {project.participants.contractor.name}</span>
            )}
          </div>
        </div>
        <div className={styles.userInfo}>
          <span className={styles.userName}>{user?.name}</span>
          <span className={styles.userRole}>{user?.userType}</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className={styles.messagesArea}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>💬</div>
            <h3>No messages yet</h3>
            <p>Start the conversation by sending a message!</p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwnMessage = message.userId === user?.id;
            const showDate = index === 0 || 
              formatDate(message.createdAt) !== formatDate(messages[index - 1].createdAt);

            return (
              <div key={message.id}>
                {showDate && (
                  <div className={styles.dateSeparator}>
                    {formatDate(message.createdAt)}
                  </div>
                )}
                <div className={`${styles.message} ${isOwnMessage ? styles.ownMessage : styles.otherMessage}`}>
                  <div className={styles.messageContent}>
                    <div className={styles.senderInfo}>
                      <span className={styles.senderName}>{message.user?.name || 'Unknown'}</span>
                      <span className={styles.senderRole}>{message.user?.userType || ''}</span>
                    </div>
                    
                    {message.messageType === 'TEXT' ? (
                      <div className={styles.textMessage}>
                        {message.message}
                      </div>
                    ) : (
                      <div className={styles.mediaMessage}>
                        <img 
                          src={message.mediaUrl || message.message} 
                          alt="Uploaded image" 
                          className={styles.messageImage}
                        />
                      </div>
                    )}
                    
                    <div className={styles.messageTime}>
                      {formatTime(message.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className={styles.messageInput}>
        <form onSubmit={sendMessage} className={styles.inputForm}>
          <div className={styles.inputContainer}>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className={styles.textInput}
              disabled={uploading}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className={styles.fileInput}
              disabled={uploading}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={styles.uploadButton}
              disabled={uploading}
            >
              📎
            </button>
            <button
              type="submit"
              className={styles.sendButton}
              disabled={!newMessage.trim() || uploading}
            >
              {uploading ? '⏳' : '➤'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
