
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import bookService from "../services/bookService";

function AddBook() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        author: "",
        category: "",
        description: "",
        original_price: "",
        selling_price: "",
        condition_type: "Good",
        listing_type: "Both",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await bookService.addBook({
                ...form,
                original_price: Number(form.original_price),
                selling_price: Number(form.selling_price),
            });

            navigate("/books", {
                replace: true,
                state: { message: "Your book was listed successfully!" },
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add book. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-page">
            <form className="auth-card add-book-card" onSubmit={handleSubmit}>
                <p className="eyebrow">SHARE YOUR KNOWLEDGE</p>
                <h1>List a Book</h1>
                <p className="auth-description">
                    Add your book to the BookLoop community.
                </p>

                {error && <p className="error-message">{error}</p>}

                <label>Book Title</label>
                <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Enter book title"
                    required
                />

                <label>Author</label>
                <input
                    name="author"
                    value={form.author}
                    onChange={handleChange}
                    placeholder="Enter author name"
                />

                <label>Category</label>
                <input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Technology, Fiction"
                />

                <label>Description</label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe your book"
                    rows="4"
                />

                <label>Original Price (₹)</label>
                <input
                    name="original_price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.original_price}
                    onChange={handleChange}
                    required
                />

                <label>Your Selling Price (₹)</label>
                <input
                    name="selling_price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.selling_price}
                    onChange={handleChange}
                    required
                />

                <label>Book Condition</label>
                <select
                    name="condition_type"
                    value={form.condition_type}
                    onChange={handleChange}
                >
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                </select>

                <label>Listing Type</label>
                <select
                    name="listing_type"
                    value={form.listing_type}
                    onChange={handleChange}
                >
                    <option value="Sell">Sell</option>
                    <option value="Exchange">Exchange</option>
                    <option value="Both">Sell or Exchange</option>
                    <option value="Donate">Donate</option>
                </select>

                <button
                    type="submit"
                    className="primary-button full-button"
                    disabled={loading}
                >
                    {loading ? "Adding Book..." : "Add Book"}
                </button>
            </form>
        </main>
    );
}

export default AddBook;
