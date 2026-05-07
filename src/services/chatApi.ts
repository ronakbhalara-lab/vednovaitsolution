// Chat API Service for VedNova Chat System
// This service handles all API calls to the backend

const API_BASE_URL = import.meta.env.VITE_API_URL;

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'admin';
  timestamp: Date;
  userId: string;
  adminName?: string;
  edited?: boolean;
  editedAt?: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
}

// Get all messages from backend with optional filtering
export const getMessages = async (userId?: string, sender?: string): Promise<Message[]> => {
  try {
    let url = `${API_BASE_URL}/messages`;
    const params = new URLSearchParams();
    if (userId) params.append('userId', userId);
    if (sender) params.append('sender', sender);

    if (params.toString()) {
      url += `?${params.toString()}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const messages = await response.json();
    return messages.map((msg: any) => ({
      ...msg,
      userId: msg.userId || msg.user_id,
      timestamp: new Date(msg.timestamp)
    })).sort((a: Message, b: Message) => a.timestamp.getTime() - b.timestamp.getTime());
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

// Send a new message to backend
export const sendMessage = async (message: Omit<Message, 'timestamp'>): Promise<Message> => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const savedMessage = await response.json();
    return {
      ...savedMessage,
      timestamp: new Date(savedMessage.timestamp)
    };
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Update an existing message (e.g. for edits or system updates)
export const updateMessage = async (messageId: string, updates: Partial<Message>): Promise<Message> => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages/${messageId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const updatedMessage = await response.json();
    return {
      ...updatedMessage,
      timestamp: new Date(updatedMessage.timestamp)
    };
  } catch (error) {
    console.error('Error updating message:', error);
    throw error;
  }
};

// Get all active user sessions (for admin)
export interface UserSession {
  user_id: string;
  message_count: number;
  last_activity: Date;
  created_at: Date;
  updated_at: Date;
}

export const getSessions = async (): Promise<UserSession[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/sessions`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const sessions = await response.json();
    return sessions.map((session: any) => ({
      ...session,
      last_activity: new Date(session.last_activity),
      created_at: new Date(session.created_at),
      updated_at: new Date(session.updated_at)
    }));
  } catch (error) {
    console.error('Error fetching sessions:', error);
    throw error;
  }
};

// Check backend health
export const checkHealth = async (): Promise<{ status: string; timestamp: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking health:', error);
    throw error;
  }
};

// Helper function to generate unique message ID using UUID
export const generateMessageId = (sender: string): string => {
  return `${sender}_${crypto.randomUUID()}`;
};

// Delete a message from backend
export const deleteMessage = async (messageId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages/${messageId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('Message deleted from database:', messageId);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// Delete all messages from backend
export const deleteAllMessages = async (): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/messages`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    console.log('All messages deleted from database');
  } catch (error) {
    console.error('Error deleting all messages:', error);
    throw error;
  }
};

// Helper function to generate user ID using UUID
export const generateUserId = (): string => {
  const existingUserId = localStorage.getItem('vednova_user_id');
  if (existingUserId) {
    return existingUserId;
  }

  // Generate UUID for guaranteed uniqueness
  const newUserId = `user_${crypto.randomUUID()}`;
  localStorage.setItem('vednova_user_id', newUserId);
  return newUserId;
};
