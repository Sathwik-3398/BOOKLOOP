import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import chatService from "../services/chatService";
import { useAuth } from "../context/AuthContext";
import "./Chat.css";

function Chat() {
    const { id } = useParams();
    const { user } = useAuth();

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const chatBoxRef = useRef(null);

    const loadMessages = useCallback(async () => {
        try {
            const data = await chatService.getMessages(id);
            setMessages(data.messages || []);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load messages."
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        setLoading(true);
        loadMessages();

        const interval = setInterval(loadMessages, 3000);

        return () => clearInterval(interval);
    }, [loadMessages]);

    useEffect(() => {
        const chatBox = chatBoxRef.current;

        if (chatBox) {
            chatBox.scrollTo({
                top: chatBox.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();

        const messageToSend = message.trim();

        if (!messageToSend || sending) return;

        try {
            setSending(true);
            setError("");

            await chatService.sendMessage(id, messageToSend);

            setMessage("");
            await loadMessages();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to send message."
            );
        } finally {
            setSending(false);
        }
    };

    if (loading) {
        return (
            <main className="chat-page">
                <div className="chat-loading">Loading conversation...</div>
            </main>
        );
    }

    return (
        <main className="chat-page">
            <div className="chat-container">

                <header className="chat-header">
                    <Link to="/inbox" className="back-link">
                        ← Inbox
                    </Link>

                    <div>
                        <h2>BookLoop Chat</h2>
                        <p>Discuss your book exchange</p>
                    </div>
                </header>

                {error && <p className="error-message">{error}</p>}

                <div className="chat-messages" ref={chatBoxRef}>
                    {messages.length === 0 ? (
                        <div className="empty-chat">
                            <p>No messages yet.</p>
                            <span>Start the conversation!</span>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isMine =
                                Number(msg.sender_id) ===
                                Number(user?.user_id);

                            return (
                                <div
                                    key={msg.message_id}
                                    className={`message-row ${
                                        isMine
                                            ? "my-message-row"
                                            : "their-message-row"
                                    }`}
                                >
                                    <div
                                        className={`message-bubble ${
                                            isMine
                                                ? "my-message"
                                                : "their-message"
                                        }`}
                                    >
                                        {!isMine && (
                                            <span className="message-sender">
                                                {msg.sender_name}
                                            </span>
                                        )}

                                        <p>{msg.message}</p>

                                        <span className="message-time">
                                            {new Date(
                                                msg.created_at
                                            ).toLocaleTimeString([], {
                                                hour: "2-digit",
                                                minute: "2-digit"
                                            })}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <form
                    className="chat-input-area"
                    onSubmit={handleSend}
                >
                    <input
                        type="text"
                        placeholder="Type your message..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        disabled={sending}
                    />

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={sending || !message.trim()}
                    >
                        {sending ? "Sending..." : "Send"}
                    </button>
                </form>

            </div>
        </main>
    );
}

export default Chat;