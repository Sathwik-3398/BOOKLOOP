
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, CalendarDays, BookOpen, Edit3, Globe } from "lucide-react";
import userService from "../services/userService";

function MyProfile() {
    const [user, setUser] = useState(null);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await userService.getMyProfile();
                setUser(data.user);
                setBooks(data.books || []);
            } catch (err) {
                setError(
                    err.response?.data?.message || "Could not load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    if (loading) return <main className="section">Loading profile...</main>;
    if (error) return <main className="section error-message">{error}</main>;
    if (!user) return null;

    const location = [user.city, user.state, user.country]
        .filter(Boolean)
        .join(", ");

    return (
        <main className="profile-page">
            <section className="profile-cover">
                {user.cover_image && (
                    <img src={user.cover_image} alt="Profile cover" />
                )}
            </section>

            <section className="profile-main">
                <div className="profile-top">
                    <div className="profile-avatar">
                        {user.profile_image ? (
                            <img src={user.profile_image} alt={user.name} />
                        ) : (
                            user.name?.charAt(0).toUpperCase()
                        )}
                    </div>

                    <Link to="/edit-profile" className="profile-edit-button">
                        <Edit3 size={16} />
                        Edit Profile
                    </Link>
                </div>

                <h1>{user.name}</h1>
                <p className="profile-username">@{user.username}</p>

                <p className="profile-bio">
                    {user.bio || "This reader hasn't added a bio yet."}
                </p>

                <div className="profile-meta">
                    {location && (
                        <span><MapPin size={16} /> {location}</span>
                    )}

                    <span>
                        <CalendarDays size={16} />
                        Joined {new Date(user.created_at).toLocaleDateString()}
                    </span>

                    {user.website && (
                        <a href={user.website} target="_blank" rel="noreferrer">
                            <Globe size={16} /> Website
                        </a>
                    )}
                </div>

                <div className="profile-stats">
                    <div>
                        <strong>{books.length}</strong>
                        <span>Books Listed</span>
                    </div>
                    <div>
                        <strong>0</strong>
                        <span>Reviews</span>
                    </div>
                    <div>
                        <strong>0</strong>
                        <span>Exchanges</span>
                    </div>
                </div>

                <section className="profile-books">
                    <h2><BookOpen size={20} /> My Books</h2>

                    {books.length === 0 ? (
                        <div className="profile-empty">
                            <BookOpen size={35} />
                            <h3>No books listed yet</h3>
                            <p>Start sharing books with the BookLoop community.</p>
                            <Link to="/add-book" className="primary-button">
                                Add Your First Book
                            </Link>
                        </div>
                    ) : (
                        <div className="profile-book-grid">
                            {books.map((book) => (
                                <Link
                                    to={`/books/${book.book_id}`}
                                    className="profile-book-card"
                                    key={book.book_id}
                                >
                                    <div className="profile-book-placeholder">
                                        <BookOpen size={35} />
                                    </div>
                                    <h3>{book.title}</h3>
                                    <p>{book.author || "Unknown author"}</p>
                                    <span>{book.status}</span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
}

export default MyProfile;
