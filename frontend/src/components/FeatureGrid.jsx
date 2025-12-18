import { Link } from "react-router-dom";

export default function FeatureGrid({ items }) {
  return (
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-6 my-10">
      {items.map((item, idx) => (
        <Link
          key={idx}
          to={item.link || "#"}
          className="border rounded shadow hover:shadow-lg transition block"
        >
          <img src={item.image} alt={item.title} className="w-full rounded-t" />
          <div className="p-4">
            <h5 className="font-semibold mb-2">{item.title}</h5>
            <p className="text-gray-600">{item.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
