import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/**
 * ChatDebugger Component - Debug Chat Messages
 * 
 * This component helps debug the chat message flow:
 * - Shows current localStorage contents
 * - Tests message sending to admin panel
 * - Shows real-time message counts
 */

const ChatDebugger = () => {
  const [adminMessages, setAdminMessages] = useState<any[]>([]);
  const [userMessages, setUserMessages] = useState<any[]>([]);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const checkStorage = () => {
      const admin = JSON.parse(localStorage.getItem('admin_chat_messages') || '[]');
      const user = JSON.parse(localStorage.getItem('my_custom_chat_messages') || '[]');
      setAdminMessages(admin);
      setUserMessages(user);
      setLastUpdate(new Date());
    };

    checkStorage();
    const interval = setInterval(checkStorage, 2000);
    return () => clearInterval(interval);
  }, []);

  const addTestMessage = () => {
    const testMsg = {
      id: `debug_${Date.now()}`,
      text: "Test message from debugger",
      sender: 'user',
      timestamp: new Date(),
      userId: 'debug_user'
    };

    const admin = JSON.parse(localStorage.getItem('admin_chat_messages') || '[]');
    const updated = [...admin, testMsg];
    localStorage.setItem('admin_chat_messages', JSON.stringify(updated));
    console.log('Test message added to admin panel:', testMsg);
  };

  const clearAll = () => {
    localStorage.removeItem('admin_chat_messages');
    localStorage.removeItem('my_custom_chat_messages');
    
    // Trigger storage events to update all chat widgets
    window.dispatchEvent(new Event('storage'));
    
    console.log('All chat messages cleared from admin panel and chat widgets');
  };

  return (
    <div className="fixed top-4 right-4 w-80 z-50">
      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Chat Debugger</CardTitle>
          <p className="text-xs text-gray-500">Last update: {lastUpdate.toLocaleTimeString()}</p>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm">Admin Messages:</span>
            <Badge variant={adminMessages.filter(msg => msg.sender === 'bot').length > 0 ? "default" : "secondary"}>
              {adminMessages.filter(msg => msg.sender === 'bot').length}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">User Messages:</span>
            <Badge variant={adminMessages.filter(msg => msg.sender === 'user').length > 0 ? "default" : "secondary"}>
              {adminMessages.filter(msg => msg.sender === 'user').length}
            </Badge>
          </div>
          
          <div className="flex gap-2 pt-2">
            <Button onClick={addTestMessage} size="sm" variant="outline">
              Add Test
            </Button>
            <Button onClick={clearAll} size="sm" variant="destructive">
              Clear All
            </Button>
          </div>

          {adminMessages.length > 0 && (
            <div className="mt-2 p-2 bg-white rounded border">
              <p className="text-xs font-semibold mb-1">Recent Admin Messages:</p>
              {adminMessages.slice(-2).map((msg, idx) => (
                <div key={idx} className="text-xs p-1 bg-gray-50 rounded mb-1">
                  <span className="font-medium">{msg.sender}:</span> {msg.text}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatDebugger;
