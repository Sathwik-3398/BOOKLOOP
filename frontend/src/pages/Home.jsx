
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bookService from "../services/bookService";
import BookCard from "../components/BookCard";

function getBookList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.books)) return data.books;
    if (Array.isArray(data.data)) return data.data;
    return [];
}

function Home() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        bookService.getAllBooks()
            .then((data) => setBooks(getBookList(data).slice(0, 4)))
            .catch(() => setError("Could not load books. Please try again."))
            .finally(() => setLoading(false));
    }, []);

    return (
        <>
            <section className="hero">
                <div className="hero-content">
                    <p className="eyebrow">WELCOME TO BOOKLOOP</p>
                    <h1>Every book deserves a <span>second chapter.</span></h1>
                    <p>
                        Discover books, exchange what you've read,
                        and find your next favourite story.
                    </p>

                    <div className="hero-actions">
                        <Link to="/books" className="primary-button">
                            Explore Books
                        </Link>
                        <Link to="/register" className="secondary-button">
                            Join the Community
                        </Link>
                    </div>
                </div>
            </section>

            <section className="section">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">THE COLLECTION</p>
                        <h2>Recently Listed Books</h2>
                    </div>
                    <Link to="/books" className="text-link">View all books →</Link>
                </div>

                {loading && <p className="loading">Loading books...</p>}
                {error && <p className="error-message">{error}</p>}

                {!loading && !error && books.length === 0 && (
                    <p className="empty-state">
                        No books have been listed yet. Be the first to add one!
                    </p>
                )}

                <div className="book-grid">
                    {books.map((book) => (
                        <BookCard
                            key={book.book_id ?? book.id}
                            book={book}
                        />
                    ))}
                </div>
            </section>

            <section className="how-section">
                <p className="eyebrow">SIMPLE AND EASY</p>
                <h2>How BookLoop Works</h2>
                <div className="steps-grid">
                    <div className="step-card">
                        <span>01</span>
                        <h3>Discover</h3>
                        <p>Explore books listed by readers in the community.</p>
                    </div>
                    <div className="step-card">
                        <span>02</span>
                        <h3>Connect</h3>
                        <p>Choose a book and send an exchange request.</p>
                    </div>
                    <div className="step-card">
                        <span>03</span>
                        <h3>Exchange</h3>
                        <p>Connect with the owner and give books a new home.</p>
                    </div>
                </div>
            </section>
        </>
    );
}

export default Home;
