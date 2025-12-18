export default function Hero({ title, description, bgImage }) {
  return (
    <div
      className="w-full h-[600px] bg-cover bg-center flex flex-col justify-center items-center text-center px-4"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <h1 className="text-5xl font-light text-white mb-4">{title}</h1>
      <p className="text-xl text-white max-w-2xl">{description}</p>
    </div>
  );
}
