
import api from "./api";

const exchangeService = {
    createRequest: async (requestData) => {
        const response = await api.post("/exchanges", requestData);
        return response.data;
    },

    getIncomingRequests: async () => {
        const response = await api.get("/exchanges/incoming");
        return response.data;
    },

    getOutgoingRequests: async () => {
        const response = await api.get("/exchanges/outgoing");
        return response.data;
    },

    acceptRequest: async (id) => {
        const response = await api.put(`/exchanges/${id}/accept`);
        return response.data;
    },

    rejectRequest: async (id) => {
        const response = await api.put(`/exchanges/${id}/reject`);
        return response.data;
    },
};

export default exchangeService;
