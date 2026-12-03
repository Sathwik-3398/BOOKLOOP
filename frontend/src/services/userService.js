
import api from "./api";

const userService = {
    getMyProfile: async () => {
        const response = await api.get("/users/profile");
        return response.data;
    },

    updateProfile: async (profileData) => {
        const response = await api.put("/users/profile", profileData);
        return response.data;
    },

    getPublicProfile: async (username) => {
        const response = await api.get(
            `/users/public/${encodeURIComponent(username)}`
        );
        return response.data;
    }
};

export default userService;
