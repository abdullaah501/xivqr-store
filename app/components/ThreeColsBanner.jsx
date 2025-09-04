import Image from "next/image";

const images = ["/banner-1.avif", "/banner-2.avif", "/banner-3.avif"];

export default function ThreeColsBanner({ pics }) {
  return (
    <div className="overflow-x-auto scrollbar-hide px-4 py-6">
      <div className="flex max-w-[1440px] gap-4 w-fit mx-auto">
        {pics &&
          pics.map((banner, index) => (
            <div
              key={index}
              className="min-w-full sm:min-w-[300px] md:min-w-[400px] h-[200px] sm:h-[250px] md:h-[300px] rounded-lg overflow-hidden transition-transform duration-500 hover:scale-105"
            >
              <Image
                src={`/api/upload/proxyImage?key=${encodeURIComponent(
                  banner?.cloudId
                )}`}
                alt={`Banner ${index + 1}`}
                width={400}
                height={300}
                className="w-full h-full object-contain"
              />
            </div>
          ))}
      </div>
    </div>
  );
}
