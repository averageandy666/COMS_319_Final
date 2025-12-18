import { useEffect, useState } from "react";

export default function AuthorGrid({ dataPath }) {
  const [authors, setAuthors] = useState([]);

  useEffect(() => {
    fetch(dataPath)
      .then((res) => res.json())
      .then(setAuthors)
      .catch(console.error);
  }, [dataPath]);

  return (
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
      {authors.map((author, idx) => (
        <div
          key={idx}
          className="border rounded shadow hover:shadow-lg transition"
        >
          <img
            src={author.img}
            alt={author.name}
            className="w-full h-64 object-cover rounded-t"
          />
          <div className="p-4">
            <h5 className="font-semibold mb-2">{author.name}</h5>
            <p className="text-gray-600 mb-2">
              <strong>Email:</strong>{" "}
              <a href={`mailto:${author.email}`} className="underline">
                {author.email}
              </a>
            </p>
            <p>{author.bio}</p>
          </div>
          {author.extraImg && (
            <img
              src={author.extraImg}
              alt={`${author.name} extra`}
              className="w-full h-64 object-cover rounded-b"
            />
          )}
        </div>
      ))}
    </div>
  );
}
