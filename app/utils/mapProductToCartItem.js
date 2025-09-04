export default function mapProductToCartItem(
  product,
  { color = {}, size = {}, quantity = 1 }
) {
  let mappedProd = {
    key: Date.now().toString(),
    productId: product._id,
    brand: product.brand?.title || "", // string only
    image: {
      url: product.images?.[0]?.url || "",
      cloudId: product.images?.[0]?.cloudId || "",
    },
    title: product.title,
    code: product.code,
    price: product.price,
    discount: product.discount,
    color: color?._id ? color : null, // accept obj or id
    size: size?._id ? { _id: size?._id, title: size?.title } : null, // accept obj or id
    quantity: product?.quantity || 1,
    stock: product?.stock ?? 0,
  };

  return mappedProd;
}
