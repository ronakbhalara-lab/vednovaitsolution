import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Search, Trash2, Download, Users, MessageCircle, Clock, Filter, RefreshCw, Edit, Save, X, LogOut, Send } from 'lucide-react';
import { format } from 'date-fns';
import AdminChatInterface from '../components/AdminChatInterface';
import AdminLogin from '../components/AdminLogin';
import { getMessages, deleteMessage as deleteMessageFromApi, deleteAllMessages } from '../services/chatApi';
import { getAdminStatus, sendAdminMessage } from '../utils/adminStatus';

/**
 * AdminPanel Component - View User Messages from Chatbot
 * 
 * This admin panel displays all messages sent by users through the MyCustomChat component:
 * 
 * Features:
 * - Real-time message updates from chatbot
 * - View all user conversations
 * - Search and filter messages
 * - Delete individual messages
 * - Export message data
 * - User session tracking
 * - Message statistics
 */

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'admin';
  timestamp: Date;
  userId: string;
  edited?: boolean;
  editedAt?: Date;
}

interface UserSession {
  userId: string;
  messages: Message[];
  lastActivity: Date;
  messageCount: number;
}

const AdminPanel = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'users' | 'bots' | 'admin'>('all');
  const [editingMessage, setEditingMessage] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [adminIsOnline, setAdminIsOnline] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  // Check authentication on mount
  useEffect(() => {
    const authStatus = localStorage.getItem('admin_authenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Load messages from database and localStorage
  useEffect(() => {
    if (isAuthenticated) {
      loadMessages();
      const interval = setInterval(loadMessages, 3000); // Refresh every 3 seconds

      // Listen for storage events from chat
      const handleStorageChange = () => {
        console.log('Storage event detected, reloading messages...');
        loadMessages();
        setAdminIsOnline(getAdminStatus().isOnline);
      };

      window.addEventListener('storage', handleStorageChange);

      // Initial status load
      setAdminIsOnline(getAdminStatus().isOnline);

      return () => {
        clearInterval(interval);
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [isAuthenticated]);

  // Send message to user
  const sendMessageToUser = async () => {
    if (!selectedUser || messageInput.trim() === '') return;

    try {
      await sendAdminMessage(selectedUser, messageInput.trim(), 'Admin');
      setMessageInput('');
      loadMessages(); // Refresh messages immediately
    } catch (error) {
      console.error('Error sending admin message:', error);
    }
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessageToUser();
    }
  };

  const loadMessages = async () => {
    try {
      // Fetch messages from database
      const dbMessages = await getMessages();
      console.log('Loading messages from database:', dbMessages.length, 'messages found');

      // Also get any messages from localStorage for backup/sync
      const localMessages = JSON.parse(localStorage.getItem('admin_chat_messages') || '[]');

      // Combine and deduplicate messages (prefer database messages)
      const allMessages = [...dbMessages];

      // Add any local messages that aren't already in the database
      localMessages.forEach((localMsg: any) => {
        if (!allMessages.some(dbMsg => dbMsg.id === localMsg.id)) {
          allMessages.push({
            ...localMsg,
            timestamp: new Date(localMsg.timestamp)
          });
        }
      });

      setMessages(allMessages);

      // Group messages by user sessions
      const sessions = allMessages.reduce((acc: { [key: string]: UserSession }, msg) => {
        if (!acc[msg.userId]) {
          acc[msg.userId] = {
            userId: msg.userId,
            messages: [],
            lastActivity: msg.timestamp,
            messageCount: 0
          };
        }
        acc[msg.userId].messages.push(msg);
        acc[msg.userId].lastActivity = new Date(Math.max(acc[msg.userId].lastActivity.getTime(), msg.timestamp.getTime()));
        acc[msg.userId].messageCount++;
        return acc;
      }, {});

      setUserSessions(Object.values(sessions));
      console.log('User sessions created:', Object.keys(sessions).length, 'sessions');

      // Update localStorage with latest messages from database
      localStorage.setItem('admin_chat_messages', JSON.stringify(allMessages));

    } catch (error) {
      console.error('Error loading messages from database:', error);
      // Fallback to localStorage if database fails
      const adminMessages = JSON.parse(localStorage.getItem('admin_chat_messages') || '[]');
      console.log('Fallback: Loading admin messages from localStorage:', adminMessages.length, 'messages found');

      const parsedMessages = adminMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
      setMessages(parsedMessages);

      // Group messages by user sessions
      const sessions = parsedMessages.reduce((acc: { [key: string]: UserSession }, msg) => {
        if (!acc[msg.userId]) {
          acc[msg.userId] = {
            userId: msg.userId,
            messages: [],
            lastActivity: msg.timestamp,
            messageCount: 0
          };
        }
        acc[msg.userId].messages.push(msg);
        acc[msg.userId].lastActivity = new Date(Math.max(acc[msg.userId].lastActivity.getTime(), msg.timestamp.getTime()));
        acc[msg.userId].messageCount++;
        return acc;
      }, {});

      setUserSessions(Object.values(sessions));
    }
  };

  // Filter messages based on search and filter criteria
  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.userId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' ||
      (filter === 'users' && msg.sender === 'user') ||
      (filter === 'bots' && msg.sender === 'bot') ||
      (filter === 'admin' && msg.sender === 'admin');
    const matchesUser = !selectedUser || msg.userId === selectedUser;
    return matchesSearch && matchesFilter && matchesUser;
  });

  useEffect(() => {
    scrollToBottom();
  }, [filteredMessages.length, selectedUser]);

  // Delete individual message
  const deleteMessage = async (messageId: string) => {
    try {
      // Delete from database
      await deleteMessageFromApi(messageId);

      // Remove from admin panel
      const updatedAdminMessages = messages.filter(msg => msg.id !== messageId);
      setMessages(updatedAdminMessages);
      localStorage.setItem('admin_chat_messages', JSON.stringify(updatedAdminMessages));

      // Remove from user chat widgets
      const userMessages = JSON.parse(localStorage.getItem('my_custom_chat_messages') || '[]');
      const updatedUserMessages = userMessages.filter((msg: any) => msg.id !== messageId);
      localStorage.setItem('my_custom_chat_messages', JSON.stringify(updatedUserMessages));

      // Trigger storage events to update all chat widgets
      window.dispatchEvent(new Event('storage'));

      console.log('Message deleted from database, admin panel and chat widgets:', messageId);
    } catch (error) {
      console.error('Error deleting message from database:', error);
      // Still remove from local storage even if database deletion fails
      const updatedAdminMessages = messages.filter(msg => msg.id !== messageId);
      setMessages(updatedAdminMessages);
      localStorage.setItem('admin_chat_messages', JSON.stringify(updatedAdminMessages));

      const userMessages = JSON.parse(localStorage.getItem('my_custom_chat_messages') || '[]');
      const updatedUserMessages = userMessages.filter((msg: any) => msg.id !== messageId);
      localStorage.setItem('my_custom_chat_messages', JSON.stringify(updatedUserMessages));

      window.dispatchEvent(new Event('storage'));

      console.log('Message deleted from admin panel and chat widgets (database deletion failed):', messageId);
    }
  };

  // Start editing message
  const startEditingMessage = (messageId: string, currentText: string) => {
    setEditingMessage(messageId);
    setEditText(currentText);
  };

  // Save edited message
  const saveEditedMessage = () => {
    if (!editingMessage || editText.trim() === '') return;

    // Update in admin panel
    const updatedAdminMessages = messages.map(msg =>
      msg.id === editingMessage
        ? { ...msg, text: editText.trim(), edited: true, editedAt: new Date() }
        : msg
    );
    setMessages(updatedAdminMessages);
    localStorage.setItem('admin_chat_messages', JSON.stringify(updatedAdminMessages));

    // Update in user chat widgets
    const userMessages = JSON.parse(localStorage.getItem('my_custom_chat_messages') || '[]');
    const updatedUserMessages = userMessages.map((msg: any) =>
      msg.id === editingMessage
        ? { ...msg, text: editText.trim(), edited: true, editedAt: new Date() }
        : msg
    );
    localStorage.setItem('my_custom_chat_messages', JSON.stringify(updatedUserMessages));

    // Trigger storage events to update all chat widgets
    window.dispatchEvent(new Event('storage'));

    console.log('Message edited in both admin panel and chat widgets:', editingMessage);

    // Reset editing state
    setEditingMessage(null);
    setEditText('');
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingMessage(null);
    setEditText('');
  };

  // Clear all messages
  const clearAllMessages = async () => {
    if (confirm('Are you sure you want to delete all messages? This will clear messages from admin panel, database, and all chat widgets. This action cannot be undone.')) {
      try {
        // Clear from database
        await deleteAllMessages();
        console.log('All messages deleted from database');

        // Clear admin panel state
        setMessages([]);
        setUserSessions([]);

        // Clear from admin panel localStorage
        localStorage.removeItem('admin_chat_messages');

        // Clear from user chat widgets
        localStorage.removeItem('my_custom_chat_messages');

        // Clear sent message IDs tracking
        localStorage.removeItem('sent_message_ids');

        // Trigger storage events to update all chat widgets
        window.dispatchEvent(new Event('storage'));

        console.log('All messages cleared from admin panel, database, and chat widgets');
      } catch (error) {
        console.error('Error clearing all messages:', error);
        alert('Failed to clear messages from database. Please try again.');
      }
    }
  };

  // Export messages to JSON
  const exportMessages = () => {
    const dataStr = JSON.stringify(messages, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `vednova_chat_messages_${format(new Date(), 'yyyy-MM-dd_HH-mm-ss')}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Debug function to check localStorage
  const debugLocalStorage = () => {
    const adminMessages = localStorage.getItem('admin_chat_messages');
    const userMessages = localStorage.getItem('my_custom_chat_messages');
    console.log('Admin messages in localStorage:', adminMessages);
    console.log('User messages in localStorage:', userMessages);
    console.log('Current messages state:', messages);
    alert(`Debug Info:\nAdmin Messages: ${adminMessages ? JSON.parse(adminMessages).length : 0}\nUser Messages: ${userMessages ? JSON.parse(userMessages).length : 0}\nCurrent State: ${messages.length}`);
  };

  // Authentication function
  const handleLogin = (email: string, password: string): boolean => {
    if (email === 'vednova@gmail.com' && password === 'R@dh@123') {
      setIsAuthenticated(true);
      localStorage.setItem('admin_authenticated', 'true');
      return true;
    }
    return false;
  };

  // Logout function
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('admin_authenticated');
    setMessages([]);
    setUserSessions([]);
  };

  // Test function to add a sample message
  const addTestMessage = () => {
    const testMessage = {
      id: `test_${Date.now()}`,
      text: "This is a test message from admin panel",
      sender: 'user' as const,
      timestamp: new Date(),
      userId: 'test_user_admin'
    };

    const adminMessages = JSON.parse(localStorage.getItem('admin_chat_messages') || '[]');
    const updatedMessages = [...adminMessages, testMessage];
    localStorage.setItem('admin_chat_messages', JSON.stringify(updatedMessages));

    console.log('Test message added:', testMessage);
    loadMessages();
  };

  // Calculate statistics
  const totalMessages = messages.length;
  const userMessages = messages.filter(msg => msg.sender === 'user').length;
  const botMessages = messages.filter(msg => msg.sender === 'bot').length;
  const uniqueUsers = userSessions.length;

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">VedNova Chat Admin Panel</h1>
            <p className="text-gray-600">Monitor and manage user messages from the VedNova chatbot</p>
          </div>
          <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Messages</p>
                  <p className="text-2xl font-bold text-gray-900">{totalMessages}</p>
                </div>
                <MessageCircle className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">User Messages</p>
                  <p className="text-2xl font-bold text-gray-900">{userMessages}</p>
                </div>
                <Users className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Bot Responses</p>
                  <p className="text-2xl font-bold text-gray-900">{botMessages}</p>
                </div>
                <MessageCircle className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Unique Users</p>
                  <p className="text-2xl font-bold text-gray-900">{uniqueUsers}</p>
                </div>
                <Users className="w-8 h-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Filters & Actions
              </span>
              <div className="flex gap-2">
                <Button onClick={loadMessages} variant="outline" size="sm">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
                <Button onClick={exportMessages} variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
                <Button onClick={clearAllMessages} variant="destructive" size="sm">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search messages or user IDs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filter === 'all' ? 'default' : 'outline'}
                  onClick={() => setFilter('all')}
                  size="sm"
                >
                  All
                </Button>
                <Button
                  variant={filter === 'users' ? 'default' : 'outline'}
                  onClick={() => setFilter('users')}
                  size="sm"
                >
                  Users
                </Button>
                <Button
                  variant={filter === 'bots' ? 'default' : 'outline'}
                  onClick={() => setFilter('bots')}
                  size="sm"
                >
                  Bots
                </Button>
                <Button
                  variant={filter === 'admin' ? 'default' : 'outline'}
                  onClick={() => setFilter('admin')}
                  size="sm"
                >
                  Admin
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Chat Interface and User Sessions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <AdminChatInterface selectedUser={selectedUser} onSelectUser={setSelectedUser} />
          </div>

          {/* Messages */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Messages {selectedUser && `- ${selectedUser}`}</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedUser ? (
                  <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                    <MessageCircle className="w-12 h-12 mb-4 text-gray-300" />
                    <p className="text-lg font-medium">Please select a user</p>
                    <p className="text-sm">Select a user from the active users list to view their messages</p>
                  </div>
                ) : (
                  <>
                    <div ref={chatContainerRef} className="space-y-4 max-h-96 overflow-y-auto pr-2">
                      {filteredMessages.length === 0 ? (
                        <p className="text-center text-gray-500 py-8">No messages found</p>
                      ) : (
                        filteredMessages.map((message) => (
                          <div
                            key={message.id}
                            className={`p-4 rounded-lg border ${message.sender === 'user'
                              ? 'bg-blue-50 border-blue-200'
                              : 'bg-gray-50 border-gray-200'
                              }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <Badge variant={message.sender === 'user' ? 'default' : message.sender === 'admin' ? 'destructive' : 'secondary'}>
                                  {message.sender === 'user' ? 'User' : message.sender === 'admin' ? 'Admin' : 'Bot'}
                                </Badge>
                                <span className="text-xs text-gray-500">{message.userId}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">
                                  {format(message.timestamp, 'MMM dd, HH:mm')}
                                </span>
                                {(message.edited && (
                                  <span className="text-xs text-orange-500 font-medium">Edited</span>
                                ))}
                                <div className="flex gap-1">
                                  {editingMessage === message.id ? (
                                    <>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={saveEditedMessage}
                                        className="text-green-500 hover:text-green-700 p-1"
                                      >
                                        <Save className="w-3 h-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={cancelEditing}
                                        className="text-gray-500 hover:text-gray-700 p-1"
                                      >
                                        <X className="w-3 h-3" />
                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      {(message.sender === 'admin' || message.sender === 'bot') && (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => startEditingMessage(message.id, message.text)}
                                          className="text-blue-500 hover:text-blue-700 p-1"
                                        >
                                          <Edit className="w-3 h-3" />
                                        </Button>
                                      )}
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => deleteMessage(message.id)}
                                        className="text-red-500 hover:text-red-700 p-1"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            {editingMessage === message.id ? (
                              <div className="space-y-2">
                                <Input
                                  value={editText}
                                  onChange={(e) => setEditText(e.target.value)}
                                  placeholder="Edit message..."
                                  className="w-full"
                                  autoFocus
                                />
                              </div>
                            ) : (
                              <p className="text-sm">{message.text}</p>
                            )}
                            {message.editedAt && (
                              <p className="text-xs text-gray-400 mt-1">
                                Edited: {format(new Date(message.editedAt), 'MMM dd, HH:mm')}
                              </p>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    {/* Message Input - Sticky at bottom */}
                    <div className="mt-4 pt-4 border-t bg-white relative z-10">
                      <div className="flex gap-2">
                        <Input
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Type your message..."
                          disabled={!adminIsOnline}
                          className="flex-1"
                        />
                        <Button
                          onClick={sendMessageToUser}
                          disabled={!adminIsOnline || messageInput.trim() === ''}
                          size="sm"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                      {!adminIsOnline && (
                        <p className="text-xs text-gray-500 mt-2">
                          Go online to send messages to users
                        </p>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
