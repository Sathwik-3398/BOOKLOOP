
import { Link } from "react-router-dom";

function BookCard({ book }) {
    const id = book.book_id ?? book.id;

    return (
        <article className="book-card">
            <div className="book-cover">
                <span>BOOKLOOP</span>
                <h3>{book.title}</h3>
            </div>

            <div className="book-info">
                <h3>{book.title}</h3>
                <p>By {book.author || "Unknown author"}</p>
                <p className="book-category">
                    {book.category || "General"}
                </p>

                <div className="book-price">
                    <strong>
                        ₹{Number(book.selling_price || 0).toFixed(2)}
                    </strong>
                    <span>{book.condition_type || "Condition not specified"}</span>
                </div>

                <Link to={`/books/${id}`} className="primary-button">
                    View Book
                </Link>
            </div>
        </article>
    );
}

export default BookCard;
