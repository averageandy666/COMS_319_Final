import { useEffect, useState } from "react";

export default function DebugProducts() {
  const [testResults, setTestResults] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const runTests = async () => {
      const results = {};

      // Test 1: Check if backend is running
      try {
        const res = await fetch("http://localhost:4000/api/products");
        results.backendRunning = res.ok;
        results.status = res.status;

        if (res.ok) {
          const data = await res.json();
          results.allProducts = data;
          results.productCount = data.length;
        }
      } catch (err) {
        results.backendRunning = false;
        results.error = err.message;
      }

      // Test 2: Check mens category
      try {
        const res = await fetch(
          "http://localhost:4000/api/products/category/mens"
        );
        if (res.ok) {
          const data = await res.json();
          results.mensProducts = data;
          results.mensCount = data.length;
        }
      } catch (err) {
        results.mensError = err.message;
      }

      // Test 3: Check womens category
      try {
        const res = await fetch(
          "http://localhost:4000/api/products/category/womens"
        );
        if (res.ok) {
          const data = await res.json();
          results.womensProducts = data;
          results.womensCount = data.length;
        }
      } catch (err) {
        results.womensError = err.message;
      }

      // Test 4: Check gear category
      try {
        const res = await fetch(
          "http://localhost:4000/api/products/category/gear"
        );
        if (res.ok) {
          const data = await res.json();
          results.gearProducts = data;
          results.gearCount = data.length;
        }
      } catch (err) {
        results.gearError = err.message;
      }

      setTestResults(results);
      setLoading(false);
    };

    runTests();
  }, []);

  if (loading) {
    return <div className="p-8">Running diagnostics...</div>;
  }

  return (
    <div className="p-8 max-w-4xl mx-auto" style={{ marginTop: "100px" }}>
      <h1 className="text-3xl font-bold mb-6">Backend Connection Test</h1>

      <div className="space-y-4">
        {/* Backend Status */}
        <div className="bg-white border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Backend Status</h2>
          <p
            className={
              testResults.backendRunning ? "text-green-600" : "text-red-600"
            }
          >
            {testResults.backendRunning
              ? "✓ Backend is running!"
              : "✗ Backend is NOT running"}
          </p>
          {testResults.error && (
            <p className="text-red-600 text-sm mt-2">
              Error: {testResults.error}
            </p>
          )}
          {testResults.status && (
            <p className="text-sm text-gray-600">
              HTTP Status: {testResults.status}
            </p>
          )}
        </div>

        {/* All Products */}
        {testResults.allProducts && (
          <div className="bg-white border rounded p-4">
            <h2 className="text-xl font-semibold mb-2">All Products</h2>
            <p className="text-green-600">
              Found {testResults.productCount} products
            </p>
            <details className="mt-2">
              <summary className="cursor-pointer text-blue-600">
                View data
              </summary>
              <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-60">
                {JSON.stringify(testResults.allProducts, null, 2)}
              </pre>
            </details>
          </div>
        )}

        {/* Mens Products */}
        <div className="bg-white border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Men's Products</h2>
          {testResults.mensProducts ? (
            <>
              <p className="text-green-600">
                Found {testResults.mensCount} men's products
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600">
                  View data
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-60">
                  {JSON.stringify(testResults.mensProducts, null, 2)}
                </pre>
              </details>
            </>
          ) : (
            <p className="text-red-600">{testResults.mensError || "No data"}</p>
          )}
        </div>

        {/* Womens Products */}
        <div className="bg-white border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Women's Products</h2>
          {testResults.womensProducts ? (
            <>
              <p className="text-green-600">
                Found {testResults.womensCount} women's products
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600">
                  View data
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-60">
                  {JSON.stringify(testResults.womensProducts, null, 2)}
                </pre>
              </details>
            </>
          ) : (
            <p className="text-red-600">
              {testResults.womensError || "No data"}
            </p>
          )}
        </div>

        {/* Gear Products */}
        <div className="bg-white border rounded p-4">
          <h2 className="text-xl font-semibold mb-2">Gear Products</h2>
          {testResults.gearProducts ? (
            <>
              <p className="text-green-600">
                Found {testResults.gearCount} gear products
              </p>
              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600">
                  View data
                </summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-60">
                  {JSON.stringify(testResults.gearProducts, null, 2)}
                </pre>
              </details>
            </>
          ) : (
            <p className="text-red-600">{testResults.gearError || "No data"}</p>
          )}
        </div>
      </div>

      <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded">
        <h3 className="font-semibold mb-2">Troubleshooting Steps:</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>
            Make sure your backend is running: <code>node server.js</code>
          </li>
          <li>Verify products.json is in the same folder as server.js</li>
          <li>Check the console for any CORS errors</li>
          <li>Make sure port 4000 is not blocked by another process</li>
          <li>Check browser console (F12) for additional error messages</li>
        </ol>
      </div>
    </div>
  );
}
