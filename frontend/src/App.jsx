
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Books from "./pages/Books";
import BookDetails from "./pages/BookDetails";
import Dashboard from "./pages/Dashboard";
import AddBook from "./pages/AddBook";
import Inbox from "./pages/Inbox";
import Chat from "./pages/Chat";

import MyProfile from "./pages/MyProfile";
import EditProfile from "./pages/EditProfile";
import PublicProfile from "./pages/PublicProfile";

import ProtectedRoute from "./routes/ProtectedRoute";

function AppRoutes() {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="section">Loading BookLoop...</div>;
    }

    return (
        <div className="app">
            {user && <Navbar />}

            <Routes>
                {/* Authentication pages */}
                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={user ? <Navigate to="/dashboard" replace /> : <Register />}
                />

                {/* All other pages require login */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/books" element={<Books />} />
                    <Route path="/books/:id" element={<BookDetails />} />
                    <Route path="/add-book" element={<AddBook />} />
                    <Route path="/inbox" element={<Inbox />} />
                    <Route path="/chat/:id" element={<Chat />} />

                    <Route path="/profile" element={<MyProfile />} />
                    <Route path="/edit-profile" element={<EditProfile />} />
                    <Route path="/u/:username" element={<PublicProfile />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {user && <Footer />}
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
