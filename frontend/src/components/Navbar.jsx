
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, Settings, LogOut } from "lucide-react";

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        setMenuOpen(false);
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                Book<span>Loop</span>
            </Link>

            <div className="nav-links">
                <Link to="/dashboard">Home</Link>
                <Link to="/books">Explore Books</Link>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/add-book">Add Book</Link>
                <Link to="/inbox">Inbox</Link>

                <div className="profile-dropdown">
                    <button
                        className="profile-icon-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Open profile menu"
                        aria-expanded={menuOpen}
                    >
                        {user?.profile_image ? (
                            <img src={user.profile_image} alt="Profile" />
                        ) : (
                            user?.name?.charAt(0).toUpperCase() || "U"
                        )}
                    </button>

                    {menuOpen && (
                        <>
                            <div
                                className="dropdown-overlay"
                                onClick={() => setMenuOpen(false)}
                            />

                            <div className="profile-dropdown-menu">
                                <div className="dropdown-user-info">
                                    <strong>{user?.name}</strong>
                                    <span>@{user?.username}</span>
                                </div>

                                <Link
                                    to="/profile"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <User size={17} />
                                    My Profile
                                </Link>

                                <Link
                                    to="/edit-profile"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    <Settings size={17} />
                                    Edit Profile
                                </Link>

                                <button onClick={handleLogout}>
                                    <LogOut size={17} />
                                    Logout
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
