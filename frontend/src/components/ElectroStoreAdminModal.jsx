import React, { useEffect } from "react";
import ElectroStoreAdminPanel from "./ElectroStoreAdminPanel.jsx";

export default function ElectroStoreAdminModal({ isOpen, onClose, siteTitle = "Voltix Electronics Flagship" }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-hidden animate-in fade-in duration-200">
      <div className="w-full max-w-7xl h-full max-h-[94vh] shadow-2xl rounded-3xl overflow-hidden flex flex-col">
        <ElectroStoreAdminPanel
          onClose={onClose}
          isModal={true}
          siteTitle={siteTitle}
        />
      </div>
    </div>
  );
}
