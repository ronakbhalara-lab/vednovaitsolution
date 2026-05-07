import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Send, Power, PowerOff, Users, MessageCircle } from 'lucide-react';
import { getAdminStatus, setAdminStatus, sendAdminMessage, AdminStatus } from '../utils/adminStatus';
import { getSessions, getMessages, Message } from '../services/chatApi';

/**
 * AdminChatInterface Component - Admin Chat Controls
 * 
 * This component provides admin chat functionality:
 * - Set admin online/offline status
 * - View active users
 * - Send messages to specific users
 * - Real-time status updates
 */

interface UserSession {
  userId: string;
  messageCount: number;
  lastActivity: Date;
  messages: Message[];
}

interface AdminChatInterfaceProps {
  selectedUser?: string | null;
  onSelectUser?: (userId: string | null) => void;
}

const AdminChatInterface = ({ selectedUser: externalSelectedUser, onSelectUser }: AdminChatInterfaceProps = {}) => {
  const [adminStatus, setAdminStatusState] = useState<AdminStatus>({ isOnline: false, lastSeen: new Date() });
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [internalSelectedUser, setInternalSelectedUser] = useState<string | null>(null);

  const selectedUser = externalSelectedUser !== undefined ? externalSelectedUser : internalSelectedUser;
  const setSelectedUser = onSelectUser || setInternalSelectedUser;
  const [messageInput, setMessageInput] = useState('');

  // Load admin status and user sessions
  useEffect(() => {
    const loadStatus = () => {
      const status = getAdminStatus();
      setAdminStatusState(status);
    };

    const loadUserSessions = async () => {
      try {
        const apiSessions = await getSessions();

        // Map API response to our local UserSession interface
        const mappedSessions: UserSession[] = await Promise.all(apiSessions.map(async (s) => {
          // If this is the selected user, we want their full message history
          const messages = selectedUser === s.user_id
            ? await getMessages(s.user_id)
            : [];

          return {
            userId: s.user_id,
            messageCount: s.message_count,
            lastActivity: s.last_activity,
            messages: messages
          };
        }));

        setUserSessions(mappedSessions);
      } catch (error) {
        console.error('Error loading sessions from API:', error);
      }
    };

    loadStatus();
    loadUserSessions();

    const interval = setInterval(() => {
      loadStatus();
      loadUserSessions();
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedUser]);

  // Toggle admin status
  const toggleAdminStatus = () => {
    const newStatus = !adminStatus.isOnline;
    setAdminStatus({ isOnline: newStatus, currentUserId: selectedUser || undefined });
    setAdminStatusState(prev => ({ ...prev, isOnline: newStatus }));
    console.log('Admin status changed to:', newStatus ? 'Online' : 'Offline');
  };

  // Send message to user
  const sendMessageToUser = async () => {
    if (!selectedUser || messageInput.trim() === '') return;
    try {
      await sendAdminMessage(selectedUser, messageInput.trim(), 'Admin');

      // Refresh messages for the selected user immediately
      const updatedMessages = await getMessages(selectedUser);
      setUserSessions(prev => prev.map(s =>
        s.userId === selectedUser ? { ...s, messages: updatedMessages } : s
      ));
    } catch (error) {
      console.error('Error sending admin message:', error);
    }

    setMessageInput('');
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessageToUser();
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Status Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-1">
              <MessageCircle className="w-5 h-5" />
              Admin Chat Control
            </span>
            <Button
              onClick={toggleAdminStatus}
              variant={adminStatus.isOnline ? "default" : "outline"}
              className={adminStatus.isOnline ? "bg-green-500 hover:bg-green-600" : ""}
            >
              {adminStatus.isOnline ? (
                <>
                  <Power className="w-4 h-4 mr-2" />
                  Online
                </>
              ) : (
                <>
                  <PowerOff className="w-4 h-4 mr-2" />
                  Offline
                </>
              )}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500">
              Last seen: {adminStatus.lastSeen.toLocaleTimeString()}
            </span>
          </div>
        </CardContent>
      </Card>


      {/* Active Users */}
      <Card>
        <CardContent className="pt-6">
          {userSessions.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No active users</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {userSessions.map((session) => (
                <div
                  key={session.userId}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${selectedUser === session.userId
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  onClick={() => setSelectedUser(selectedUser === session.userId ? null : session.userId)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-sm truncate">{session.userId}</p>
                      <p className="text-xs text-gray-500">{session.messageCount} messages</p>
                      <p className="text-xs text-gray-400">
                        Last active: {session.lastActivity.toLocaleTimeString()}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Active
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminChatInterface;
