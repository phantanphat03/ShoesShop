import { useState, useEffect, useRef, useCallback } from "react";
import ProductService from "../services/product.service";
import BrandService from "../services/brand.service";

import { ProductCard } from "../components/ProductCard";
import { HeroBanner } from "../components/HeroBanner";
import { FilterSidebar } from "../components/FilterSidebar";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, RotateCcw, PackageSearch, ArrowUpDown } from "lucide-react";

const LIMIT = 20;

const SORT_OPTIONS = [
  { value: "newest",     label: "Mới nhất" },
  { value: "price_asc",  label: "Giá: Thấp → Cao" },
  { value: "price_desc", label: "Giá: Cao → Thấp" },
  { value: "name_asc",   label: "Tên: A → Z" },
  { value: "name_desc",  label: "Tên: Z → A" },
];

let shopStateCache = {
  isFilterVisible: false,
  searchQuery: "",
  priceRange: null,
  selectedBrands: [],
  selectedSizes: [],
  currentPage: 1,
  sortBy: "newest",
};

export const formatVND = (price) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(price);
};

export function Shop() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, totalItems: 0 });
  const [priceStats, setPriceStats] = useState(null);

  const [brands, setBrands] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState(shopStateCache.selectedBrands);
  const [selectedSizes, setSelectedSizes] = useState(shopStateCache.selectedSizes);
  const [priceRange, setPriceRange] = useState(shopStateCache.priceRange);
  const [searchQuery, setSearchQuery] = useState(shopStateCache.searchQuery);
  const [isFilterVisible, setIsFilterVisible] = useState(shopStateCache.isFilterVisible);
  const [currentPage, setCurrentPage] = useState(shopStateCache.currentPage);

  const [sortBy, setSortBy] = useState(shopStateCache.sortBy);
  const [debouncedSearch, setDebouncedSearch] = useState(shopStateCache.searchQuery);
  const debounceTimer = useRef(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      if (!isFirstRender.current) setCurrentPage(1);
    }, 400);
    return () => clearTimeout(debounceTimer.current);
  }, [searchQuery]);

  useEffect(() => {
    BrandService.getAllBrands()
      .then((res) => {
        const list = Array.isArray(res) ? res : (res.data || []);
        setBrands(list.map((b) => ({ id: b.id, name: b.name })));
      })
      .catch(() => setBrands([]));
    ProductService.getAllSizes()
      .then((res) => setSizes(Array.isArray(res) ? res : (res.data || [])))
      .catch(() => setSizes([]));
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const effectiveRange = priceRange;
        const res = await ProductService.getAllProducts({
          page: currentPage,
          limit: LIMIT,
          search: debouncedSearch,
          brandIds: selectedBrands.map((b) => b.id),
          minPrice: effectiveRange ? effectiveRange[0] : undefined,
          maxPrice: effectiveRange ? effectiveRange[1] : undefined,
          sortBy: sortBy !== "newest" ? sortBy : undefined,
          sizes: selectedSizes.length > 0 ? selectedSizes : undefined,
        });

        setProducts(Array.isArray(res.data) ? res.data : []);
        if (res.pagination) setPagination(res.pagination);

        if (res.price_stats) {
          const { min_price, max_price } = res.price_stats;
          setPriceStats({ min_price, max_price });
          if (priceRange === null) {
            const initRange = [min_price, max_price];
            setPriceRange(initRange);
            shopStateCache.priceRange = initRange;
          }
        }
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, [currentPage, debouncedSearch, selectedBrands, priceRange, sortBy, selectedSizes]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const productsSection = document.getElementById("products");
    if (productsSection && window.scrollY > 300) {
      const y = productsSection.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [currentPage, debouncedSearch, selectedBrands, priceRange, sortBy, selectedSizes]);

  useEffect(() => { shopStateCache.isFilterVisible = isFilterVisible; }, [isFilterVisible]);
  useEffect(() => { shopStateCache.searchQuery = searchQuery; }, [searchQuery]);
  useEffect(() => { shopStateCache.priceRange = priceRange; }, [priceRange]);
  useEffect(() => { shopStateCache.sortBy = sortBy; }, [sortBy]);
  useEffect(() => { shopStateCache.selectedBrands = selectedBrands; }, [selectedBrands]);
  useEffect(() => { shopStateCache.currentPage = currentPage; }, [currentPage]);

  const handleBrandChange = useCallback((brand) => {
    setSelectedBrands((prev) =>
      prev.some((b) => b.id === brand.id)
        ? prev.filter((b) => b.id !== brand.id)
        : [...prev, brand]
    );
    setCurrentPage(1);
  }, []);

  const handleResetFilters = () => {
    const resetRange = priceStats ? [priceStats.min_price, priceStats.max_price] : null;
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedBrands([]);
    setSelectedSizes([]);
    setPriceRange(resetRange);
    setSortBy("newest");
    setCurrentPage(1);
  };

  const handleSizeChange = useCallback((size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
    setCurrentPage(1);
  }, []);

  const filteredProducts = products;
  const totalPages = pagination.total_pages;

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    const pages = [];
    const delta = 2;
    const left = Math.max(1, currentPage - delta);
    const right = Math.min(totalPages, currentPage + delta);
    for (let i = left; i <= right; i++) pages.push(i);
    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 font-sans selection:bg-slate-200 selection:text-slate-900 pb-20">
      <HeroBanner />

      <div className="w-full px-4 md:px-6 pt-4" id="products">

        <div className="sticky top-20 z-20 mb-10 flex flex-col gap-4 bg-white/80 backdrop-blur-xl p-4 md:p-5 rounded-[2rem] shadow-sm border border-white md:flex-row md:items-center transition-all">

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsFilterVisible(!isFilterVisible)}
            className={`flex h-14 w-fit items-center gap-2 px-6 text-[15px] font-medium rounded-2xl border transition-all shrink-0 ${isFilterVisible
              ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 shadow-md'
              : 'bg-white text-slate-700 border-gray-200 hover:bg-gray-50'
              }`}
          >
            <SlidersHorizontal className="size-5" />
            <span className="hidden sm:inline">Bộ lọc</span>
          </Button>

          <div className="flex w-full flex-1 items-center md:ml-2 gap-3">
            <div className="relative w-full group">
              <Search className="absolute left-5 top-1/2 size-5 -translate-y-1/2 text-gray-400 group-focus-within:text-slate-900 transition-colors" />
              <Input
                placeholder="Tìm kiếm phong cách của bạn..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-14 w-full pl-14 pr-4 text-[15px] bg-gray-100/70 border-transparent rounded-2xl placeholder:text-gray-500 focus:bg-white focus:border-slate-900 focus:ring-0 transition-all shadow-inner"
              />
            </div>

            <Button
              type="button"
              variant="ghost"
              onClick={handleResetFilters}
              title="Làm mới bộ lọc"
              className="flex h-14 w-14 items-center justify-center shrink-0 rounded-2xl text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            >
              <RotateCcw className="size-5" />
            </Button>
          </div>

          <div className="relative shrink-0">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="h-14 pl-9 pr-4 text-[14px] font-medium bg-gray-100/70 border-transparent rounded-2xl text-slate-700 focus:bg-white focus:border-slate-900 focus:ring-0 outline-none transition-all cursor-pointer appearance-none"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {!isLoading && (
            <div className="shrink-0 hidden lg:flex items-center justify-center px-5 py-2.5 bg-slate-100 text-slate-700 text-sm font-semibold rounded-full border border-slate-200">
              {pagination.total_items} SẢN PHẨM
            </div>
          )}
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">

          {isFilterVisible && (
            <div className="w-full lg:w-[300px] shrink-0 transition-all duration-300 ease-in-out">
              <div className="sticky top-[150px] max-h-[calc(100vh-180px)] overflow-y-auto bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 scrollbar-thin scrollbar-thumb-gray-200">
                <FilterSidebar
                  brands={brands}
                  selectedBrands={selectedBrands}
                  onBrandChange={handleBrandChange}
                  priceRange={priceRange}
                  onPriceChange={setPriceRange}
                  priceStats={priceStats}
                  sizes={sizes}
                  selectedSizes={selectedSizes}
                  onSizeChange={handleSizeChange}
                />
              </div>
            </div>
          )}

          <div className="flex-1">
            {isLoading ? (
              <div className={`grid gap-6 md:gap-8 ${isFilterVisible
                ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                }`}
              >
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="aspect-[3/4] rounded-[2rem] bg-gray-200 animate-pulse" />
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <>
                <div className={`grid gap-6 md:gap-8 ${isFilterVisible
                  ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                  : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
                  }`}
                >
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-16 flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 bg-white text-slate-700 transition-all hover:bg-gray-50 hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                    >
                      <ChevronLeft className="size-5" />
                    </button>

                    <div className="flex items-center gap-2 mx-2">
                      {getPageNumbers()[0] > 1 && (
                        <>
                          <PageBtn page={1} current={currentPage} onClick={goToPage} />
                          {getPageNumbers()[0] > 2 && <span className="px-2 text-gray-400">...</span>}
                        </>
                      )}

                      {getPageNumbers().map((p) => (
                        <PageBtn key={p} page={p} current={currentPage} onClick={goToPage} />
                      ))}

                      {getPageNumbers().at(-1) < totalPages && (
                        <>
                          {getPageNumbers().at(-1) < totalPages - 1 && <span className="px-2 text-gray-400">...</span>}
                          <PageBtn page={totalPages} current={currentPage} onClick={goToPage} />
                        </>
                      )}
                    </div>

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 bg-white text-slate-700 transition-all hover:bg-gray-50 hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-gray-300 bg-white p-12 text-center shadow-sm">
                <div className="bg-gray-50 p-6 rounded-full mb-6">
                  <PackageSearch className="size-12 text-gray-400" />
                </div>
                <h2 className="mb-3 text-2xl font-bold text-slate-900">
                  Không tìm thấy sản phẩm
                </h2>
                <p className="mb-8 text-gray-500 max-w-md text-lg leading-relaxed">
                  Chúng tôi không tìm thấy mặt hàng nào khớp với tìm kiếm hoặc bộ lọc của bạn.
                </p>
                <Button
                  onClick={handleResetFilters}
                  className="h-14 px-8 rounded-xl bg-slate-900 text-white text-base font-medium hover:bg-slate-800 transition-colors shadow-md hover:-translate-y-1"
                >
                  Xóa toàn bộ lọc
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PageBtn({ page, current, onClick }) {
  const isActive = page === current;
  return (
    <button
      onClick={() => onClick(page)}
      className={`flex h-12 min-w-[3rem] items-center justify-center rounded-xl text-base font-semibold transition-all px-2
        ${isActive
          ? "bg-slate-900 text-white shadow-md hover:-translate-y-0.5"
          : "bg-white text-slate-600 border border-transparent hover:bg-gray-100"
        }`}
    >
      {page}
    </button>
  );
}
