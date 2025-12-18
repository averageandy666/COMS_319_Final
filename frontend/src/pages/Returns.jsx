import { useState } from "react";

export default function Returns() {
  const [formData, setFormData] = useState({
    orderNumber: "",
    email: "",
    reason: "",
    comments: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Return request submitted!");
    console.log(formData);
    // In a real app, send this to your backend
  };

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-4">Easy Returns</h1>
        <p className="text-gray-600 mb-8">
          We offer stress-free returns for a full refund or exchange within 30
          days of purchase.
        </p>

        {/* Return Policy Section */}
        <div className="bg-white border rounded-lg p-6 mb-8 shadow">
          <h2 className="text-2xl font-semibold mb-4">Return Policy</h2>
          <ul className="space-y-2 text-gray-700">
            <li>• Returns accepted within 30 days of delivery</li>
            <li>• Items must be unworn, unwashed, and in original packaging</li>
            <li>• Free return shipping on all U.S. orders</li>
            <li>• Refunds processed within 5-7 business days</li>
            <li>• Exchanges available for different sizes or colors</li>
          </ul>
        </div>

        {/* Return Form */}
        <div className="bg-white border rounded-lg p-6 shadow">
          <h2 className="text-2xl font-semibold mb-6">Start a Return</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Order Number *
              </label>
              <input
                type="text"
                name="orderNumber"
                value={formData.orderNumber}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., ORD-12345"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Reason for Return *
              </label>
              <select
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a reason</option>
                <option value="wrong-size">Wrong size</option>
                <option value="wrong-item">Wrong item received</option>
                <option value="defective">Defective/damaged</option>
                <option value="not-as-described">Not as described</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Additional Comments
              </label>
              <textarea
                name="comments"
                value={formData.comments}
                onChange={handleChange}
                rows="4"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tell us more about your return..."
              />
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white py-3 rounded font-semibold hover:bg-blue-700 transition"
            >
              Submit Return Request
            </button>
          </form>
        </div>

        {/* Contact Section */}
        <div className="mt-8 text-center text-gray-600">
          <p>
            Questions about returns?{" "}
            <a
              href="mailto:support@splashdash.com"
              className="text-blue-600 hover:underline"
            >
              Contact our support team
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
