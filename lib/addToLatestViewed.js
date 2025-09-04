"use client";

function addToLatestViewed(productId) {
  if (typeof window === "undefined") return;

  const oldViewed = JSON.parse(localStorage.getItem("latestViewed")) || [];

  const filtered = oldViewed.filter((id) => id !== productId);

  const updated = [productId, ...filtered].slice(0, 10);

  localStorage.setItem("latestViewed", JSON.stringify(updated));
}

export default addToLatestViewed;
