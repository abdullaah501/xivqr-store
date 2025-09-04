"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import StarRatings from "react-star-ratings";
import { addRateToProduct } from "@/app/actions/productsActions";
import debounce from "@/lib/debounce";
import getFingerprint from "@/lib/getFingerprint";

export default function AddRate({ id, initVal, rates }) {
  const [rating, setRating] = useState(initVal);

  // Create the debounced function once using useMemo.
  // We include `id` in the dependency array in case it changes.
  const debouncedRating = useMemo(
    () =>
      debounce(async (data) => {
        if (!data.id || data.rating == null) return;

        try {
          const fingerprint = await getFingerprint();

          const res = await addRateToProduct({
            id,
            rating: data.rating,
            fingerprint,
          });

          const oldRates = JSON.parse(localStorage.getItem("r-done")) || [];
          const allRates = [...oldRates, res];

          localStorage.setItem("r-done", JSON.stringify(allRates));

          toast.success("Rating added");
        } catch (err) {
          toast.error(err.message ?? "Error adding rating");
        }
      }, 700),
    [id]
  );

  const handleRating = (rate) => {
    setRating(rate);

    const ratingsIds = JSON.parse(localStorage.getItem("r-done")) || [];

    if (ratingsIds.length > 0) {
      const existingRating = ratingsIds.includes(id);

      if (existingRating) {
        toast.error("You have already rated this product");
        return;
      }
    }

    if (rating === rate) return;

    if (rates) {
    }

    debouncedRating({ rating: rate, id });
  };

  return (
    <StarRatings
      rating={rating}
      starRatedColor="#FFD700"
      starEmptyColor="#D3D3D3"
      changeRating={handleRating}
      numberOfStars={5}
      name="rating"
      starDimension="25px"
      starSpacing="5px"
    />
  );
}
