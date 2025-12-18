import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("stats");
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in as admin
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    const userRole = localStorage.getItem("userRole");

    if (!isLoggedIn || userRole !== "admin") {
      navigate("/admin/login");
      return;
    }

    loadDashboardData();
  }, [navigate]);

  const loadDashboardData = async () => {
    try {
      // Load stats
      const statsRes = await fetch("http://localhost:5000/api/admin/stats");
      const statsData = await statsRes.json();
      setStats(statsData);

      // Load users
      const usersRes = await fetch("http://localhost:5000/api/admin/users");
      const usersData = await usersRes.json();
      setUsers(usersData);

      // Load products
      const productsRes = await fetch(
        "http://localhost:5000/api/admin/products"
      );
      const productsData = await productsRes.json();
      setProducts(productsData);

      setLoading(false);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userRole");
    localStorage.removeItem("username");
    navigate("/admin/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">
                Total Products
              </h3>
              <p className="text-3xl font-bold">{stats.totalProducts}</p>
            </div>
            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">
                Total Users
              </h3>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
            </div>
            <div className="bg-white border rounded-lg p-6">
              <h3 className="text-gray-600 text-sm font-medium mb-2">
                Items in Carts
              </h3>
              <p className="text-3xl font-bold">{stats.totalCartItems}</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white border rounded-lg">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab("stats")}
                className={`px-6 py-3 font-medium ${
                  activeTab === "stats"
                    ? "border-b-2 border-black text-black"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`px-6 py-3 font-medium ${
                  activeTab === "users"
                    ? "border-b-2 border-black text-black"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                Users ({users.length})
              </button>
              <button
                onClick={() => setActiveTab("products")}
                className={`px-6 py-3 font-medium ${
                  activeTab === "products"
                    ? "border-b-2 border-black text-black"
                    : "text-gray-600 hover:text-black"
                }`}
              >
                Products ({products.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {activeTab === "stats" && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Dashboard Overview</h2>
                <p className="text-gray-600">
                  Welcome to the admin dashboard. Use the tabs above to view
                  users and products.
                </p>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Users</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">User ID</th>
                        <th className="text-left py-3 px-4">Email</th>
                        <th className="text-left py-3 px-4">Cart Items</th>
                        <th className="text-left py-3 px-4">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">{user.id}</td>
                          <td className="py-3 px-4">{user.email}</td>
                          <td className="py-3 px-4">{user.itemCount}</td>
                          <td className="py-3 px-4">
                            {new Date(user.lastUpdated).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Products Tab */}
            {activeTab === "products" && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Products</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <div key={product._id} className="border rounded-lg p-4">
                      <img
                        src={product.main_img}
                        alt={product.product_name}
                        className="w-full h-48 object-cover rounded mb-3"
                      />
                      <h3 className="font-semibold mb-2">
                        {product.product_name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2">
                        {product.category}
                      </p>
                      <p className="font-bold">${product.price.toFixed(2)}</p>
                      <p className="text-sm text-gray-600 mt-2">
                        Stock: {product.stock_status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
