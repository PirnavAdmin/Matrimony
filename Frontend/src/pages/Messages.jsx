
import { useEffect, useState, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Heart,
  Search,
  Send,
  MoreVertical,
  MessageCircle,
  CheckCheck,
  Trash2,
  Archive,
  Eraser,
  ArrowLeft,
  ImagePlus,
  Mic,
  MicOff,
  Smile,
} from "lucide-react";

const initialConversations = [
  {
    id: 1,
    name: "Priya Sharma",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200",
    lastMessage: "Hello! How are you?",
    time: "10:30 AM",
    unread: 2,
    messages: [
      {
        id: 1,
        sender: "them",
        text: "Hi! I saw your profile. Nice to meet you!",
        time: "10:25 AM",
      },
      {
        id: 2,
        sender: "me",
        text: "Hello Priya! Nice to meet you too.",
        time: "10:28 AM",
      },
      {
        id: 3,
        sender: "them",
        text: "Hello! How are you?",
        time: "10:30 AM",
      },
    ],
  },
  {
    id: 2,
    name: "Ananya Reddy",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200",
    lastMessage: "Thank you!",
    time: "Yesterday",
    unread: 0,
    messages: [
      {
        id: 1,
        sender: "me",
        text: "Hi Ananya, how are you?",
        time: "Yesterday",
      },
      {
        id: 2,
        sender: "them",
        text: "I'm good, thank you!",
        time: "Yesterday",
      },
    ],
  },
  {
    id: 3,
    name: "Sneha Patel",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200",
    lastMessage: "We can talk tomorrow.",
    time: "Yesterday",
    unread: 1,
    messages: [
      {
        id: 1,
        sender: "them",
        text: "We can talk tomorrow.",
        time: "Yesterday",
      },
    ],
  },
];

function Messages() {
  const location = useLocation();
  const [conversations, setConversations] = useState(() => {
    let savedConversations;
    try {
      const saved = localStorage.getItem("twoheartsMessages");
      savedConversations = saved ? JSON.parse(saved) : initialConversations;
    } catch {
      savedConversations = initialConversations;
    }
    const profile = location.state?.profile;
    if (!profile || savedConversations.some((chat) => chat.name === profile.name)) return savedConversations;
    return [{
      id: `profile-${profile.id}`,
      name: profile.name,
      image: profile.image,
      lastMessage: "Start a conversation",
      time: "New chat",
      unread: 0,
      messages: [],
    }, ...savedConversations];
  });

  const [activeChat, setActiveChat] = useState(() => {
    const profile = location.state?.profile;
    return profile ? conversations.find((chat) => chat.name === profile.name)?.id ?? `profile-${profile.id}` : 1;
  });
  const [message, setMessage] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showChatActions, setShowChatActions] = useState(false);
  const [showingArchived, setShowingArchived] = useState(false);
  const [archivedConversations, setArchivedConversations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("twoheartsArchivedMessages") || "[]");
    } catch {
      return [];
    }
  });

  const chatMessagesRef = useRef(null);
  const photoInputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  // Save conversations in localStorage
  useEffect(() => {
    localStorage.setItem(
      "twoheartsMessages",
      JSON.stringify(conversations)
    );
  }, [conversations]);

  useEffect(() => {
    localStorage.setItem("twoheartsArchivedMessages", JSON.stringify(archivedConversations));
  }, [archivedConversations]);

  // Find selected conversation
  const selectedConversation = conversations.find(
    (chat) => chat.id === activeChat
  );

  // Search conversations
  const filteredConversations = conversations.filter((chat) =>
    chat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Automatically scroll to latest message
  useEffect(() => {
    const messagePane = chatMessagesRef.current;
    if (messagePane) messagePane.scrollTo({ top: messagePane.scrollHeight, behavior: "smooth" });
  }, [selectedConversation?.messages]);

  const appendOutgoingMessage = (content) => {
    if (!selectedConversation) return;
    const newMessage = {
      id: Date.now(),
      sender: "me",
      ...content,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === activeChat
          ? {
              ...chat,
              lastMessage: newMessage.text || "Photo",
              time: newMessage.time,
              messages: [...chat.messages, newMessage],
              unread: 0,
            }
          : chat
      )
    );

  };

  const sendMessage = (e) => {
    e.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || !selectedConversation) return;
    appendOutgoingMessage({ text: trimmedMessage });
    setMessage("");
  };

  const sharePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !selectedConversation || !file.type.startsWith("image/")) return;
    if (file.size > 15 * 1024 * 1024) {
      setVoiceStatus("Choose an image under 15 MB.");
      return;
    }

    try {
      const source = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const photo = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => {
          const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        };
        image.onerror = reject;
        image.src = source;
      });
      appendOutgoingMessage({ image: photo, text: "Photo" });
      setVoiceStatus("");
    } catch {
      setVoiceStatus("That photo could not be attached. Try another image.");
    }
  };

  const toggleVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setVoiceStatus("");
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceStatus("Voice typing is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => { setIsListening(true); setVoiceStatus("Listening… speak now"); };
    recognition.onresult = (event) => {
      const spokenText = event.results?.[0]?.[0]?.transcript?.trim();
      if (spokenText) {
        appendOutgoingMessage({ text: spokenText });
        setVoiceStatus(`Sent: “${spokenText}”`);
      }
    };
    recognition.onerror = () => setVoiceStatus("Could not hear that. Tap the microphone and try again.");
    recognition.onend = () => { recognitionRef.current = null; setIsListening(false); };
    recognitionRef.current = recognition;
    recognition.start();
  };

  // Open conversation
  const openChat = (chatId) => {
    setShowChatActions(false);
    setActiveChat(chatId);

    setConversations((previous) =>
      previous.map((chat) =>
        chat.id === chatId
          ? { ...chat, unread: 0 }
          : chat
      )
    );
  };

  const clearChat = () => {
    if (!selectedConversation) return;
    setConversations((previous) => previous.map((chat) => chat.id === activeChat
      ? { ...chat, messages: [], lastMessage: "Start a conversation", time: "New chat", unread: 0 }
      : chat));
    setShowChatActions(false);
  };

  const deleteChat = () => {
    if (!selectedConversation) return;
    setConversations((previous) => previous.filter((chat) => chat.id !== activeChat));
    setActiveChat(null);
    setShowChatActions(false);
  };

  const archiveChat = () => {
    if (!selectedConversation) return;
    setArchivedConversations((previous) => [
      ...previous.filter((chat) => chat.id !== activeChat), selectedConversation,
    ]);
    setConversations((previous) => previous.filter((chat) => chat.id !== activeChat));
    setActiveChat(null);
    setShowChatActions(false);
  };

  const restoreChat = (chat) => {
    setConversations((previous) => previous.some((item) => item.id === chat.id) ? previous : [chat, ...previous]);
    setArchivedConversations((previous) => previous.filter((item) => item.id !== chat.id));
  };

  return (
    <div className="messages-page">

      {/* HEADER */}
      <header className="messages-header">
        <Link to="/" className="messages-logo">
          <Heart fill="#e84c78" color="#e84c78" />
          <span>TwoHearts</span>
        </Link>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/matches">Find Matches</Link>
          <Link to="/messages" className="active">
            Messages
          </Link>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="messages-container">

        <div className="messages-title">
          <div>
            <h1>Messages</h1>
            <p>
              Connect and communicate with your matches.
            </p>
          </div>

          <MessageCircle size={30} />
        </div>

        <div className="chat-layout">

          {/* LEFT: CONVERSATION LIST */}
          <aside className="conversation-panel">

            <div className="conversation-heading">
              <h2>{showingArchived ? "Archived chats" : "Inbox"}</h2>
              <div className="conversation-heading-actions">
                <button type="button" className="archived-chats-toggle" onClick={() => { setShowingArchived((value) => !value); setActiveChat(null); setShowChatActions(false); }}>
                  {showingArchived ? <ArrowLeft size={15} /> : <Archive size={15} />}
                  {showingArchived ? "Back to chats" : "Archived chats"}
                </button>
                <span>{showingArchived ? archivedConversations.length : conversations.length} Chats</span>
              </div>
            </div>

            <div className="conversation-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
              />
            </div>

            <div className="conversation-list">

              {showingArchived ? (
                archivedConversations.length ? archivedConversations.filter((chat) => chat.name.toLowerCase().includes(searchTerm.toLowerCase())).map((chat) => (
                  <div className="archived-conversation-item" key={chat.id}>
                    <img src={chat.image} alt={chat.name} />
                    <div className="conversation-info"><h3>{chat.name}</h3><p>{chat.lastMessage}</p></div>
                    <button type="button" onClick={() => restoreChat(chat)}>Restore</button>
                  </div>
                )) : <p className="no-conversations">No archived chats.</p>
              ) : filteredConversations.length > 0 ? (
                filteredConversations.map((chat) => (
                  <button
                    type="button"
                    key={chat.id}
                    className={`conversation-item ${
                      activeChat === chat.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => openChat(chat.id)}
                  >
                    <img
                      src={chat.image}
                      alt={chat.name}
                    />

                    <div className="conversation-info">

                      <div className="conversation-user">
                        <h3>{chat.name}</h3>
                        <span>{chat.time}</span>
                      </div>

                      <div className="conversation-last">
                        <p>{chat.lastMessage}</p>

                        {chat.unread > 0 && (
                          <span className="unread-count">
                            {chat.unread}
                          </span>
                        )}
                      </div>

                    </div>
                  </button>
                ))
              ) : (
                <p className="no-conversations">
                  No conversations found.
                </p>
              )}

            </div>
          </aside>

          {/* RIGHT: CHAT WINDOW */}
          <section className="chat-window">

            {selectedConversation ? (
              <>

                {/* CHAT HEADER */}
                <div className="chat-header">

                  <div className="chat-person">
                    <img
                      src={selectedConversation.image}
                      alt={selectedConversation.name}
                    />

                    <div>
                      <h2>
                        {selectedConversation.name}
                      </h2>

                      <span>
                        TwoHearts member
                      </span>
                    </div>
                  </div>

                  <div className="chat-actions-wrap">
                    <button
                      type="button"
                      className="chat-more-button"
                      aria-label="More options"
                      title="More options"
                      aria-expanded={showChatActions}
                      aria-haspopup="menu"
                      onClick={() => setShowChatActions((open) => !open)}
                    >
                      <MoreVertical size={22} />
                    </button>
                    {showChatActions && (
                      <div className="chat-actions-menu" role="menu" aria-label={`Actions for ${selectedConversation.name}`}>
                        <button type="button" role="menuitem" onClick={clearChat}><Eraser size={16} />Clear chat</button>
                        <button type="button" role="menuitem" onClick={archiveChat}><Archive size={16} />Archive chat</button>
                        <button type="button" role="menuitem" className="chat-action-delete" onClick={deleteChat}><Trash2 size={16} />Delete chat</button>
                      </div>
                    )}
                  </div>

                </div>

                {/* CHAT MESSAGES */}
                <div className="chat-messages" ref={chatMessagesRef}>

                  <div className="chat-date-label">
                    Conversation
                  </div>

                  {selectedConversation.messages.map(
                    (msg) => (
                      <div
                        key={msg.id}
                        className={`message-row ${
                          msg.sender === "me"
                            ? "sent"
                            : "received"
                        }`}
                      >
                        <div className="message-bubble">

                          <p>{msg.text}</p>
                          {msg.image && <img className="chat-shared-photo" src={msg.image} alt="Photo shared in chat" />}

                          <span>
                            {msg.time}

                            {msg.sender === "me" && (
                              <CheckCheck size={14} />
                            )}
                          </span>

                        </div>
                      </div>
                    )
                  )}

                </div>

                {/* MESSAGE INPUT */}
                <form
                  className="chat-input-area"
                  onSubmit={sendMessage}
                >

                  <input
                    ref={photoInputRef}
                    className="chat-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={sharePhoto}
                    aria-label="Choose a photo to share"
                  />
                  <button type="button" className="chat-tool-button" onClick={() => photoInputRef.current?.click()} aria-label="Share a photo" title="Share a photo">
                    <ImagePlus size={20} />
                  </button>
                  <button type="button" className={`chat-tool-button ${isListening ? "listening" : ""}`} onClick={toggleVoiceInput} aria-label={isListening ? "Stop voice typing" : "Send a voice message by speaking"} title="Speak to send a message">
                    {isListening ? <MicOff size={19} /> : <Mic size={19} />}
                  </button>
                  <div className="chat-emoji-wrap">
                    <button type="button" className="chat-tool-button" onClick={() => setShowEmojiPicker((open) => !open)} aria-label="Choose a mood emoji" aria-expanded={showEmojiPicker} title="Add a mood emoji">
                      <Smile size={20} />
                    </button>
                    {showEmojiPicker && <div className="chat-emoji-picker" role="group" aria-label="Mood emojis">
                      {["🙂", "😄", "😍", "🥰", "😂", "😎", "😌", "😡", "😢", "🤔", "😴", "🤗"].map((emoji) => (
                        <button type="button" key={emoji} onClick={() => { setMessage((current) => `${current}${current && !current.endsWith(" ") ? " " : ""}${emoji}`); setShowEmojiPicker(false); }} aria-label={`Add ${emoji}`}>{emoji}</button>
                      ))}
                    </div>}
                  </div>

                  <input
                    type="text"
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) =>
                      setMessage(e.target.value)
                    }
                  />

                  <button
                    type="submit"
                    disabled={!message.trim()}
                    aria-label="Send message"
                  >
                    <Send size={19} />
                    Send
                  </button>

                </form>
                {voiceStatus && <p className="chat-voice-status" role="status">{voiceStatus}</p>}

              </>
            ) : (

              <div className="empty-chat">
                <MessageCircle size={55} />

                <h2>{showingArchived ? "Archived chats" : "Select a conversation"}</h2>

                <p>
                  {showingArchived ? "Restore an archived chat to continue the conversation." : "Choose a person from your inbox to start chatting."}
                </p>
              </div>

            )}

          </section>

        </div>
      </main>
    </div>
  );
}

export default Messages;
