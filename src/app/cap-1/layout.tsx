import React from "react";
import { Cap1Provider } from "@/components/cap1/Cap1Context";
import { Cap1Shell } from "@/components/cap1/Cap1Shell";

export default function Cap1Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Cap1Provider>
      <Cap1Shell>{children}</Cap1Shell>
    </Cap1Provider>
  );
}
