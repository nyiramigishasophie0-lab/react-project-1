import { useState } from "react";

export function useSort(items) {
  const [key, setKey] = useState("title");

  if (!Array.isArray(items)) {
    return { sorted: null, key, choose: setKey };
  }

  const sorted = [...items].sort((a, b) => {
    if (key === "rating") {
      return (b.rating ?? -1) - (a.rating ?? -1);
    }

    return String(a.title || a.name || "").localeCompare(
      String(b.title || b.name || ""),
      undefined,
      { sensitivity: "base" }
    );
  });

  return { sorted, key, choose: setKey };
}