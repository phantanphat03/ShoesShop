import { useParams, useNavigate, useLocation } from "react-router";
import { useState, useEffect, useCallback } from "react";
import ProductService from "../services/product.service";
import InventoryService from "../services/inventory.service";
import RatingService from "../services/rating.service";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import {
  Star, Minus, Plus,
  Loader2, Package,
  Pencil, Trash2, Send, X,
  ChevronUp, ChevronDown
} from "lucide-react";

export function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromCart = location.state?.fromCart === true;

  const { addToCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  const [product, setProduct] = useState(null);
  const [inventories, setInventories] = useState([]);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImage, setActiveImage] = useState("");

  const [thumbStartIndex, setThumbStartIndex] = useState(0);
  const MAX_THUMBNAILS = 6;

  const [recommendations, setRecommendations] = useState([]);
  const [recommendationRows, setRecommendationRows] = useState(1);
  const RECOMMENDATIONS_PER_ROW = 5;

  const [ratings, setRatings] = useState([]);
  const [myRating, setMyRating] = useState(null);
  const [ratingsLoading, setRatingsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoverStar, setHoverStar] = useState(0);
  const [form, setForm] = useState({ rating: 5, comment: "" });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setIsLoading(true);

        const stateProductId = location.state?.productId;
        const productRes = stateProductId
          ? await ProductService.getProductById(stateProductId)
          : await ProductService.getProductBySlug(slug);

        const prodData = productRes?.data || productRes;
        const productId = prodData.id;

        const [inventoryRes, recRes] = await Promise.all([
          InventoryService.getByProductId(productId),
          ProductService.getRecommendations(productId, RECOMMENDATIONS_PER_ROW * 3).catch(() => []),
        ]);
        setProduct(prodData);

        let defaultImg = prodData.imageURL || prodData.image;
        if (prodData.images && prodData.images.length > 0) {
          const sorted = [...prodData.images].sort((a, b) => a.displayOrder - b.displayOrder);
          defaultImg = sorted[0].imageURL;
        }
        setActiveImage(defaultImg);

        setRecommendations(Array.isArray(recRes) ? recRes : (recRes?.data ?? []));
        setRecommendationRows(1);

        const invList = Array.isArray(inventoryRes?.data)
          ? inventoryRes.data
          : Array.isArray(inventoryRes)
            ? inventoryRes
            : [];
        setInventories(invList);

        if (location.state?.editSize) {
          const matchedInv = invList.find((inv) => String(inv.size) === String(location.state.editSize));
          if (matchedInv) {
            setSelectedSize(matchedInv);
            if (location.state.editQuantity && location.state.editQuantity <= matchedInv.quantity) {
              setQuantity(location.state.editQuantity);
            } else if (location.state.editQuantity && matchedInv.quantity > 0) {
              setQuantity(matchedInv.quantity);
            }
          }
        }
      } catch {
        setProduct(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAll();
  }, [slug, location.state]);

  const fetchRatings = useCallback(async () => {
    if (!product?.id) return;
    setRatingsLoading(true);
    try {
      const [allRes, myRes] = await Promise.allSettled([
        RatingService.getByProduct(product.id),
        isAuthenticated ? RatingService.getMyRating(product.id) : Promise.resolve(null),
      ]);
      setRatings(allRes.status === "fulfilled" ? (allRes.value ?? []) : []);
      const mine = myRes.status === "fulfilled" ? myRes.value : null;
      setMyRating(mine);
      if (mine) setForm({ rating: mine.ratingValue, comment: mine.comment ?? "" });
    } catch {
    } finally {
      setRatingsLoading(false);
    }
  }, [product?.id, isAuthenticated]);

  useEffect(() => {
    if (activeTab === "review") fetchRatings();
  }, [activeTab, fetchRatings]);

  const handleSelectSize = (inv) => {
    setSelectedSize(inv);
    setQuantity(1);
  };

  const selectedStock = selectedSize?.quantity ?? 0;

  const incrementQuantity = () => {
    if (quantity < selectedStock) setQuantity((q) => q + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng!");
      navigate("/login");
      return;
    }
    if (!selectedSize) {
      toast.warning("Vui lòng chọn size trước khi thêm vào giỏ!");
      return;
    }
    try {
      setIsAdding(true);
      await addToCart(selectedSize.id, quantity);
      toast.success(`Đã thêm ${quantity} x ${product.name} (Size ${selectedSize.size}) vào giỏ hàng!`);
    } catch (error) {
      const msg = error?.response?.data?.messageCode ?? "Không thể thêm vào giỏ hàng, vui lòng thử lại!";
      toast.error(msg);
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập!");
      navigate("/login");
      return;
    }
    if (!selectedSize) {
      toast.warning("Vui lòng chọn size!");
      return;
    }
    try {
      setIsAdding(true);
      await addToCart(selectedSize.id, quantity);
      navigate("/cart");
    } catch (error) {
      const msg = error?.response?.data?.messageCode ?? "Lỗi, vui lòng thử lại!";
      toast.error(msg);
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="size-8 text-slate-900 animate-spin" />
          <p className="text-gray-500 font-medium">Đang tải sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100 max-w-md w-full">
          <Package className="size-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Không tìm thấy sản phẩm</h2>
          <p className="text-gray-500 mb-8">Sản phẩm không tồn tại hoặc đã bị xóa.</p>
          <button
            className="h-12 px-8 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors shadow-sm"
            onClick={() => navigate("/")}
          >
            Quay lại Cửa hàng
          </button>
        </div>
      </div>
    );
  }

  const galleryImages = product.images && product.images.length > 0
    ? [...product.images].sort((a, b) => a.displayOrder - b.displayOrder).map(img => img.imageURL)
    : [product.imageURL || product.image];

  const isOutOfStock = inventories.length === 0;
  const soldCount = product.soldCount ?? 0;
  const rating = product.ratingAverage ?? 0;
  const reviewCount = product.ratingCount ?? 0;
  const discount = product.discount ?? 0;
  const oldPrice = product.originalPrice;

  return (
    <div className="min-h-screen bg-gray-50 text-slate-900 font-sans pb-24 selection:bg-slate-200 selection:text-slate-900">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6 pt-6">

        <nav className="flex items-center text-sm text-gray-500 mb-6">
          <button onClick={() => navigate("/")} className="hover:text-slate-900 transition-colors">
            Trang chủ
          </button>
          <span className="mx-2">/</span>
          {fromCart && (
            <>
              <button onClick={() => navigate("/cart")} className="hover:text-slate-900 transition-colors">
                Giỏ hàng
              </button>
              <span className="mx-2">/</span>
            </>
          )}
          <span className="text-slate-900 font-medium truncate">{product.name}</span>
        </nav>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex flex-col lg:flex-row gap-10">

            <div className="w-full lg:w-7/12 flex flex-col gap-6">

              <div className="flex gap-4">

                <div className="hidden sm:flex flex-col gap-3 w-20 shrink-0 relative">
                  {galleryImages.slice(thumbStartIndex, thumbStartIndex + MAX_THUMBNAILS).map((img, idx) => {
                    const globalIdx = thumbStartIndex + idx;
                    const isTopEdge = idx === 0 && thumbStartIndex > 0;
                    const isBottomEdge = idx === MAX_THUMBNAILS - 1 && thumbStartIndex + MAX_THUMBNAILS < galleryImages.length;

                    return (
                      <button
                        key={globalIdx}
                        className={`relative aspect-square rounded-lg border-2 overflow-hidden transition-all ${activeImage === img ? "border-slate-900" : "border-transparent hover:border-gray-300"
                          }`}
                        onClick={() => {
                          setActiveImage(img);
                          if (isTopEdge) setThumbStartIndex((prev) => prev - 1);
                          if (isBottomEdge) setThumbStartIndex((prev) => prev + 1);
                        }}
                      >
                        <img
                          src={img}
                          alt={`thumbnail-${globalIdx}`}
                          className={`w-full h-full object-cover bg-gray-100 transition-opacity ${isTopEdge || isBottomEdge ? "opacity-40" : "opacity-100"
                            }`}
                        />
                        {isTopEdge && (
                          <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-white/60 to-transparent pt-1">
                            <ChevronUp className="size-5 text-slate-900" />
                          </div>
                        )}
                        {isBottomEdge && (
                          <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-white/60 to-transparent pb-1">
                            <ChevronDown className="size-5 text-slate-900" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="relative flex-1 aspect-[4/3] sm:aspect-square bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center">
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = "https://placehold.co/600x600/f3f4f6/9ca3af?text=No+Image"; }}
                  />
                </div>
              </div>
            </div>

            <div className="w-full lg:w-5/12 flex flex-col">

              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 text-[13px] text-gray-600 mb-5">
                <span className="font-semibold text-slate-900">{soldCount} Đã bán</span>
                <span className="text-gray-300 text-[10px]">●</span>

                {reviewCount > 0 ? (
                  <>
                    <div className="flex items-center text-yellow-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`size-3.5 ${s <= Math.round(rating) ? 'fill-current' : 'text-gray-200 fill-gray-200'}`}
                        />
                      ))}
                    </div>
                    <span className="font-bold text-slate-900 ml-0.5">{rating}</span>
                    <span className="text-gray-300 text-[10px]">●</span>
                    <span>{reviewCount} Đánh giá</span>
                  </>
                ) : (
                  <span className="text-gray-400 italic">Chưa có đánh giá</span>
                )}
              </div>

              <div className="mb-6">
                <div className="flex items-end gap-3 mb-1">
                  <span className="text-[32px] font-extrabold text-slate-900 leading-none">
                    {Number(product.price).toLocaleString("vi-VN")}₫
                  </span>
                </div>
                {oldPrice && oldPrice !== product.price && (
                  <div className="flex items-center gap-2">
                    <span className="text-base text-gray-400 line-through font-medium">
                      {Number(oldPrice).toLocaleString("vi-VN")}₫
                    </span>
                    {discount > 0 && (
                      <span className="text-sm font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Giảm {discount}%
                      </span>
                    )}
                  </div>
                )}
              </div>

              {isOutOfStock ? (
                <div className="text-gray-500 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100 mb-6">
                  😢 Sản phẩm hiện tại đang tạm hết hàng.
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-bold text-slate-900">Chọn Size</span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {inventories.map((inv) => {
                        const isSelected = selectedSize?.id === inv.id;
                        const outOfStock = inv.quantity <= 0;
                        return (
                          <button
                            key={inv.id}
                            disabled={outOfStock}
                            onClick={() => handleSelectSize(inv)}
                            className={`relative h-11 min-w-[3.5rem] px-3 rounded-lg border text-sm font-bold transition-all overflow-hidden
                              ${isSelected
                                ? 'border-slate-900 bg-slate-900 text-white'
                                : outOfStock
                                  ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                                  : 'border-gray-300 bg-white text-slate-700 hover:border-slate-500'
                              }`}
                          >
                            {inv.size}
                            {outOfStock && (
                              <div className="absolute top-1/2 left-0 w-full h-[1.5px] bg-gray-200 -rotate-[25deg]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {selectedSize && (
                      <p className="text-xs text-gray-500 mt-2 font-medium">
                        Kho còn: {selectedSize.quantity} sản phẩm
                      </p>
                    )}
                  </div>

                  <div className="mb-8">
                    <span className="block text-sm font-bold text-slate-900 mb-3">Số lượng</span>
                    <div className="flex items-center border border-gray-300 rounded-lg bg-white h-11 w-32 overflow-hidden">
                      <button
                        className="w-10 h-full flex items-center justify-center text-slate-600 hover:bg-gray-100 disabled:opacity-50"
                        onClick={decrementQuantity}
                        disabled={quantity <= 1 || !selectedSize}
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="flex-1 text-center font-bold text-slate-900 text-sm">
                        {quantity}
                      </span>
                      <button
                        className="w-10 h-full flex items-center justify-center text-slate-600 hover:bg-gray-100 disabled:opacity-50"
                        onClick={incrementQuantity}
                        disabled={!selectedSize || quantity >= selectedStock}
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 mb-6">
                    <button
                      className="w-full h-12 flex items-center justify-center rounded-xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleBuyNow}
                      disabled={!selectedSize || isAdding}
                    >
                      Mua ngay
                    </button>

                    <button
                      className="w-full h-12 flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-bold text-sm hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      onClick={handleAddToCart}
                      disabled={!selectedSize || isAdding}
                    >
                      {isAdding ? <Loader2 className="size-4 animate-spin" /> : null}
                      Thêm vào Giỏ Hàng
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">

          <div className="flex items-center justify-between border-b border-gray-200 mb-8">
            <div className="flex gap-8">
              {["description", "review"].map((tab) => (
                <button
                  key={tab}
                  className={`pb-4 text-sm font-bold capitalize transition-colors border-b-2 -mb-[1px] ${activeTab === tab
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-gray-500 hover:text-slate-700"
                    }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === "description" ? "Mô tả sản phẩm" : "Đánh giá"}
                </button>
              ))}
            </div>

          </div>

          <div className="min-h-[200px]">
            {activeTab === "description" && (
              <div className="w-full text-[15px] text-gray-700 leading-relaxed">
                <h3 className="font-bold text-lg text-slate-900 mb-4">Chi tiết sản phẩm</h3>
                {product.description && (
                  <p className="mb-6">{product.description}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                  <div className="flex"><span className="w-32 text-gray-500">Thương hiệu</span><strong className="text-slate-900">{product.brand || "Đang cập nhật"}</strong></div>
                  {product.warranty && (
                    <div className="flex"><span className="w-32 text-gray-500">Bảo hành</span><strong className="text-slate-900">{product.warranty}</strong></div>
                  )}
                  {product.material && (
                    <div className="flex"><span className="w-32 text-gray-500">Chất liệu</span><strong className="text-slate-900">{product.material}</strong></div>
                  )}
                  <div className="flex"><span className="w-32 text-gray-500">Tình trạng</span><strong className="text-slate-900">{isOutOfStock ? "Hết hàng" : "Còn hàng mới 100%"}</strong></div>
                </div>
              </div>
            )}

            {activeTab === "review" && (
              <div className="w-full">

                {isAuthenticated ? (
                  <div className="mb-10">
                    {myRating && !isEditing ? (
                      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-blue-700 mb-2">Đánh giá của bạn</p>
                            <div className="flex items-center gap-1 mb-3">
                              {[1, 2, 3, 4, 5].map(s => (
                                <Star key={s} className={`size-5 ${s <= myRating.ratingValue ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                              ))}
                              <span className="ml-1 text-sm font-bold text-slate-700">{myRating.ratingValue}/5</span>
                            </div>
                            {myRating.comment && <p className="text-[15px] text-slate-700 leading-relaxed">{myRating.comment}</p>}
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              onClick={() => { setIsEditing(true); setForm({ rating: myRating.ratingValue, comment: myRating.comment ?? "" }); }}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-blue-300 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
                            >
                              <Pencil className="size-3.5" /> Sửa
                            </button>
                            <button
                              onClick={async () => {
                                if (!confirm("Bạn chắc chắn muốn xóa đánh giá này?")) return;
                                try {
                                  await RatingService.delete(myRating.id);
                                  toast.success("Đã xóa đánh giá!");
                                  setMyRating(null);
                                  setForm({ rating: 5, comment: "" });
                                  fetchRatings();
                                } catch (e) {
                                  toast.error(e?.response?.data?.messageCode ?? "Xóa thất bại!");
                                }
                              }}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-300 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="size-3.5" /> Xóa
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold text-slate-900">{isEditing ? "Chỉnh sửa đánh giá" : "Viết đánh giá"}</h4>
                          {isEditing && (
                            <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-slate-900">
                              <X className="size-5" />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1 mb-4">
                          {[1, 2, 3, 4, 5].map(s => (
                            <button
                              key={s}
                              type="button"
                              onMouseEnter={() => setHoverStar(s)}
                              onMouseLeave={() => setHoverStar(0)}
                              onClick={() => setForm(f => ({ ...f, rating: s }))}
                            >
                              <Star className={`size-8 transition-colors ${s <= (hoverStar || form.rating)
                                ? "fill-yellow-400 text-yellow-400"
                                : "fill-gray-200 text-gray-200"
                                }`} />
                            </button>
                          ))}
                          <span className="ml-2 text-sm font-semibold text-slate-600">
                            {["", "Tệ", "Không tốt", "Bình thường", "Tốt", "Tuyệt vời"][hoverStar || form.rating]}
                          </span>
                        </div>

                        <textarea
                          rows={3}
                          placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                          value={form.comment}
                          onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-slate-400 resize-none"
                        />

                        <button
                          disabled={isSubmitting}
                          onClick={async () => {
                            if (!form.rating) { toast.warning("Vui lòng chọn số sao!"); return; }
                            setIsSubmitting(true);
                            try {
                              if (isEditing && myRating) {
                                await RatingService.update(myRating.id, { ratingValue: form.rating, comment: form.comment });
                                toast.success("Đã cập nhật đánh giá!");
                                setIsEditing(false);
                              } else {
                                await RatingService.create(product.id, { ratingValue: form.rating, comment: form.comment });
                                toast.success("Đã gửi đánh giá!");
                              }
                              fetchRatings();
                            } catch (e) {
                              toast.error(e?.response?.data?.messageCode ?? "Có lỗi xảy ra, vui lòng thử lại!");
                            } finally {
                              setIsSubmitting(false);
                            }
                          }}
                          className="mt-3 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold hover:bg-slate-700 transition-colors disabled:opacity-50"
                        >
                          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                          {isEditing ? "Lưu thay đổi" : "Gửi đánh giá"}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800 font-medium">
                    Vui lòng <button onClick={() => navigate("/login")} className="underline font-bold">đăng nhập</button> để đánh giá sản phẩm.
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-slate-900 mb-4">
                    Tất cả đánh giá {ratings.length > 0 && <span className="text-gray-400 font-normal">({ratings.length})</span>}
                  </h4>

                  {ratingsLoading ? (
                    <div className="flex justify-center py-10">
                      <Loader2 className="size-6 text-slate-400 animate-spin" />
                    </div>
                  ) : ratings.length === 0 ? (
                    <div className="text-center text-gray-400 py-12">
                      <Star className="size-12 mx-auto mb-3 fill-gray-100 text-gray-200" />
                      <p>Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {ratings.map(r => (
                        <div
                          key={r.id}
                          className={`rounded-2xl border p-5 transition-colors ${r.userId === myRating?.userId
                            ? "border-blue-200 bg-blue-50/50"
                            : "border-gray-100 bg-white"
                            }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
                              {(r.userName || "?").charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-sm font-semibold text-slate-800">
                                  {r.userName || "Người dùng"}
                                </span>
                                <div className="flex gap-0.5">
                                  {[1, 2, 3, 4, 5].map(s => (
                                    <Star key={s} className={`size-4 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                                  ))}
                                </div>
                                {r.userId === myRating?.userId && (
                                  <span className="text-[10px] font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">Của bạn</span>
                                )}
                                {r.createdAt && (
                                  <span className="text-xs text-gray-400 ml-auto">
                                    {new Date(r.createdAt).toLocaleDateString("vi-VN")}
                                  </span>
                                )}
                              </div>
                              {r.comment && <p className="text-[14px] text-slate-700 leading-relaxed">{r.comment}</p>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {recommendations.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-bold text-slate-900 mb-5">Có thể bạn thích</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {recommendations.slice(0, recommendationRows * RECOMMENDATIONS_PER_ROW).map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => navigate(`/product/${rec.slug}`, { state: { productId: rec.id } })}
                  className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md hover:-translate-y-1 transition-all text-left"
                >
                  <div className="aspect-square bg-gray-50 overflow-hidden">
                    <img
                      src={rec.imageURL}
                      alt={rec.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => { e.target.src = "https://placehold.co/300x300/f3f4f6/9ca3af?text=No+Image"; }}
                    />
                  </div>
                  <div className="p-3">
                    {rec.brand && (
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">{rec.brand}</p>
                    )}
                    <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug mb-1.5">{rec.name}</p>
                    <p className="text-sm font-extrabold text-slate-900">
                      {Number(rec.price).toLocaleString("vi-VN")}₫
                    </p>
                    {rec.discount > 0 && (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                        -{rec.discount}%
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
            {(recommendations.length > recommendationRows * RECOMMENDATIONS_PER_ROW || recommendationRows > 1) && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {recommendationRows > 1 && (
                  <button
                    type="button"
                    onClick={() => setRecommendationRows((prev) => Math.max(1, prev - 1))}
                    className="inline-flex items-center justify-center rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-gray-50 transition-colors"
                  >
                    Ẩn bớt
                  </button>
                )}
                {recommendations.length > recommendationRows * RECOMMENDATIONS_PER_ROW && (
                  <button
                    type="button"
                    onClick={() => setRecommendationRows((prev) => prev + 1)}
                    className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 transition-colors"
                  >
                    Xem thêm
                  </button>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
