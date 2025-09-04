"use client";

import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";

export default function ReturnPolicyAccordion() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleAccordion = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="w-full mx-auto border border-gray-300 overflow-hidden shadow-sm">
      <button
        onClick={toggleAccordion}
        className="w-full flex justify-between items-center px-4 py-3 bg-gray-100 hover:bg-gray-200 transition"
      >
        <h2 className="text-lg font-bold text-right">
          سياسة الاسترجاع والاستبدال
        </h2>
        <FaChevronDown
          className={`transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        className={`transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-[1000px] p-4" : "max-h-0 p-0"
        } overflow-hidden text-sm text-gray-800 leading-6 text-right`}
      >
        <div className="space-y-4">
          <div>
            <h3 className="font-bold mb-1">سياسة الاسترجاع:</h3>
            <ul className="list-disc pr-5 space-y-1">
              <li>
                إذا تم دفع الطلب مسبقًا عن طريق بطاقة الائتمان / بطاقة الخصم،
                فنحن نقدم لعملائنا الكرام خدمة استرداد نقدي على بطاقته المصرفية
                أو من خلال طرق الدفع الأخرى المتاحة.
              </li>
              <li>
                في حالة الإرجاع وكانت طريقة الدفع هي الدفع عند التسليم، يحق
                للعميل استرداد الأموال من فروعنا أو عن طريق التحويل إلى الحساب
                المصرفي للعميل أو المحفظة الإلكترونية لشركات الهاتف المحمول.
              </li>
              <li>على موقعنا، لا يحق للعميل طلب المبلغ نقدًا مرة أخرى.</li>
              <li>لا يشمل رد الأموال رسوم الشحن والمناولة.</li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-1">سياسة الاستبدال والإرجاع:</h3>
            <ul className="list-disc pr-5 space-y-1">
              <li>
                يمكنك استبدال العنصر أو إعادته باسترداد قيمته النقدية خلال 14
                يومًا من استلامه طالما كان في حالته الأصلية ولم يتم استخدامه أو
                تفريغه، مع توفر الفاتورة.
              </li>
              <li>
                بعض المنتجات لها سياسات أو متطلبات مختلفة مرتبطة بمصنعيها
                ووكلائهم.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
