
import { useEffect, useState } from "react";
import bookService from "../services/bookService";
import BookCard from "../components/BookCard";

function getBookList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.books)) return data.books;
    if (Array.isArray(data.data)) return data.data;
    return [];
}

function Books() {
    const [books, setBooks] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        bookService.getAllBooks()
            .then((data) => setBooks(getBookList(data)))
            .catch(() => setError("Unable to load books from the server."))
            .finally(() => setLoading(false));
    }, []);

    const filteredBooks = books.filter((book) => {
        const searchText = search.toLowerCase();

        return (
            (book.title || "").toLowerCase().includes(searchText) ||
            (book.author || "").toLowerCase().includes(searchText) ||
            (book.category || "").toLowerCase().includes(searchText)
        );
    });

    return (
        <main className="section">
            <div className="page-heading">
                <p className="eyebrow">FIND YOUR NEXT READ</p>
                <h1>Explore Books</h1>
                <p>Browse books shared by the BookLoop community.</p>
            </div>

            <input
                className="search-input"
                type="search"
                placeholder="Search by title, author or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            {loading && <p className="loading">Loading books...</p>}
            {error && <p className="error-message">{error}</p>}

            {!loading && !error && filteredBooks.length === 0 && (
                <p className="empty-state">No matching books found.</p>
            )}

            <div className="book-grid">
                {filteredBooks.map((book) => (
                    <BookCard
                        key={book.book_id ?? book.id}
                        book={book}
                    />
                ))}
            </div>
        </main>
    );
}

export default Books;
