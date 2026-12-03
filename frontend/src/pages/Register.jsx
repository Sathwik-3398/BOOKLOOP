
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        username: "",
        email: "",
        phone: "",
        password: "",
        bio: "",
        city: "",
        state: "",
        country: "India",
        website: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await register(form);

            navigate("/login", {
                replace: true,
                state: {
                    message: "Account created successfully! Please log in."
                }
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit}>
                <p className="eyebrow">JOIN THE COMMUNITY</p>
                <h1>Create Your BookLoop Account</h1>
                <p className="auth-description">
                    Create your account and set up your reader profile.
                </p>

                {error && <p className="error-message">{error}</p>}

                <h3>Account Details</h3>

                <label>Full Name *</label>
                <input
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <label>Username</label>
                <input
                    name="username"
                    placeholder="e.g. sathwik_123 (optional)"
                    value={form.username}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={30}
                />

                <label>Email Address *</label>
                <input
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />

                <label>Phone Number</label>
                <input
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={handleChange}
                />

                <label>Password *</label>
                <input
                    name="password"
                    type="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                />

                <h3>Reader Profile</h3>

                <label>About You</label>
                <textarea
                    name="bio"
                    placeholder="Tell other readers a little about yourself..."
                    value={form.bio}
                    onChange={handleChange}
                    rows={3}
                    maxLength={500}
                />

                <label>City</label>
                <input
                    name="city"
                    placeholder="Enter your city"
                    value={form.city}
                    onChange={handleChange}
                />

                <label>State</label>
                <input
                    name="state"
                    placeholder="Enter your state"
                    value={form.state}
                    onChange={handleChange}
                />

                <label>Country</label>
                <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                />

                <label>Website (Optional)</label>
                <input
                    name="website"
                    type="url"
                    placeholder="https://example.com"
                    value={form.website}
                    onChange={handleChange}
                />

                <button
                    className="primary-button full-button"
                    disabled={loading}
                >
                    {loading ? "Creating account..." : "Create Account"}
                </button>

                <p className="auth-switch">
                    Already registered? <Link to="/login">Login</Link>
                </p>
            </form>
        </main>
    );
}

export default Register;
