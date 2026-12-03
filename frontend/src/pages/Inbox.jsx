import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import chatService from "../services/chatService";
import { useAuth } from "../context/AuthContext";
import "./Inbox.css";

function formatTime(date) {
    if (!date) return "";

    const messageDate = new Date(date);

    if (Number.isNaN(messageDate.getTime())) return "";

    const today = new Date();

    if (messageDate.toDateString() === today.toDateString()) {
        return messageDate.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    return messageDate.toLocaleDateString([], {
        day: "numeric",
        month: "short"
    });
}

function getBookTitle(book) {
    if (!book) return "Book exchange";

    if (typeof book === "string") return book;

    return book.title || "Book exchange";
}

function Inbox() {
    const { user } = useAuth();

    const [conversations, setConversations] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");

    const messageBoxRef = useRef(null);

    const loadInbox = useCallback(async () => {
        try {
            const data = await chatService.getInbox();
            const list = data.conversations || [];

            setConversations(list);

            setSelectedId((currentId) => {
                if (
                    currentId &&
                    list.some(
                        (conversation) =>
                            Number(conversation.conversation_id) ===
                            Number(currentId)
                    )
                ) {
                    return currentId;
                }

                return list.length
                    ? list[0].conversation_id
                    : null;
            });

            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load your inbox."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const loadMessages = useCallback(async (conversationId) => {
        if (!conversationId) {
            setMessages([]);
            return;
        }

        try {
            const data = await chatService.getMessages(conversationId);
            setMessages(data.messages || []);
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to load messages."
            );
        }
    }, []);

    useEffect(() => {
        loadInbox();

        const interval = setInterval(loadInbox, 5000);

        return () => clearInterval(interval);
    }, [loadInbox]);

    useEffect(() => {
        if (!selectedId) {
            setMessages([]);
            return;
        }

        let active = true;

        const fetchMessages = async () => {
            try {
                const data = await chatService.getMessages(selectedId);

                if (active) {
                    setMessages(data.messages || []);
                    setError("");
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load messages."
                    );
                }
            } finally {
                if (active) {
                    setMessagesLoading(false);
                }
            }
        };

        setMessages([]);
        setMessagesLoading(true);
        fetchMessages();

        const interval = setInterval(fetchMessages, 3000);

        return () => {
            active = false;
            clearInterval(interval);
        };
    }, [selectedId]);

    useEffect(() => {
        const messageBox = messageBoxRef.current;

        if (messageBox) {
            messageBox.scrollTo({
                top: messageBox.scrollHeight,
                behavior: "smooth"
            });
        }
    }, [messages]);

    const selectedConversation = conversations.find(
        (conversation) =>
            Number(conversation.conversation_id) === Number(selectedId)
    );

    const filteredConversations = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        if (!searchText) return conversations;

        return conversations.filter((conversation) => {
            const name = conversation.other_user_name || "";
            const requestedBook = getBookTitle(
                conversation.requested_book
            );
            const offeredBook = getBookTitle(
                conversation.offered_book
            );

            return (
                name.toLowerCase().includes(searchText) ||
                requestedBook.toLowerCase().includes(searchText) ||
                offeredBook.toLowerCase().includes(searchText)
            );
        });
    }, [conversations, search]);

    const handleSend = async (e) => {
        e.preventDefault();

        const messageToSend = message.trim();

        if (!messageToSend || !selectedId || sending) return;

        try {
            setSending(true);
            setError("");

            await chatService.sendMessage(selectedId, messageToSend);

            setMessage("");

            await loadMessages(selectedId);
            await loadInbox();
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
            <main className="inbox-page">
                <div className="chat-loading">Loading your inbox...</div>
            </main>
        );
    }

    return (
        <main className="inbox-page">
            <div className="inbox-container">

                <aside className="inbox-sidebar">
                    <div className="inbox-sidebar-header">
                        <div>
                            <p className="eyebrow">BOOKLOOP MESSAGES</p>
                            <h1>Inbox</h1>
                        </div>

                        <span className="conversation-count">
                            {conversations.length}
                        </span>
                    </div>

                    <input
                        className="inbox-search"
                        type="text"
                        placeholder="Search conversations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="conversation-list">
                        {filteredConversations.length === 0 ? (
                            <div className="empty-inbox">
                                <h3>No conversations found</h3>
                                <p>
                                    Your book exchange conversations
                                    will appear here.
                                </p>
                            </div>
                        ) : (
                            filteredConversations.map((conversation) => {
                                const isSelected =
                                    Number(selectedId) ===
                                    Number(conversation.conversation_id);

                                return (
                                    <button
                                        type="button"
                                        key={conversation.conversation_id}
                                        className={`conversation-item ${
                                            isSelected ? "active" : ""
                                        }`}
                                        onClick={() =>
                                            setSelectedId(
                                                conversation.conversation_id
                                            )
                                        }
                                    >
                                        <div className="conversation-avatar">
                                            {(conversation.other_user_name ||
                                                "U")
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="conversation-details">
                                            <div className="conversation-top">
                                                <strong>
                                                    {conversation.other_user_name ||
                                                        "BookLoop user"}
                                                </strong>

                                                <span className="conversation-time">
                                                    {formatTime(
                                                        conversation.last_message_time ||
                                                        conversation.created_at
                                                    )}
                                                </span>
                                            </div>

                                            <p className="book-preview">
                                                {getBookTitle(
                                                    conversation.requested_book
                                                )}
                                            </p>

                                            <div className="conversation-bottom">
                                                <span className="conversation-preview">
                                                    {conversation.last_message ||
                                                        "Start a conversation"}
                                                </span>

                                                {Number(
                                                    conversation.unread_count
                                                ) > 0 && (
                                                    <span className="unread-badge">
                                                        {conversation.unread_count}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </aside>

                <section className="inbox-chat">
                    {!selectedConversation ? (
                        <div className="no-chat-selected">
                            <div className="no-chat-icon">✉</div>
                            <h2>Your messages</h2>
                            <p>
                                Select a conversation to start chatting
                                with another reader.
                            </p>
                        </div>
                    ) : (
                        <>
                            <header className="inbox-chat-header">
                                <div className="chat-user-avatar">
                                    {(selectedConversation.other_user_name ||
                                        "U")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div className="chat-user-info">
                                    <h2>
                                        {selectedConversation.other_user_name ||
                                            "BookLoop user"}
                                    </h2>
                                    <p>BookLoop member</p>
                                </div>

                                <Link
                                    to={`/chat/${selectedConversation.conversation_id}`}
                                    className="open-chat-link"
                                >
                                    Open chat
                                </Link>
                            </header>

                            <div className="chat-book-info">
                                <span>BOOK EXCHANGE</span>
                                <strong>
                                    {getBookTitle(
                                        selectedConversation.requested_book
                                    )}
                                </strong>
                                <span className="exchange-arrow">↔</span>
                                <strong>
                                    {getBookTitle(
                                        selectedConversation.offered_book
                                    )}
                                </strong>
                            </div>

                            {error && (
                                <p className="error-message">{error}</p>
                            )}

                            <div
                                className="inbox-message-area"
                                ref={messageBoxRef}
                            >
                                {messagesLoading ? (
                                    <div className="chat-loading">
                                        Loading messages...
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="empty-chat">
                                        <h3>Start the conversation</h3>
                                        <p>
                                            Send a message to discuss
                                            this book exchange.
                                        </p>
                                    </div>
                                ) : (
                                    messages.map((msg) => {
                                        const isMine =
                                            Number(msg.sender_id) ===
                                            Number(user?.user_id);

                                        return (
                                            <div
                                                key={msg.message_id}
                                                className={`inbox-message-row ${
                                                    isMine ? "sent" : "received"
                                                }`}
                                            >
                                                <div
                                                    className={`inbox-message-bubble ${
                                                        isMine
                                                            ? "sent-bubble"
                                                            : "received-bubble"
                                                    }`}
                                                >
                                                    {!isMine && (
                                                        <span className="message-sender">
                                                            {msg.sender_name}
                                                        </span>
                                                    )}

                                                    <p>{msg.message}</p>

                                                    <span className="inbox-message-time">
                                                        {formatTime(
                                                            msg.created_at
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <form
                                className="inbox-message-form"
                                onSubmit={handleSend}
                            >
                                <input
                                    type="text"
                                    placeholder="Write a message..."
                                    value={message}
                                    onChange={(e) =>
                                        setMessage(e.target.value)
                                    }
                                    disabled={sending}
                                />

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={
                                        sending || !message.trim()
                                    }
                                >
                                    {sending ? "Sending..." : "Send"}
                                </button>
                            </form>
                        </>
                    )}
                </section>

            </div>
        </main>
    );
}

export default Inbox;