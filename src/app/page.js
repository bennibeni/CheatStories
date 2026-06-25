"use client";

import dynamic from "next/dynamic";

const RandomCouplePage = dynamic(() => import("./RandomCouplePage"), {
  ssr: false,
});

export default function Page() {
  return (
    <div className="min-h-screen bg-zinc-50 p-8 dark:bg-black">
      <div className="mx-auto max-w-7xl space-y-4">
        <h1 className="text-center text-3xl font-bold text-zinc-900 dark:text-white">
          <RandomCouplePage />
        </h1>
      </div>
    </div>
  );
}
