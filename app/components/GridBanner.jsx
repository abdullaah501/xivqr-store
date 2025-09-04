import Image from "next/image";

export default function GridBanner({ pics }) {

  return (
    <section className="max-w-[1500px] max-h-fit mx-auto p-4">
      <div className="flex gap-3 max-h-[650px]">
        <div className="rounded-lg overflow-clip w-1/4 max-h-full">
          <Image
            src={`/api/upload/proxyImage?key=${encodeURIComponent(
              pics[3]?.cloudId
            )}`}
            alt="Banner"
            width={400}
            height={300}
            className="w-full h-full "
          />
        </div>
        <div className="flex-1 flex flex-col gap-3 max-h-full">
          <div className="rounded-lg overflow-clip w-full h-1/2">
            <Image
              src={`/api/upload/proxyImage?key=${encodeURIComponent(
                pics[0]?.cloudId
              )}`}
              alt="Banner"
              width={400}
              height={300}
              className="w-full h-full "
            />
          </div>
          <div className="w-full h-1/2 flex gap-3 justify-center">
            <div className="rounded-lg overflow-clip w-full">
              <Image
                src={`/api/upload/proxyImage?key=${encodeURIComponent(
                  pics[1]?.cloudId
                )}`}
                alt="Banner"
                width={400}
                height={300}
                className="w-full h-full"
              />
            </div>
            <div className="rounded-lg overflow-clip w-full">
              <Image
                src={`/api/upload/proxyImage?key=${encodeURIComponent(
                  pics[2]?.cloudId
                )}`}
                alt="Banner"
                width={400}
                height={300}
                className="w-full h-full "
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    // <div className="grid grid-cols-6 grid-rows-4 gap-4 min-h-[800px] max-w-[1500px] mx-auto">
    //   {pics.map((img, i) => {
    //     const gridClasses = {
    //       0: "h-auto col-span-4 row-span-2",
    //       1: "h-auto col-start-1 col-end-3 row-start-3 row-end-5",
    //       2: "h-auto col-start-3 col-end-5 row-start-3 row-end-5",
    //       3: "h-auto col-start-5 col-end-7 row-start-1 row-end-5",
    //     };

    //     return (
    //       <div
    //         key={img.key || i}
    //         className={`${gridClasses[i]} relative group rounded-xl overflow-hidden bg-gray-100`}
    //         dir="ltr"
    //       >
    //         <Image
    //           src={`/api/upload/proxyImage?key=${encodeURIComponent(
    //             img.cloudId
    //           )}`}
    //           alt={`شبكة ${i + 1}`}
    //           fill
    //           className="object-cover"
    //         />
    //       </div>
    //     );
    //   })}
    // </div>
  );
}

{
  /*
  import Image from "next/image";

export default function GridBanner() {

  return (
    <section className="max-w-[1500px] mx-auto px-4 py-8">
      <div className="flex gap-3">
        <div className="w-1/4">
          <Image
            src={"/Laptop-Bags-Ara.webp"}
            alt="Banner"
            width={400}
            height={300}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="flex-1 flex flex-col gap-3">
          <div className="w-full h-1/2">
            <Image
              src={"/Laptop-Accessories-Ara.webp"}
              alt="Banner"
              width={400}
              height={300}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="w-full h-1/2 flex gap-3 justify-center">
            <div>
              <Image
                src={"/Laptop-Spare-Parts-Ara.webp"}
                alt="Banner"
                width={400}
                height={300}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <Image
                src={"/Keyboard-and-mouse-Ara.webp"}
                alt="Banner"
                width={400}
                height={300}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}*/
}
