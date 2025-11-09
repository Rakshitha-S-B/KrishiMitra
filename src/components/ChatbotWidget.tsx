import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { X, Send, Bot, User as UserIcon } from 'lucide-react';
import { chatbotResponses } from '../lib/mockData';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatbotWidgetProps {
  onClose: () => void;
}

export function ChatbotWidget({ onClose }: ChatbotWidgetProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm your FarmLink AI assistant. I can help you with:\n\n• Current market prices\n• How to list your crops\n• Payment and delivery information\n• Quality grading guidelines\n\nWhat would you like to know?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickQuestions = [
    "What's the price for tomatoes?",
    "How do I list my crops?",
    "Payment information",
    "Quality grading help",
  ];

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Check for keywords in user message
    if (lowerMessage.includes('tomato') || lowerMessage.includes('price tomato')) {
      return chatbotResponses['price tomatoes'];
    }
    if (lowerMessage.includes('onion') || lowerMessage.includes('price onion')) {
      return chatbotResponses['price onions'];
    }
    if (lowerMessage.includes('rice') || lowerMessage.includes('price rice')) {
      return chatbotResponses['price rice'];
    }
    if (lowerMessage.includes('list') || lowerMessage.includes('how to') || lowerMessage.includes('add')) {
      return chatbotResponses['how to list'];
    }
    if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
      return chatbotResponses['payment'];
    }
    if (lowerMessage.includes('deliver') || lowerMessage.includes('shipping')) {
      return chatbotResponses['delivery'];
    }
    if (lowerMessage.includes('quality') || lowerMessage.includes('grade')) {
      return chatbotResponses['quality grade'];
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('assist')) {
      return chatbotResponses['help'];
    }

    // Default response
    return "I can help you with crop prices, listing guidance, payment info, and more. Try asking:\n• 'What's today's price for [crop]?'\n• 'How do I list my products?'\n• 'Payment and delivery process'";
  };

  const handleSend = () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    // Simulate bot typing and response
    setTimeout(() => {
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(input),
        sender: 'bot',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
    }, 800);
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-lg h-[600px] flex flex-col">
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-green-100 p-2 rounded-full">
                <Bot className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <CardTitle>FarmLink AI Assistant</CardTitle>
                <p className="text-sm text-gray-500">Always here to help</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.sender === 'bot' && (
                  <div className="bg-green-100 p-2 rounded-full h-fit">
                    <Bot className="w-4 h-4 text-green-600" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm whitespace-pre-line">{message.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      message.sender === 'user' ? 'text-green-100' : 'text-gray-500'
                    }`}
                  >
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {message.sender === 'user' && (
                  <div className="bg-blue-100 p-2 rounded-full h-fit">
                    <UserIcon className="w-4 h-4 text-blue-600" />
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions */}
          {messages.length === 1 && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Quick questions:</p>
              <div className="grid grid-cols-2 gap-2">
                {quickQuestions.map((q) => (
                  <Button
                    key={q}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickQuestion(q)}
                    className="text-xs h-auto py-2 px-3 whitespace-normal text-left justify-start"
                  >
                    {q}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Ask me anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button onClick={handleSend} size="icon">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
