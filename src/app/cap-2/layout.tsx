import React from "react";
import { Cap2Provider } from "@/components/cap2/Cap2Context";
import { Cap2Shell } from "@/components/cap2/Cap2Shell";

export default function Cap2Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Cap2Provider>
      <Cap2Shell>{children}</Cap2Shell>
    </Cap2Provider>
  );
}
