
import { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ChatMessages from './components/ChatMessages';
import ChatInput from './components/ChatInput';
import './index.css';

const SESSIONS_KEY = 'support_bot_sessions';
const BACKEND_URL = 'http://localhost:3001';

function App() {
  const [config] = useState({
    botName: 'Support Assistant',
  });

  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    localStorage.removeItem('support_bot_config');

    const savedSessions = localStorage.getItem(SESSIONS_KEY);

    if (savedSessions) {
      try {
        const saved = JSON.parse(savedSessions);

        if (Array.isArray(saved) && saved.length > 0) {
          setSessions(saved);
          setActiveSessionId(saved[0].id);
          return;
        }
      } catch {
        localStorage.removeItem(SESSIONS_KEY);
      }
    }

    const id = Date.now().toString();

    const firstSession = {
      id,
      title: 'New conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    };

    setSessions([firstSession]);
    setActiveSessionId(id);

    localStorage.setItem(
      SESSIONS_KEY,
      JSON.stringify([firstSession])
    );
  }, []);

  const createNewSession = useCallback(() => {
    const id = Date.now().toString();

    const newSession = {
      id,
      title: 'New conversation',
      messages: [],
      createdAt: new Date().toISOString(),
    };

    setSessions(prev => {
      const updated = [newSession, ...prev];
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
      return updated;
    });

    setActiveSessionId(id);
  }, []);

  const activeSession = sessions.find(
    session => session.id === activeSessionId
  );

  const updateSession = useCallback((id, messages) => {
    setSessions(prev => {
      const updated = prev.map(session => {
        if (session.id !== id) return session;

        let title = session.title;

        if (title === 'New conversation' && messages.length > 0) {
          const firstUser = messages.find(
            message => message.role === 'user'
          );

          if (firstUser) {
            title =
              firstUser.content.slice(0, 40) +
              (firstUser.content.length > 40 ? '...' : '');
          }
        }

        return { ...session, messages, title };
      });

      localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const sendMessage = useCallback(async (userText) => {
    if (!userText.trim() || !activeSession || isStreaming) {
      return;
    }

    setIsStreaming(true);

    const userMsg = {
      role: 'user',
      content: userText,
      timestamp: new Date().toISOString(),
    };

    const botMsg = {
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      id: `bot-${Date.now()}`,
      streaming: true,
    };

    const updatedMessages = [
      ...activeSession.messages,
      userMsg,
      botMsg,
    ];

    updateSession(activeSession.id, updatedMessages);

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages
            .filter(message => message.role === 'user' || message.role === 'assistant')
            .filter(message => !message.streaming)
            .map(({ role, content }) => ({ role, content })),
          systemPrompt:
            'You are a helpful and professional customer support assistant. Answer clearly and politely. If you do not know something, say so honestly.',
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No response stream received.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let botReply = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const event of events) {
          const line = event
            .split('\n')
            .find(item => item.startsWith('data: '));

          if (!line) continue;

          const data = line.slice(6);

          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            botReply += parsed.content || '';

            const currentMessages = [
              ...updatedMessages.slice(0, -1),
              {
                ...botMsg,
                content: botReply,
                streaming: true,
              },
            ];

            updateSession(activeSession.id, currentMessages);
          } catch {
            // Ignore incomplete SSE events.
          }
        }
      }

      const finalMessages = [
        ...updatedMessages.slice(0, -1),
        {
          ...botMsg,
          content: botReply || 'No response received from AI.',
          streaming: false,
        },
      ];

      updateSession(activeSession.id, finalMessages);

    } catch (error) {
      console.error('Chat Error:', error);

      const errorMessages = [
        ...updatedMessages.slice(0, -1),
        {
          ...botMsg,
          content: 'AI se connection nahi ho pa raha. Please check that Ollama and the backend server are running.',
          streaming: false,
        },
      ];

      updateSession(activeSession.id, errorMessages);

    } finally {
      setIsStreaming(false);
    }
  }, [activeSession, isStreaming, updateSession]);

  const clearSession = useCallback(() => {
    if (!activeSession) return;
    updateSession(activeSession.id, []);
  }, [activeSession, updateSession]);

  return (
    <div className="app">
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={createNewSession}
        onOpenSettings={() => {
          alert('Ollama local AI is connected through the backend.');
        }}
      />

      <main className="main-content">
        <TopBar
          botName={config.botName}
          isConnected={true}
          onOpenSettings={() => {
            alert('Ollama local AI is connected through the backend.');
          }}
          onClear={clearSession}
        />

        <ChatMessages
          messages={activeSession?.messages || []}
          isStreaming={isStreaming}
          onChipClick={sendMessage}
        />

        <ChatInput
          onSend={sendMessage}
          disabled={!activeSession || isStreaming}
          isStreaming={isStreaming}
          placeholder="Ask me anything..."
        />
      </main>
    </div>
  );
}

export default App;
