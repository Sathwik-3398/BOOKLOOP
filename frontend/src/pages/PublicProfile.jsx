
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    MapPin,
    CalendarDays,
    BookOpen,
    Globe,
    MessageCircle
} from "lucide-react";
import userService from "../services/userService";

function PublicProfile() {
    const { username } = useParams();

    const [profile, setProfile] = useState(null);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadProfile = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await userService.getPublicProfile(username);
                setProfile(data.user);
                setBooks(data.books || []);
            } catch (err) {
                setError(
                    err.response?.data?.message || "User profile not found."
                );
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, [username]);

    if (loading) {
        return <main className="section">Loading profile...</main>;
    }

    if (error || !profile) {
        return (
            <main className="section">
                <h2>{error || "Profile not found"}</h2>
                <Link to="/books">Explore Books</Link>
            </main>
        );
    }

    const location = [
        profile.city,
        profile.state,
        profile.country
    ].filter(Boolean).join(", ");

    return (
        <main className="profile-page">
            <section className="profile-cover">
                {profile.cover_image && (
                    <img src={profile.cover_image} alt="Cover" />
                )}
            </section>

            <section className="profile-main">
                <div className="profile-top">
                    <div className="profile-avatar">
                        {profile.profile_image ? (
                            <img
                                src={profile.profile_image}
                                alt={profile.name}
                            />
                        ) : (
                            profile.name?.charAt(0).toUpperCase()
                        )}
                    </div>

                    <Link
                        to="/inbox"
                        className="profile-edit-button"
                    >
                        <MessageCircle size={16} />
                        Open Inbox
                    </Link>
                </div>

                <h1>{profile.name}</h1>
                <p className="profile-username">@{profile.username}</p>

                <p className="profile-bio">
                    {profile.bio || "This reader hasn't added a bio yet."}
                </p>

                <div className="profile-meta">
                    {location && (
                        <span>
                            <MapPin size={16} />
                            {location}
                        </span>
                    )}

                    {profile.created_at && (
                        <span>
                            <CalendarDays size={16} />
                            Joined{" "}
                            {new Date(profile.created_at).toLocaleDateString()}
                        </span>
                    )}

                    {profile.website && (
                        <a
                            href={profile.website}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Globe size={16} />
                            Website
                        </a>
                    )}
                </div>

                {profile.show_phone && profile.phone && (
                    <p className="profile-contact">
                        Phone: {profile.phone}
                    </p>
                )}

                {profile.show_email && profile.email && (
                    <p className="profile-contact">
                        Email: {profile.email}
                    </p>
                )}

                <div className="profile-stats">
                    <div>
                        <strong>{books.length}</strong>
                        <span>Books Listed</span>
                    </div>
                </div>

                <section className="profile-books">
                    <h2>
                        <BookOpen size={20} />
                        Books Listed
                    </h2>

                    {books.length === 0 ? (
                        <div className="profile-empty">
                            <BookOpen size={35} />
                            <h3>No books listed yet</h3>
                            <p>This user hasn't listed any books.</p>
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

export default PublicProfile;
