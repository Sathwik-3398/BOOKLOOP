
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import exchangeService from "../services/exchangeService";

function getList(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.requests)) return data.requests;
    if (Array.isArray(data.data)) return data.data;
    return [];
}

function Dashboard() {
    const { user } = useAuth();

    const [incoming, setIncoming] = useState([]);
    const [outgoing, setOutgoing] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const loadRequests = async () => {
        setLoading(true);
        setError("");

        try {
            const [incomingData, outgoingData] = await Promise.all([
                exchangeService.getIncomingRequests(),
                exchangeService.getOutgoingRequests(),
            ]);

            setIncoming(getList(incomingData));
            setOutgoing(getList(outgoingData));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load exchange requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const handleAction = async (id, action) => {
        setError("");
        setMessage("");

        try {
            if (action === "accept") {
                await exchangeService.acceptRequest(id);
            } else {
                await exchangeService.rejectRequest(id);
            }

            setMessage(`Request ${action}ed successfully.`);
            await loadRequests();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Could not ${action} the request.`
            );
        }
    };

    const RequestCard = ({ request, incomingRequest }) => {
        const id = request.request_id ?? request.id;

        return (
            <div className="request-card">
                <div>
                    <h3>
                        {incomingRequest
                            ? request.offered_book_title || "Exchange offer"
                            : request.requested_book_title || "Exchange request"}
                    </h3>
                    <p>
                        Request ID: {id}
                    </p>
                    <p>
                        Cash offered: ₹
                        {Number(request.offered_cash || 0).toFixed(2)}
                    </p>
                    <span className={`status ${String(request.status || "Pending").toLowerCase()}`}>
                        {request.status || "Pending"}
                    </span>
                </div>

                {incomingRequest && request.status === "Pending" && (
                    <div className="request-actions">
                        <button
                            className="accept-button"
                            onClick={() => handleAction(id, "accept")}
                        >
                            Accept
                        </button>
                        <button
                            className="reject-button"
                            onClick={() => handleAction(id, "reject")}
                        >
                            Reject
                        </button>
                    </div>
                )}
            </div>
        );
    };

    return (
        <main className="section dashboard">
            <p className="eyebrow">YOUR BOOKLOOP SPACE</p>
            <h1>Welcome, {user?.name || "Reader"}!</h1>
            <p className="auth-description">
                Manage your book exchange requests here.
            </p>

            {error && <p className="error-message">{error}</p>}
            {message && <p className="success-message">{message}</p>}

            {loading ? (
                <p className="loading">Loading your dashboard...</p>
            ) : (
                <>
                    <section className="dashboard-section">
                        <h2>Incoming Requests</h2>
                        {incoming.length === 0 ? (
                            <p className="empty-state">No incoming requests.</p>
                        ) : (
                            incoming.map((request) => (
                                <RequestCard
                                    key={request.request_id ?? request.id}
                                    request={request}
                                    incomingRequest
                                />
                            ))
                        )}
                    </section>

                    <section className="dashboard-section">
                        <h2>Outgoing Requests</h2>
                        {outgoing.length === 0 ? (
                            <p className="empty-state">No outgoing requests.</p>
                        ) : (
                            outgoing.map((request) => (
                                <RequestCard
                                    key={request.request_id ?? request.id}
                                    request={request}
                                    incomingRequest={false}
                                />
                            ))
                        )}
                    </section>
                </>
            )}
        </main>
    );
}

export default Dashboard;
