"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Home, ArrowLeft } from "lucide-react";

const BackAndHome: React.FC = () => {
  const router = useRouter();

  return (
    <div>
      {/* Navigation Buttons */}
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => router.push("/crm/buyers/dailytasks")}
          className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors duration-200"
        >
          <Home className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default BackAndHome;
