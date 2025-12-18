import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        confirmPassword: "",
        dateOfBirth: "",
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { register } = useAuth();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (formData.password !== formData.confirmPassword) {
            setMessage("Passwords do not match");
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setMessage("Password must be at least 6 characters long");
            setLoading(false);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setMessage("Please enter a valid email address");
            setLoading(false);
            return;
        }

        if (!formData.dateOfBirth) {
            setMessage("Please select your date of birth");
            setLoading(false);
            return;
        }

        const dob = new Date(formData.dateOfBirth);
        const today = new Date();
        const minDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());

        if (dob > minDate) {
            setMessage("You must be at least 13 years old to register");
            setLoading(false);
            return;
        }

        try {
            const result = await register(formData.email, formData.password, formData.dateOfBirth);

            if (result.success) {
                setMessage("Signup successful! Redirecting...");

                setTimeout(() => {
                    navigate("/");
                }, 1500);
            } else {
                setMessage(result.error || "Signup failed. Please try again.");
            }

        } catch (error) {
            console.error("Signup error:", error);
            setMessage("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDemoFill = () => {
        const demoDate = new Date();
        demoDate.setFullYear(demoDate.getFullYear() - 20);

        setFormData({
            email: `demo${Math.floor(Math.random() * 1000)}@example.com`,
            password: "password123",
            confirmPassword: "password123",
            dateOfBirth: demoDate.toISOString().split('T')[0],
        });

        setMessage("Demo form filled. Click Sign Up to register.");
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
                <h1 className="text-3xl font-bold text-center mb-6">Create Account</h1>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                            placeholder="Enter your email"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Date of Birth
                        </label>
                        <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                            disabled={loading}
                            max={new Date().toISOString().split('T')[0]}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            You must be at least 13 years old to register
                        </p>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                            placeholder="At least 6 characters"
                            minLength="6"
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black mb-4"
                            placeholder="Confirm your password"
                            minLength="6"
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-black text-white py-3 rounded font-semibold hover:bg-gray-800 transition disabled:bg-gray-400"
                    >
                        {loading ? "Creating account..." : "Sign Up"}
                    </button>

                    <button
                        type="button"
                        onClick={handleDemoFill}
                        disabled={loading}
                        className="w-full bg-gray-600 text-white py-3 rounded font-semibold hover:bg-gray-700 transition disabled:bg-gray-400 text-sm mt-2"
                    >
                        Fill Demo Form
                    </button>
                </form>

                <div className="mt-4 text-center">
                    <p className="text-gray-600">
                        Already have an account?{" "}
                        <Link to="/login" className="text-black font-semibold hover:underline">
                            Login here
                        </Link>
                    </p>
                </div>

                {message && (
                    <div
                        className={`mt-4 p-3 rounded ${message.toLowerCase().includes("successful") ||
                            message.toLowerCase().includes("redirecting") ||
                            message.toLowerCase().includes("demo form")
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                            }`}
                    >
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
}