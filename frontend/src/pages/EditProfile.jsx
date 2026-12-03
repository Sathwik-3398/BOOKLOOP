
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import userService from "../services/userService";

function EditProfile() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        username: "",
        phone: "",
        email: "",
        bio: "",
        city: "",
        state: "",
        country: "India",
        website: "",
        profile_image: "",
        cover_image: "",
        show_phone: false,
        show_email: false
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await userService.getMyProfile();
                setFormData((previous) => ({
                    ...previous,
                    ...data.user
                }));
            } catch (err) {
                setError(
                    err.response?.data?.message || "Unable to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const data = await userService.updateProfile(formData);

            if (data.user) {
                localStorage.setItem("user", JSON.stringify(data.user));
            }

            setSuccess("Profile updated successfully!");

            setTimeout(() => {
                navigate("/profile");
            }, 1000);
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <main className="section">Loading...</main>;

    return (
        <main className="edit-profile-page">
            <div className="edit-profile-container">
                <div className="edit-profile-heading">
                    <h1>Edit Your Profile</h1>
                    <p>Make your BookLoop profile yours.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <section className="edit-profile-section">
                        <h2>Personal Information</h2>

                        <label>Full Name</label>
                        <input
                            name="name"
                            value={formData.name || ""}
                            onChange={handleChange}
                            required
                        />

                        <label>Username</label>
                        <input
                            name="username"
                            value={formData.username || ""}
                            onChange={handleChange}
                            required
                        />

                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email || ""}
                            onChange={handleChange}
                            required
                        />

                        <label>Phone Number</label>
                        <input
                            name="phone"
                            value={formData.phone || ""}
                            onChange={handleChange}
                        />

                        <label>Bio</label>
                        <textarea
                            name="bio"
                            value={formData.bio || ""}
                            onChange={handleChange}
                            placeholder="Tell other readers about yourself..."
                            maxLength={500}
                            rows={4}
                        />
                    </section>

                    <section className="edit-profile-section">
                        <h2>Location & Website</h2>

                        <label>City</label>
                        <input
                            name="city"
                            value={formData.city || ""}
                            onChange={handleChange}
                        />

                        <label>State</label>
                        <input
                            name="state"
                            value={formData.state || ""}
                            onChange={handleChange}
                        />

                        <label>Country</label>
                        <input
                            name="country"
                            value={formData.country || ""}
                            onChange={handleChange}
                        />

                        <label>Website</label>
                        <input
                            name="website"
                            type="url"
                            value={formData.website || ""}
                            onChange={handleChange}
                            placeholder="https://example.com"
                        />
                    </section>

                    <section className="edit-profile-section">
                        <h2>Profile Images</h2>
                        <p className="edit-profile-note">
                            Add image URLs for now. We'll implement actual
                            photo uploads separately.
                        </p>

                        <label>Profile Image URL</label>
                        <input
                            name="profile_image"
                            type="url"
                            value={formData.profile_image || ""}
                            onChange={handleChange}
                            placeholder="https://example.com/profile.jpg"
                        />

                        <label>Cover Image URL</label>
                        <input
                            name="cover_image"
                            type="url"
                            value={formData.cover_image || ""}
                            onChange={handleChange}
                            placeholder="https://example.com/cover.jpg"
                        />
                    </section>

                    <section className="edit-profile-section">
                        <h2>Privacy Settings</h2>
                        <p className="edit-profile-note">
                            Choose what other BookLoop members can see.
                        </p>

                        <label className="privacy-option">
                            <input
                                type="checkbox"
                                name="show_phone"
                                checked={Boolean(formData.show_phone)}
                                onChange={handleChange}
                            />
                            Show my phone number on my public profile
                        </label>

                        <label className="privacy-option">
                            <input
                                type="checkbox"
                                name="show_email"
                                checked={Boolean(formData.show_email)}
                                onChange={handleChange}
                            />
                            Show my email on my public profile
                        </label>
                    </section>

                    {error && <p className="error-message">{error}</p>}
                    {success && <p className="success-message">{success}</p>}

                    <div className="edit-profile-actions">
                        <button
                            type="button"
                            className="cancel-profile-button"
                            onClick={() => navigate("/profile")}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-profile-button"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default EditProfile;
