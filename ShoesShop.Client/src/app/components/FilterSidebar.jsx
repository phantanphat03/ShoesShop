import { Card, CardContent } from "./ui/card";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";

const formatVND = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(value);

export function FilterSidebar({
  brands = [],
  selectedBrands = [],
  onBrandChange,
  priceRange,
  onPriceChange,
  priceStats = null,
  sizes = [],
  selectedSizes = [],
  onSizeChange,
}) {
  const minBound = priceStats?.min_price ?? 0;
  const maxBound = priceStats?.max_price ?? 5000000;
  const currentRange = priceRange ?? [minBound, maxBound];
  return (
    <div className="space-y-6">
      {brands.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 text-lg font-semibold">Thương hiệu</h3>
            <div className="space-y-3">
              {brands.map((brand) => (
                <div key={brand.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`brand-${brand.id}`}
                    checked={selectedBrands.some((b) => b.id === brand.id)}
                    onCheckedChange={() => onBrandChange(brand)}
                  />
                  <Label
                    htmlFor={`brand-${brand.id}`}
                    className="cursor-pointer text-sm"
                  >
                    {brand.name}
                  </Label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {sizes.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="mb-4 text-lg font-semibold">Kích cỡ</h3>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => {
                const selected = selectedSizes.includes(size);
                return (
                  <button
                    key={size}
                    onClick={() => onSizeChange(size)}
                    className={`h-9 min-w-[2.5rem] px-3 rounded-lg border text-sm font-semibold transition-all
                      ${selected
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-gray-300 hover:border-slate-500'
                      }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-6">
          <h3 className="mb-4 text-lg font-semibold">Khoảng giá</h3>
          <div className="space-y-4">
            <Slider
              min={minBound}
              max={maxBound}
              step={Math.max(1, Math.round((maxBound - minBound) / 100))}
              value={currentRange}
              onValueChange={(value) => onPriceChange(value)}
              className="w-full"
            />
            <div className="flex items-center justify-between text-sm font-medium text-gray-700">
              <span>{currentRange[0] <= minBound ? "Thấp nhất" : formatVND(currentRange[0])}</span>
              <span>{currentRange[1] >= maxBound ? "Tất cả" : formatVND(currentRange[1])}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
