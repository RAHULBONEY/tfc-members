import React from "react";
import BottomNav from "./BottomNav";
import MemberHeader from "../MemberHeader";

export default function MemberShell({ children }) {

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col transition-colors duration-300">



      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md mx-auto md:max-w-2xl lg:max-w-4xl p-4 pb-24 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {children}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />

    </div>
  );
}