/**
 * Admin Status Management System
 * 
 * This utility manages admin online/offline status and real-time messaging:
 * - Admin can set their status (online/offline)
 * - Users can see admin status in chat
 * - Real-time messaging when admin is online
 * - Automatic bot responses when admin is offline
 */

export interface AdminStatus {
  isOnline: boolean;
  lastSeen: Date;
  currentUserId?: string;
}

export interface AdminMessage {
  id: string;
  text: string;
  sender: 'admin';
  timestamp: Date;
  userId: string;
  adminName: string;
}

// Get admin status from localStorage
export const getAdminStatus = (): AdminStatus => {
  const status = localStorage.getItem('admin_status');
  if (status) {
    const parsed = JSON.parse(status);
    return {
      ...parsed,
      lastSeen: new Date(parsed.lastSeen)
    };
  }
  return {
    isOnline: false,
    lastSeen: new Date()
  };
};

// Set admin status
export const setAdminStatus = (status: Partial<AdminStatus>) => {
  const currentStatus = getAdminStatus();
  const updatedStatus = {
    ...currentStatus,
    ...status,
    lastSeen: new Date()
  };
  localStorage.setItem('admin_status', JSON.stringify(updatedStatus));

  // Trigger storage event for real-time updates
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('admin_status_changed', {
    detail: updatedStatus
  }));
};

// Send admin message to user
export const sendAdminMessage = async (userId: string, text: string, adminName: string = 'Admin') => {
  const message: AdminMessage = {
    id: `admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    text,
    sender: 'admin',
    timestamp: new Date(),
    userId,
    adminName
  };

  try {
    // Save to database via API
    const { sendMessage } = await import('../services/chatApi');
    await sendMessage(message);
    console.log('Admin message saved to database:', message);
  } catch (error) {
    console.error('Error saving admin message to database:', error);
  }

  // Trigger events for local UI updates (status only)
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('new_admin_message', {
    detail: message
  }));

  console.log('Admin message sent to user:', message);
  return message;
};

// Check if admin is online
export const isAdminOnline = (): boolean => {
  const status = getAdminStatus();
  return status.isOnline;
};
