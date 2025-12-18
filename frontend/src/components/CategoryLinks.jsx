import { Link } from "react-router-dom";

export default function CategoryLinks() {
  const categories = [
    { title: "Men's Suits", link: "/gear?category=mens" },
    { title: "Women's Suits", link: "/gear?category=womens" },
    { title: "Swim Gear", link: "/gear?category=gear" },
    { title: "FAQ", link: "/faq" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 my-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {categories.map((category, idx) => (
          <Link
            key={idx}
            to={category.link}
            className="border-2 border-gray-800 rounded-lg py-6 text-center text-xl font-bold text-gray-800 hover:bg-gray-100 transition-colors"
          >
            {category.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
