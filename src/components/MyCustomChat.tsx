import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Minimize2, Maximize2, Circle, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminStatus, isAdminOnline } from '../utils/adminStatus';
import { sendMessage, getMessages, generateMessageId, Message } from '../services/chatApi';
import { websiteScanner } from '../utils/websiteScanner';

/**
 * MyCustomChat Component - VedNova Custom Chatbot
 * 
 * This is a custom chatbot that replaces Tawk.to with local implementation:
 * 
 * Features:
 * - Custom VedNova branded chat interface
 * - Message history with localStorage
 * - Real-time typing indicators
 * - Mobile and desktop responsive
 * - Custom branding with VedNova colors (#654321, #FFFBF0)
 * - Smooth animations and transitions
 * 
 * The chat provides customer support functionality without external dependencies
 */

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes slideInScale {
    from {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  @keyframes bounceIn {
    0% {
      opacity: 0;
      transform: translateY(30px) scale(0.8);
    }
    50% {
      opacity: 0.8;
      transform: translateY(-5px) scale(1.05);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.3s ease-out forwards;
  }
  
  .animate-slideInScale {
    animation: slideInScale 0.4s ease-out forwards;
  }
  
  .animate-bounceIn {
    animation: bounceIn 0.6s ease-out forwards;
  }
`;
document.head.appendChild(style);


const getWaitingMessage = (): string => {
  return "Admin is typing... Please wait for a response.";
};

// AI Assistant function for when admin is offline (uses website scanner)
const getAIAssistantResponse = async (userMessage: string): Promise<string> => {
  console.log('Getting AI response for:', userMessage);

  try {
    // Use website scanner to extract relevant information
    const relevantInfo = websiteScanner.extractRelevantInfo(userMessage);
    console.log('Extracted relevant info:', relevantInfo);

    // Format response with proper icon support
    if (relevantInfo && relevantInfo.trim() !== '') {
      return `${relevantInfo}\n\n🌐 For more details, visit www.vednovaitsolution.in or call 📞 +91 99740 37039.`;
    } else {
      return "I can help you with information about VedNova IT Solutions! We offer web development, mobile apps, UI/UX design, and more. For specific details about our services, pricing, or portfolio, please visit our website at 🌐 www.vednovaitsolution.in or contact us at 📞 +91 99740 37039.";
    }
  } catch (error) {
    console.error('Error getting AI response:', error);
    return "I'm here to help! For information about VedNova IT Solutions services, please visit 🌐 www.vednovaitsolution.in or call us at 📞 +91 99740 37039.";
  }
};

const MyCustomChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [adminOnline, setAdminOnline] = useState(false);
  const [showDefaultQuestions, setShowDefaultQuestions] = useState(true);
  const [showSidePanel, setShowSidePanel] = useState(true);
  const [isConnected, setIsConnected] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Use generateUserId to keep a consistent ID on this device/browser
  const userId = useRef(localStorage.getItem('vednova_user_id') || `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

  // Ensure userId is saved to localStorage for persistence across tabs/sessions
  useEffect(() => {
    if (!localStorage.getItem('vednova_user_id')) {
      localStorage.setItem('vednova_user_id', userId.current);
    }
  }, []);

  // Default questions for first-time users
  const defaultQuestions = [
    "What services do you offer?",
    "How much does a website cost?",
    "Can I get your contact details?"
  ];

  // Handle default question click
  const handleDefaultQuestionClick = (question: string) => {
    setShowDefaultQuestions(false);

    // Mark that user has chatted before
    localStorage.setItem('user_has_chatted_before', 'true');

    // Send message to API
    const userMessage: Message = {
      id: generateMessageId('user'),
      text: question,
      sender: 'user',
      timestamp: new Date(),
      userId: userId.current
    };

    sendMessage(userMessage).then(() => {
      // Refresh messages from DB instead of local state manipulation
      fetchMessages();
    });

    setInputMessage('');
    setIsTyping(true);

    // Handle response based on admin status
    if (adminOnline) {
      // Admin is online - wait for admin response
      console.log('Admin is online, waiting for admin response');
    } else {
      // Admin is offline - send AI response
      setTimeout(async () => {
        const responseText = await getAIAssistantResponse(question);
        const aiResponse: Message = {
          id: generateMessageId('bot'),
          text: responseText,
          sender: 'bot',
          timestamp: new Date(),
          userId: userId.current
        };

        saveMessageToDB(aiResponse).then(() => {
          fetchMessages();
        });
      }, 1000);
    }
  };

  // Handle side panel question click - opens chatbot and sends message
  const handleSidePanelQuestionClick = (question: string) => {
    setShowSidePanel(false);
    setIsOpen(true);

    // Mark that user has chatted before
    localStorage.setItem('user_has_chatted_before', 'true');

    // Send message to API
    const userMessage: Message = {
      id: generateMessageId('user'),
      text: question,
      sender: 'user',
      timestamp: new Date(),
      userId: userId.current
    };

    sendMessage(userMessage).then(() => {
      fetchMessages();
    });

    setInputMessage('');
    setIsTyping(true);
    setShowDefaultQuestions(false);

    // Add thank you message after first message
    if (messages.length === 0) {
      setTimeout(() => {
        const thankYouMessage: Message = {
          id: generateMessageId('bot'),
          text: "Thank you for your message! We'll get back to you shortly. In the meantime, feel free to ask about our services, pricing, or contact information.",
          sender: 'bot',
          timestamp: new Date(),
          userId: userId.current
        };

        saveMessageToDB(thankYouMessage).then(() => {
          fetchMessages();
        });
        setIsTyping(false);
      }, 1000);
      return;
    }

    // Handle response based on admin status
    if (adminOnline) {
      // Admin is online - wait for admin response
      console.log('Admin is online, waiting for admin response');
    } else {
      // Admin is offline - send AI response
      setTimeout(async () => {
        const responseText = await getAIAssistantResponse(question);
        const aiResponse: Message = {
          id: generateMessageId('bot'),
          text: responseText,
          sender: 'bot',
          timestamp: new Date(),
          userId: userId.current
        };

        saveMessageToDB(aiResponse).then(() => {
          fetchMessages();
        });
        setIsTyping(false);
      }, 1000);
    }
  };

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Handle wheel scroll events to prevent page scroll when cursor is in chatbot
  const handleChatScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isScrollingUp = e.deltaY < 0;
    const isScrollingDown = e.deltaY > 0;

    // Check if we're at the scroll limits
    const isAtTop = element.scrollTop <= 0;
    const isAtBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 5;

    // Always prevent page scroll when cursor is in chatbot
    e.preventDefault();
    e.stopPropagation();

    // If we're at limits and trying to scroll further, don't allow any scroll
    if ((isScrollingUp && isAtTop) || (isScrollingDown && isAtBottom)) {
      return; // Don't scroll at all
    }

    // Allow normal scrolling within chatbot by manually scrolling
    element.scrollTop += e.deltaY;
  };

  // Handle touch scroll events for mobile
  const handleChatTouchScroll = (e: React.TouchEvent<HTMLDivElement>) => {
    // Prevent page scroll when touching in chatbot
    e.preventDefault();
    e.stopPropagation();
  };

  // Prevent body scroll when chatbot is open
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when chatbot is open
      document.body.style.overflow = 'hidden';
    } else {
      // Restore body scroll when chatbot is closed
      document.body.style.overflow = '';
    }

    // Cleanup function to restore scroll on unmount
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Function to fetch messages from API
  const fetchMessages = async () => {
    try {
      const dbMessages = await getMessages(userId.current);

      setMessages(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(dbMessages)) {
          return dbMessages;
        }
        return prev;
      });
      setIsConnected(true);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching messages from API:', error);
      setIsConnected(false);
      setIsLoading(false);
    }
  };

  // Load messages from API on component mount and initialize website scanner
  useEffect(() => {
    const hasUserChattedBefore = localStorage.getItem('user_has_chatted_before');

    // Initial fetch
    fetchMessages();

    // Set up polling interval (every 3 seconds)
    const pollInterval = setInterval(fetchMessages, 3000);

    // Hide default questions if user has chatted before
    if (hasUserChattedBefore === 'true') {
      setShowDefaultQuestions(false);
      setShowSidePanel(false);
    }

    // Initialize website scanner
    websiteScanner.scanWebsite().then(data => {
      console.log('Website scanner initialized with', data.pages.length, 'pages');
    }).catch(error => {
      console.error('Error initializing website scanner:', error);
    });

    return () => clearInterval(pollInterval);
  }, []);

  // We no longer save messages to localStorage as we use the database

  // Monitor admin status
  useEffect(() => {
    const checkAdminStatus = () => {
      const status = isAdminOnline();
      console.log('Admin status check:', status);
      setAdminOnline(status);
    };

    checkAdminStatus();
    const interval = setInterval(checkAdminStatus, 1000);

    // Listen for admin status changes
    const handleStatusChange = () => {
      checkAdminStatus();
    };

    window.addEventListener('admin_status_changed', handleStatusChange);
    window.addEventListener('storage', handleStatusChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('admin_status_changed', handleStatusChange);
      window.removeEventListener('storage', handleStatusChange);
    };
  }, []);



  // Save messages to API - simplified to use direct sendMessage calls instead of bulk sync
  const saveMessageToDB = async (message: Message) => {
    try {
      await sendMessage(message);
      console.log('Message sent to database:', message.id);
    } catch (error) {
      console.error('Error saving message to database:', error);
    }
  };

  // Handle sending messages
  const handleSendMessage = () => {
    if (inputMessage.trim() === '') return;

    // Hide default questions when user sends any message
    setShowDefaultQuestions(false);

    // Mark that user has chatted before
    localStorage.setItem('user_has_chatted_before', 'true');

    const userMessage: Message = {
      id: generateMessageId('user'),
      text: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date(),
      userId: userId.current
    };

    const updatedMessages = [...messages, userMessage];
    saveMessageToDB(userMessage).then(() => {
      fetchMessages();
    });

    setInputMessage('');
    setIsTyping(true);

    // Add thank you message after first message if needed (moved to server-side ideally, but keeping UI logic for now)
    if (messages.length === 0) {
      setTimeout(() => {
        const thankYouMessage: Message = {
          id: generateMessageId('bot'),
          text: "Thank you for your message! We'll get back to you shortly. In the meantime, feel free to ask about our services, pricing, or contact information.",
          sender: 'bot',
          timestamp: new Date(),
          userId: userId.current
        };

        saveMessageToDB(thankYouMessage).then(() => {
          fetchMessages();
        });
        setIsTyping(false);
      }, 1000);
      return;
    }

    // Handle response based on admin status
    setTimeout(() => {
      console.log('Checking admin status:', adminOnline);
      if (adminOnline) {
        // Admin is online - poll will pick up admin response
        setIsTyping(true);

        // Remove typing indicator after 10 seconds if no admin response
        setTimeout(() => {
          setIsTyping(false);
        }, 10000);
      } else {
        // Admin is offline - send AI assistant response
        console.log('Admin is offline, sending AI response');
        const userMessageText = userMessage.text.toLowerCase();

        setTimeout(async () => {
          const responseText = await getAIAssistantResponse(userMessageText);
          const botMessage: Message = {
            id: generateMessageId('bot'),
            text: responseText,
            sender: 'bot',
            timestamp: new Date(),
            userId: userId.current
          };

          saveMessageToDB(botMessage).then(() => {
            fetchMessages();
          });
          setIsTyping(false);
        }, 0);
      }
    }, 1000);
  };
  // Handle Enter key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  return (
    <>
      {/* Floating Chat Button and Side Panel (Responsive) */}
      {!isOpen && (
        <div className="fixed bottom-4 right-2 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
          {/* Side Panel - Show when chat is closed */}
          {showSidePanel && (
            <div className="mb-4 w-[calc(100vw-24px)] sm:w-80 max-w-[320px] animate-bounceIn">
              <div className="flex items-center justify-between mb-2">
                <div />
                <Button
                  onClick={() => setShowSidePanel(false)}
                  className="text-gray-600 bg-[#FFFBF0] hover:bg-[#FFFBF0] p-1 h-7 w-7 rounded-full shadow-md border border-gray-200"
                  variant="ghost"
                  size="sm"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                {defaultQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleSidePanelQuestionClick(question)}
                    className="w-full text-left p-3 bg-[#FFFBF0] rounded-lg border border-gray-300 text-sm text-gray-700 transition-all duration-300 cursor-pointer hover:border-[#654321] hover:shadow-sm animate-bounceIn"
                    style={{ animationDelay: `${index * 0.2}s` }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Button */}
          <Button
            onClick={() => setIsOpen(true)}
            className="bg-transparent hover:bg-transparent text-white rounded-full p-0 transition-all duration-300 h-auto w-auto"
          >
            {/* Wall-E Cartoon icon */}
            <img
              src="/frontend/output-onlinegiftools.gif"
              alt="Robot"
              className="w-24 h-24 sm:w-32 sm:h-32"
            />
          </Button>
        </div>
      )}

      {/* Mobile Full Screen Chat */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] bg-white sm:hidden h-[100dvh]">
          <Card className="w-full h-full shadow-2xl border-0 rounded-none flex flex-col">
            {/* Chat Header */}
            <CardHeader className="bg-[#654321] text-white p-4 flex flex-row justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-semibold">VedNova Support</CardTitle>
              </div>
              <Button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 p-2 h-8 w-8"
                variant="ghost"
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            {/* Chat Messages */}
            {!isMinimized && (
              <>
                <CardContent
                  id="chat-messages-container"
                  className="flex-1 overflow-y-auto p-4"
                  onWheel={handleChatScroll}
                  onTouchMove={handleChatTouchScroll}
                >
                  {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <p className="text-gray-500 text-sm">Loading chat...</p>
                    </div>
                  ) : !isConnected ? (
                    <div className="flex flex-col justify-center items-center h-full text-center p-4">
                      <p className="text-red-500 text-sm mb-2">Connection Error</p>
                      <p className="text-gray-500 text-xs">Could not connect to the database. Please check your server and network.</p>
                      <Button onClick={fetchMessages} variant="outline" size="sm" className="mt-4">Retry</Button>
                    </div>
                  ) : (
                    <>
                      {/* Default Questions - Show only when no messages and chat is first opened */}
                      {showDefaultQuestions && messages.length === 0 && (
                        <div className="space-y-2 mb-4 animate-fadeIn">
                          <p className="text-sm text-gray-600 mb-3">How can I help you today?</p>
                          {defaultQuestions.map((question, index) => (
                            <button
                              key={index}
                              onClick={() => handleDefaultQuestionClick(question)}
                              className="w-full text-left p-3 rounded-lg border border-gray-300 text-sm text-gray-700 transition-all duration-300 cursor-pointer hover:border-[#654321] hover:shadow-sm animate-fadeIn"
                              style={{ animationDelay: `${(index + 1) * 0.1}s` }}
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      )}

                      {messages.map((message, index) => (
                        <div
                          key={message.id}
                          className={`mb-4 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg border ${message.sender === 'user'
                              ? 'text-[#654321] border-[#654321]'
                              : 'text-gray-800 border-gray-300'
                              }`}
                          >
                            <p className="text-sm" style={{ whiteSpace: 'pre-line' }}>{message.text}</p>

                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs opacity-70">
                                {message.timestamp.toLocaleTimeString()}
                              </p>
                              {message.edited && (
                                <span className="text-xs text-orange-400 font-medium">(edited)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Typing Indicator */}
                      {isTyping && (
                        <div className="flex justify-start mb-4">
                          <div className="bg-gray-100 text-gray-800 p-3 rounded-lg">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div ref={messagesEndRef} />
                </CardContent>

                {/* Chat Input */}
                <div
                  className="p-4 border-t border-gray-200 bg-white shrink-0"
                  style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}
                >
                  <div className="flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type here and press enter.."
                      className="flex-1 border-[#654321] focus:border-[#654321]"
                      onWheel={(e) => e.stopPropagation()}
                    />
                    <Button
                      onClick={handleSendMessage}
                      className="bg-[#654321] hover:bg-[#7a5230] text-white p-2 flex-shrink-0"
                      size="sm"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Desktop Chat Window */}
      {isOpen && (
        <div className="hidden sm:block fixed bottom-6 right-6 z-50">
          <Card className="w-96 h-[500px] shadow-2xl border-2 border-[#654321]">
            {/* Chat Header */}
            <CardHeader className="bg-[#654321] text-white p-4 flex flex-row justify-between items-center">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-semibold">VedNova Support</CardTitle>
              </div>
              <Button
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 p-2 h-8 w-8"
                variant="ghost"
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            {/* Chat Messages Desktop */}
            {!isMinimized && (
              <>
                <CardContent
                  id="chat-messages-container"
                  className="flex-1 overflow-y-auto p-4 h-[350px]"
                  onWheel={handleChatScroll}
                  onTouchMove={handleChatTouchScroll}
                >
                  {isLoading ? (
                    <div className="flex justify-center items-center h-full">
                      <p className="text-gray-500 text-sm">Loading chat...</p>
                    </div>
                  ) : !isConnected ? (
                    <div className="flex flex-col justify-center items-center h-full text-center p-4">
                      <p className="text-red-500 text-sm mb-2">Connection Error</p>
                      <p className="text-gray-500 text-xs">Could not connect to the database. Please check your server and network.</p>
                      <Button onClick={fetchMessages} variant="outline" size="sm" className="mt-4">Retry</Button>
                    </div>
                  ) : (
                    <>
                      {/* Default Questions - Show only when no messages and chat is first opened */}
                      {showDefaultQuestions && messages.length === 0 && (
                        <div className="space-y-2 mb-4 animate-fadeIn">
                          <p className="text-sm text-gray-600 mb-3">How can I help you today?</p>
                          {defaultQuestions.map((question, index) => (
                            <button
                              key={index}
                              onClick={() => handleDefaultQuestionClick(question)}
                              className="w-full text-left p-3 rounded-lg border border-gray-300 text-sm text-gray-700 transition-all duration-300 cursor-pointer hover:border-[#654321] hover:shadow-sm animate-fadeIn"
                              style={{ animationDelay: `${(index + 1) * 0.1}s` }}
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      )}

                      {messages.map((message, index) => (
                        <div
                          key={message.id}
                          className={`mb-4 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                          style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg border ${message.sender === 'user'
                              ? 'text-[#654321] border-[#654321]'
                              : 'text-gray-800 border-gray-300'
                              }`}
                          >
                            <p className="text-sm" style={{ whiteSpace: 'pre-line' }}>{message.text}</p>

                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-xs opacity-70">
                                {message.timestamp.toLocaleTimeString()}
                              </p>
                              {message.edited && (
                                <span className="text-xs text-orange-400 font-medium">(edited)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* Typing Indicator */}
                      {isTyping && (
                        <div className="flex justify-start mb-4">
                          <div className="bg-gray-100 text-gray-800 p-3 rounded-lg">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <div ref={messagesEndRef} />
                </CardContent>

                {/* Chat Input Desktop */}
                <div className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type here and press enter.."
                      className="flex-1 border-[#654321] focus:border-[#654321]"
                      onWheel={(e) => e.stopPropagation()}
                    />
                    <Button
                      onClick={handleSendMessage}
                      className="bg-[#654321] hover:bg-[#7a5230] text-white p-2"
                      size="sm"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </>
  );
};

export default MyCustomChat;