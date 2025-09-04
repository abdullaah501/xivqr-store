import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IoCartOutline } from "react-icons/io5";
import { RxCross2 } from "react-icons/rx";
import SearchBar from "./products/SearchBar";
import SidebarSection from "./SidebarSection";
import SignOutBtn from "./ui/SignoutBtn";

export default function MobileSidebar({
  isOpen,
  onClose,
  links,
  cartCounter,
  session,
}) {
  const [openSection, setOpenSection] = useState(null);
  const router = useRouter();

  const handleSectionClick = (link) => {
    if (link?.subCategories?.length === 0) {
      // No subcategories → navigate to main category route
      router.push(
        `/categories/${link._id}?name=${encodeURIComponent(
          link.name
        )}&type=category`
      );
      onClose();
    }

    else if (openSection === link?._id) {
      // Second click → navigate to category
      router.push(
        `/categories/${link._id}?name=${encodeURIComponent(
          link.name
        )}&type=category`
      );
      onClose();
    } else {
      // First click → open section
      setOpenSection(link?._id);
    }
  };

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black bg-opacity-50 md:hidden transition-opacity duration-300 z-40 ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />
      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 w-full h-full bg-white z-50 p-6 shadow-lg transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-primary-blue">القائمة</h2>
          <button onClick={onClose}>
            <RxCross2 size={24} />
          </button>
        </div>

        {/* Account link */}
        <Link
          href="/login"
          onClick={onClose}
          className="text-primary-blue text-base border-b pb-2 block"
        >
          حسابي
        </Link>

        {/* Cart link */}
        <Link
          href="/cart"
          onClick={onClose}
          className="text-primary-blue text-base border-b flex py-2 mt-2 relative"
        >
          <span className="absolute -top-1.5 -right-1.5 text-[10px] sm:text-xs h-5 w-5 bg-primary-yellow rounded-full flex justify-center items-center font-bold">
            {cartCounter}
          </span>
          <IoCartOutline size={24} />
          <span className="">عربة التسوق</span>
        </Link>

        {/* Section Links */}
        <div className="mt-6 space-y-4">
          {links?.map((link) => (
            <SidebarSection
              key={link?._id}
              section={link}
              isOpen={openSection === link?._id}
              toggle={() => handleSectionClick(link)}
              onClose={onClose}
            />
          ))}
        </div>
        <div className="w-fit mt-5">
          {!session ? (
            <div className="text-end">
              <p className="text-sm text-light-blue whitespace-nowrap">
                تسجيل الدخول / حساب جديد
              </p>
              <Link href="/login" onClick={onClose} className="text-primary-blue text-sm">
                حسابي
              </Link>
            </div>
          ) : session?.user?.role === "admin" ? (
            <Link href="/dashboard/products" onClick={onClose} className="text-primary-blue text-sm">
              لوحة التحكم
            </Link>
          ) : (
            <div className="text-end flex items-end flex-col gap-1">
              <p className="text-sm text-light-blue whitespace-nowrap">
                مرحبا {session?.user?.name}
              </p>
              <SignOutBtn onClose={onClose} />

            </div>
          )}
        </div>
      </div>
    </>
  );
}
