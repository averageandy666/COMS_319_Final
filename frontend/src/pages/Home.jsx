import Hero from "../Components/Hero";
import FeatureGrid from "../Components/FeatureGrid";
import CategoryLinks from "../components/CategoryLinks";

export default function Home() {
  const features = [
    {
      title: "Order Again",
      description:
        "Easily reorder your favorite swim gear in just a few clicks.",
      image: "./assets/again.png",
      link: "/order-again",
    },
    {
      title: "Affordable Shipping",
      description: "Free shipping on all U.S. orders over $75.",
      image: "./assets/ship_soalvr.png",
    },
    {
      title: "Easy Returns",
      description: "Stress-free returns for a full refund or exchange.",
      image: "./assets/return_aip0sx.png",
      link: "/returns",
    },
    {
      title: "Competitive Swim Gear",
      description: "High-performance gear for casual and competitive swimmers.",
      image: "./assets/gear_qvruyo.png",
    },
  ];

  return (
    <>
      <Hero
        title="Welcome to Splash & Dash"
        description="Your one-stop shop for swimwear, gear, and accessories. Whether you're a casual swimmer or a competitive athlete, we've got everything you need to dive in with confidence."
        bgImage="./assets/home_swimmer_s1ftcz.avif"
      />
      <CategoryLinks />
      <FeatureGrid items={features} />
    </>
  );
}
