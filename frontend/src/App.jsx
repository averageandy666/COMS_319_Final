import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Authors from "./Pages/Authors";
import WomensSuits from "./components/WomensSuits";
import Gear from "./Pages/Gear";
import Home from "./Pages/Home";
import OrderAgain from "./pages/OrderAgain";
import Returns from "./pages/Returns";
import SearchPage from "./components/SearchPage";
import Basket from "./components/Basket";
import Checkout from "./components/Checkout";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import { PurchaseHistoryProvider } from "./Contexts/PurchaseHistory";
import ProductPage from "./components/ProductPage";
import FAQ from "./components/FAQ";
import Signup from "./components/Signup";
import Login from "./components/Login.jsx";
import Account from "./components/Account.jsx";
import { CartProvider } from './context/CartContext';
import OrderDetails from "./components/OrderDetails.jsx";
import Wishlist from "./components/Wishlist.jsx";
import { WishlistProvider } from './context/WishlistContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();
    
    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }
    
    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }
    
    return children;
};

function AppContent() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1">
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/order-again" element={<OrderAgain />} />
                    <Route path="/returns" element={<Returns />} />
                    <Route path="/mens" element={<Gear />} />
                    <Route path="/womens" element={<WomensSuits />} />
                    <Route path="/gear" element={<Gear />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route
                        path="/product/:category/:productId"
                        element={<ProductPage />}
                    />
                    <Route path="/authors" element={<Authors />} />
                    <Route path="/cart" element={<Basket />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/order/:orderId" element={<OrderDetails />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    
                    {/* Protected Routes */}
                    <Route path="/account" element={
                        <ProtectedRoute>
                            <Account />
                        </ProtectedRoute>
                    } />

                    {/* Admin Routes */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <WishlistProvider>
                    <PurchaseHistoryProvider>
                        <Router>
                            <AppContent />
                        </Router>
                    </PurchaseHistoryProvider>
                </WishlistProvider>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;