import React from "react";
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CRMLayout({ children }: { children: React.ReactNode }) {
  // Skip authentication check for login page
  // This check runs on the server
  const pathname =
    typeof window !== "undefined" ? window.location.pathname : "";

  if (!pathname.includes("/crm/login")) {
    // Check if user is authenticated
    const user = getAuthUser();

    if (!user) {
      // If not authenticated, redirect to login page
      redirect("/crm");
    }
  }

  return (
    <div>
      <ToastContainer position="top-right" />
      {children}
    </div>
  );
}
