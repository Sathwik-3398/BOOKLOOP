
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import bookService from "../services/bookService";
import exchangeService from "../services/exchangeService";
import { useAuth } from "../context/AuthContext";

function getBook(data) {
    return data.book || data.data || data;
}

function getBookList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.books)) return data.books;
    if (Array.isArray(data.data)) return data.data;
    return [];
}

function BookDetails() {
    const { id } = useParams();
    const { user } = useAuth();

    const [book, setBook] = useState(null);
    const [myBooks, setMyBooks] = useState([]);
    const [offeredBookId, setOfferedBookId] = useState("");
    const [offeredCash, setOfferedCash] = useState("0");
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setLoading(true);
        setError("");

        Promise.all([
            bookService.getBookById(id),
            user ? bookService.getAllBooks() : Promise.resolve([]),
        ])
            .then(([bookData, allBooksData]) => {
                setBook(getBook(bookData));

                const allBooks = getBookList(allBooksData);
                const ownBooks = allBooks.filter(
                    (item) =>
                        Number(item.seller_id) === Number(user?.user_id) &&
                        Number(item.book_id) !== Number(id) &&
                        item.status === "Available"
                );

                setMyBooks(ownBooks);
                if (ownBooks.length) {
                    setOfferedBookId(String(ownBooks[0].book_id));
                }
            })
            .catch((err) => {
                setError(
                    err.response?.data?.message || "Could not load this book."
                );
            })
            .finally(() => setLoading(false));
    }, [id, user]);

    const handleExchange = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!offeredBookId) {
            setError("Please select a book to offer.");
            return;
        }

        try {
            await exchangeService.createRequest({
                requested_book_id: Number(id),
                offered_book_id: Number(offeredBookId),
                offered_cash: Number(offeredCash) || 0,
            });

            setMessage("Exchange request sent successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not send exchange request."
            );
        }
    };

    if (loading) return <p className="loading">Loading book...</p>;
    if (error && !book) return <p className="error-message">{error}</p>;
    if (!book) return <p className="empty-state">Book not found.</p>;

    const isOwner =
        user && Number(user.user_id) === Number(book.seller_id);

    return (
        <main className="section details-layout">
            <div className="details-cover">
                <span>BOOKLOOP</span>
                <h2>{book.title}</h2>
            </div>

            <div className="details-content">
                <p className="eyebrow">BOOK DETAILS</p>
                <h1>{book.title}</h1>
                <p className="details-author">
                    By {book.author || "Unknown author"}
                </p>

                <p>{book.description || "No description provided."}</p>

                <div className="details-facts">
                    <p><strong>Category:</strong> {book.category || "General"}</p>
                    <p><strong>Condition:</strong> {book.condition_type || "Not specified"}</p>
                    <p><strong>Listing:</strong> {book.listing_type || "Not specified"}</p>
                    <p><strong>Status:</strong> {book.status || "Available"}</p>
                    <p>
                        <strong>Price:</strong>{" "}
                        ₹{Number(book.selling_price || 0).toFixed(2)}
                    </p>
                </div>

                {error && <p className="error-message">{error}</p>}
                {message && <p className="success-message">{message}</p>}

                {!user && (
                    <Link
                        to="/login"
                        state={{ from: `/books/${id}` }}
                        className="primary-button"
                    >
                        Login to Request Exchange
                    </Link>
                )}

                {user && isOwner && (
                    <p className="empty-state">This is your listed book.</p>
                )}

                {user && !isOwner && (
                    book.status !== "Available" ||
                    book.listing_type === "Sell" ||
                    book.listing_type === "Donate"
                ) ? (
                    <p className="empty-state">
                        This book is not currently available for exchange.
                    </p>
                ) : null}

                {user && !isOwner && book.status === "Available" &&
                    ["Exchange", "Both"].includes(book.listing_type) && (
                    <form className="exchange-form" onSubmit={handleExchange}>
                        <h3>Request an Exchange</h3>

                        <label>Select your book to offer</label>
                        <select
                            value={offeredBookId}
                            onChange={(e) => setOfferedBookId(e.target.value)}
                            required
                        >
                            <option value="">Choose one of your books</option>
                            {myBooks.map((item) => (
                                <option
                                    key={item.book_id}
                                    value={item.book_id}
                                >
                                    {item.title}
                                </option>
                            ))}
                        </select>

                        <label>Additional cash offer (₹)</label>
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={offeredCash}
                            onChange={(e) => setOfferedCash(e.target.value)}
                        />

                        <button
                            className="primary-button"
                            disabled={myBooks.length === 0}
                        >
                            Send Exchange Request
                        </button>

                        {myBooks.length === 0 && (
                            <p className="auth-description">
                                You need to list an available book before
                                requesting an exchange.
                            </p>
                        )}
                    </form>
                )}
            </div>
        </main>
    );
}

export default BookDetails;
