
import api from "./api";

const chatService = {
    // Get all conversations for logged-in user
    getInbox: async () => {
        const response = await api.get("/chats/inbox");
        return response.data;
    },

    // Get messages in a conversation
    getMessages: async (conversationId) => {
        const response = await api.get(
            `/chats/${conversationId}/messages`
        );
        return response.data;
    },

    // Send a message
    sendMessage: async (conversationId, message) => {
        const response = await api.post(
            `/chats/${conversationId}/messages`,
            { message }
        );
        return response.data;
    }
};

export default chatService;
