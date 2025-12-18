import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Authors = () => {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:5000/api/authors');
        setAuthors(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching authors:', err);
        setError('Failed to load authors');
        setLoading(false);
      }
    };

    fetchAuthors();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner-border animate-spin inline-block w-8 h-8 border-4 rounded-full" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-4">Loading authors...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <h2 className="text-2xl font-bold mb-4">Error</h2>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (authors.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <div
          className="text-center relative"
          style={{
            backgroundImage: "url(./assets/water_uaapju.jpg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            padding: "50px 20px",
            marginTop: "70px",
            minHeight: "600px",
          }}
        >
          <h1
            className="mx-auto text-center"
            style={{
              marginTop: "180px",
              marginBottom: "20px",
              width: "50%",
              fontSize: "60px",
              fontWeight: 350,
              color: "white",
            }}
          >
            Meet the Authors!
          </h1>
          <p
            className="mx-auto text-center"
            style={{
              marginBottom: "50px",
              maxWidth: "800px",
              fontSize: "25px",
              color: "white",
              fontWeight: 200,
            }}
          >
            Our authors are passionate about quality, performance, and innovation
            in swim products - sharing their backgrounds and expertise to help you
            perform your best in the water.
          </p>
        </div>

        <div className="container mx-auto my-12 px-4 flex-1">
          <div className="text-center py-12">
            <h3 className="text-2xl font-semibold mb-4">No authors found</h3>
            <p className="text-gray-600">Check back soon for author profiles!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div
        className="text-center relative"
        style={{
          backgroundImage: "url(./assets/water_uaapju.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          padding: "50px 20px",
          minHeight: "600px",
        }}
      >
        <h1
          className="mx-auto text-center"
          style={{
            marginTop: "180px",
            marginBottom: "20px",
            width: "50%",
            fontSize: "60px",
            fontWeight: 350,
            color: "white",
          }}
        >
          Meet the Authors!
        </h1>
        <p
          className="mx-auto text-center"
          style={{
            marginBottom: "50px",
            maxWidth: "800px",
            fontSize: "25px",
            color: "white",
            fontWeight: 200,
          }}
        >
          Our authors are passionate about quality, performance, and innovation
          in swim products - sharing their backgrounds and expertise to help you
          perform your best in the water.
        </p>
      </div>

      <div className="container mx-auto my-12 px-4 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {authors.map((author) => (
            <div key={author._id} className="bg-white shadow-sm rounded-lg overflow-hidden h-full">
              <div className="flex flex-col">
                <div className="w-full">
                  <img
                    src={author.img}
                    alt={author.name}
                    className="w-full h-80 object-cover"
                    style={{ 
                      minHeight: '550px',
                      maxHeight: '550px',
                      objectPosition: 'center'
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/assets/myotherimages/default-author.jpg";
                    }}
                  />
                </div>
                
                {author.extraImg && (
                  <div className="w-full mt-2">
                    <img
                      src={author.extraImg}
                      alt={`${author.name} secondary image`}
                      className="w-full h-64 object-cover"
                      style={{ 
                        minHeight: '550px',
                        maxHeight: '550px',
                        objectPosition: 'center'
                      }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/assets/myotherimages/default-author2.jpg";
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="p-6">
                <h5 className="text-2xl font-bold mb-4">{author.name}</h5>
                <p className="mb-4">
                  <strong className="text-gray-700">Email:</strong>{" "}
                  <a
                    href={`mailto:${author.email}`}
                    className="text-blue-600 hover:underline ml-1"
                  >
                    {author.email}
                  </a>
                </p>
                <div className="text-gray-700 mb-6 leading-relaxed">
                  {author.bio}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Authors;