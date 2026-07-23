"use client";

import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      
      if (!response.ok) {
        throw new Error("Logout failed");
      }
      
      toast.success("Logged out successfully!");
      
      // Delay navigation slightly so the toast is visible, and use location.href to bypass Next.js client cache
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (error) {
      toast.error("Failed to log out. Please try again.");
    }
  }

  return (
    <button type="button" onClick={handleLogout} className="nav-button">
      Logout
    </button>
  );
}
