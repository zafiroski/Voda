"use client";

const PrintButton = () => (
  <button
    onClick={() => window.print()}
    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
  >
    Print / Save as PDF
  </button>
);

export default PrintButton;
