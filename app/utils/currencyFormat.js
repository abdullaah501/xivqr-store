export const currencyFormat = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
  }).format(price);
