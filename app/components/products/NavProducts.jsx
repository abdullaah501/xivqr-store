"use client";

export default function TabNavigation({ activeTab, setActiveTab }) {
  return (
    <div className="max-w-3xl mx-auto pt-10">
      {/* Tab Buttons */}
      <div className="flex gap-3 mb-4 px-2">
        <button
          onClick={() => setActiveTab("tab1")}
          className={`transition-all duration-300 ease-in-out rounded-full flex-1 px-6 py-2 text-sm font-semibold border-2 shadow-sm
            ${
              activeTab === "tab1"
                ? "global-gradient text-white border-transparent shadow-lg scale-105"
                : "bg-white text-gray-600 hover:text-gray-800 border-gray-300 hover:border-gray-500 hover:shadow-md"
            }
          `}
        >
          أنشئ منتج
        </button>
        <button
          onClick={() => setActiveTab("tab2")}
          className={`transition-all duration-300 ease-in-out rounded-full flex-1 px-6 py-2 text-sm font-semibold border-2 shadow-sm
            ${
              activeTab === "tab2"
                ? "global-gradient text-white border-transparent shadow-lg scale-105"
                : "bg-white text-gray-600 hover:text-gray-800 border-gray-300 hover:border-gray-500 hover:shadow-md"
            }
          `}
        >
          أدرج منتج
        </button>
      </div>
    </div>
  );
}
