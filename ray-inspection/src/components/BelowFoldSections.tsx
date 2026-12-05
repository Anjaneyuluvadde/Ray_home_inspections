"use client";

import dynamic from "next/dynamic";

const LandingSections = dynamic(
  () => import("@/components/LandingSections")
);

export default function BelowFoldSections() {
  return <LandingSections />;
}
