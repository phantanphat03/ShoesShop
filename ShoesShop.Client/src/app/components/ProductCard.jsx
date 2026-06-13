import { Link } from "react-router";

const formatVND = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

export function ProductCard({ product }) {
  return (
    <Link to={`/product/${product.slug}`} state={{ productId: product.id }} className="group block h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white
                      shadow-sm transition-all duration-300
                      hover:-translate-y-1 hover:border-gray-200 hover:shadow-md">

        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={product.imageURL}
            alt={product.name}
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />

            {product.inStock === false && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="bg-gray-800/80 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                Hết hàng
              </span>
            </div>
          )}
          {product.discount > 0 && product.inStock !== false && (
            <span className="absolute left-3 top-3 rounded-full bg-red-500 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white shadow">
              -{product.discount}%
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-gray-900 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          <div className="mt-auto flex items-baseline gap-2">
            <span className="text-base font-bold text-gray-900">
              {formatVND(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs font-medium text-gray-400 line-through">
                {formatVND(product.originalPrice)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
