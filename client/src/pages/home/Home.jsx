import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, X, ArrowRight, Sparkles } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import RestaurantList from "../../components/restaurant/RestaurantList";
import FoodList from "../../components/food/FoodList";
import ErrorState from "../../components/common/ErrorState";
import { SkeletonBox } from "../../components/common/Skeleton";
import { fetchRestaurants } from "../../services/restaurant.service";
import { fetchCategories } from "../../services/category.service";
import { fetchFoods } from "../../services/food.service";
import { extractApiError } from "../../services/api";
import { resolveFoodImage, handleImageError } from "../../utils/media";

const Home = () => {
    const navigate = useNavigate();

    const [restaurants, setRestaurants] = useState([]);
    const [categories, setCategories] = useState([]);
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [searchResults, setSearchResults] = useState(null);
    const [searching, setSearching] = useState(false);

    const loadHomeData = async () => {
        setLoading(true);
        setError("");
        try {
            const [restRes, catRes, foodRes] = await Promise.all([
                fetchRestaurants({ limit: 6 }),
                fetchCategories({ limit: 12 }),
                fetchFoods({ limit: 8, isAvailable: true }),
            ]);
            setRestaurants(restRes?.restaurants || []);
            setCategories(catRes?.categories || []);
            setFoods(foodRes?.foods || []);
        } catch (err) {
            setError(extractApiError(err, "Unable to load QuickBite home feed."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHomeData();
    }, []);

    useEffect(() => {
        const trimmed = searchQuery.trim();
        if (!trimmed && !selectedCategoryId) {
            setSearchResults(null);
            return undefined;
        }

        const timer = setTimeout(async () => {
            setSearching(true);
            try {
                const [restRes, foodRes, catRes] = await Promise.all([
                    trimmed
                        ? fetchRestaurants({ search: trimmed, limit: 6 })
                        : Promise.resolve({ restaurants: [] }),
                    fetchFoods({
                        search: trimmed || undefined,
                        categoryId: selectedCategoryId || undefined,
                        limit: 12,
                    }),
                    trimmed
                        ? fetchCategories({ search: trimmed, limit: 6 })
                        : Promise.resolve({ categories: [] }),
                ]);
                setSearchResults({
                    restaurants: restRes?.restaurants || [],
                    foods: foodRes?.foods || [],
                    categories: catRes?.categories || [],
                });
            } catch {
                // Ignore transient search error
            } finally {
                setSearching(false);
            }
        }, 280);

        return () => clearTimeout(timer);
    }, [searchQuery, selectedCategoryId]);

    const clearFilters = () => {
        setSearchQuery("");
        setSelectedCategoryId("");
        setSearchResults(null);
    };

    const isFiltered = Boolean(searchQuery.trim() || selectedCategoryId);

    return (
        <CustomerLayout>
            <div className="space-y-7">
                {/* Search Bar */}
                <section aria-label="Search restaurants and food">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-[#737373]" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search for restaurants, dishes, or categories..."
                            aria-label="Search for restaurants, dishes, or categories"
                            className="w-full rounded-2xl border border-[#F0E5DC] bg-white py-3.5 pr-11 pl-12 text-sm font-medium text-[#171717] shadow-xs placeholder:text-[#737373] focus:border-[#F45A00] focus:outline-none focus:ring-2 focus:ring-[#F45A00]/20"
                        />
                        {isFiltered && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-[#FFF4EA] p-1.5 text-[#737373] hover:text-[#F45A00] cursor-pointer"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* Quick Search Category Suggestions */}
                    {searchResults?.categories?.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-[#737373]">
                                Matching Categories:
                            </span>
                            {searchResults.categories.map((cat) => (
                                <button
                                    key={cat._id}
                                    type="button"
                                    onClick={() => setSelectedCategoryId(cat._id)}
                                    className="rounded-full border border-[#F0E5DC] bg-white px-3 py-1 text-xs font-bold text-[#F45A00] hover:bg-[#FFF4EA] cursor-pointer"
                                >
                                    {cat.categoryName}
                                </button>
                            ))}
                        </div>
                    )}
                </section>

                {/* Promotional / Hero Banner matching reference orange banner */}
                {!isFiltered && (
                    <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#F45A00] to-[#FF7A1A] p-6 text-white shadow-xl sm:p-8">
                        <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                            <div className="max-w-lg space-y-2.5">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-xs">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    QuickBite Kitchens
                                </span>
                                <h1 className="text-2xl leading-tight font-extrabold sm:text-4xl">
                                    Fresh Flavors, Delivered Fast!
                                </h1>
                                <p className="text-sm text-white/90 sm:text-base">
                                    Explore approved local restaurants and order piping hot meals straight to your door.
                                </p>
                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/restaurants")}
                                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-[#F45A00] shadow-md transition hover:scale-[1.02] cursor-pointer"
                                    >
                                        Order Now
                                        <ArrowRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="h-36 w-36 shrink-0 self-center overflow-hidden rounded-full border-4 border-white/80 shadow-2xl sm:h-48 sm:w-48">
                                <img
                                    src="/images/pizza.jpg"
                                    alt="Fresh pizza served hot"
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>
                    </section>
                )}

                {error ? (
                    <ErrorState message={error} onRetry={loadHomeData} />
                ) : (
                    <>
                        {/* Food Categories */}
                        <section aria-label="Food categories">
                            <div className="mb-3 flex items-center justify-between">
                                <h2 className="text-lg font-extrabold text-[#171717] sm:text-xl">
                                    Food Categories
                                </h2>
                                {selectedCategoryId && (
                                    <button
                                        type="button"
                                        onClick={() => setSelectedCategoryId("")}
                                        className="text-xs font-bold text-[#F45A00] hover:underline cursor-pointer"
                                    >
                                        Show All
                                    </button>
                                )}
                            </div>

                            {loading ? (
                                <div className="flex gap-3 overflow-x-auto pb-2 qb-no-scrollbar">
                                    {Array.from({ length: 6 }).map((_, i) => (
                                        <SkeletonBox
                                            key={i}
                                            className="h-24 w-24 shrink-0 rounded-2xl"
                                        />
                                    ))}
                                </div>
                            ) : categories.length === 0 ? (
                                <p className="text-sm text-[#737373]">
                                    Categories will appear here once restaurants publish menus.
                                </p>
                            ) : (
                                <div className="flex gap-3 overflow-x-auto pb-2 qb-no-scrollbar">
                                    {categories.map((cat) => {
                                        const isSelected = selectedCategoryId === cat._id;
                                        return (
                                            <button
                                                key={cat._id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedCategoryId((prev) =>
                                                        prev === cat._id ? "" : cat._id
                                                    )
                                                }
                                                className={`flex w-24 shrink-0 flex-col items-center gap-2 rounded-2xl border p-2.5 text-center transition cursor-pointer ${
                                                    isSelected
                                                        ? "border-[#F45A00] bg-[#F45A00] text-white shadow-md"
                                                        : "border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00]"
                                                }`}
                                            >
                                                <div className="h-12 w-12 overflow-hidden rounded-full bg-[#FFF4EA]">
                                                    <img
                                                        src={resolveFoodImage("", cat.categoryName)}
                                                        alt={cat.categoryName}
                                                        onError={handleImageError}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <span className="line-clamp-1 text-xs font-bold">
                                                    {cat.categoryName}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                        {/* Search / Category Filtered Results OR Standard Home Sections */}
                        {isFiltered ? (
                            <div className="space-y-7">
                                {searchQuery.trim() && (
                                    <section>
                                        <h2 className="mb-3 text-lg font-extrabold text-[#171717]">
                                            Matching Restaurants
                                        </h2>
                                        <RestaurantList
                                            restaurants={searchResults?.restaurants || []}
                                            loading={searching}
                                            emptyTitle="No matching restaurants"
                                            emptyDescription={`No restaurants matched "${searchQuery.trim()}".`}
                                        />
                                    </section>
                                )}

                                <section>
                                    <h2 className="mb-3 text-lg font-extrabold text-[#171717]">
                                        Matching Dishes
                                    </h2>
                                    <FoodList
                                        foods={searchResults?.foods || []}
                                        loading={searching}
                                        layout="grid"
                                        emptyTitle="No matching dishes"
                                        emptyDescription="Try searching for another dish or clearing your category filter."
                                    />
                                </section>
                            </div>
                        ) : (
                            <>
                                {/* Top Restaurants */}
                                <section aria-label="Top restaurants">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h2 className="text-lg font-extrabold text-[#171717] sm:text-xl">
                                            Top Restaurants
                                        </h2>
                                        <Link
                                            to="/restaurants"
                                            className="inline-flex items-center gap-1 text-sm font-bold text-[#F45A00] hover:underline"
                                        >
                                            See All
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>

                                    <RestaurantList
                                        restaurants={restaurants}
                                        loading={loading}
                                        emptyTitle="No restaurants available yet"
                                        emptyDescription="Approved kitchens will appear here as soon as they go live."
                                    />
                                </section>

                                {/* Popular Food */}
                                <section aria-label="Popular food">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h2 className="text-lg font-extrabold text-[#171717] sm:text-xl">
                                            Popular Food
                                        </h2>
                                        <Link
                                            to="/restaurants"
                                            className="inline-flex items-center gap-1 text-sm font-bold text-[#F45A00] hover:underline"
                                        >
                                            Explore All
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </div>

                                    <FoodList
                                        foods={foods}
                                        loading={loading}
                                        layout="grid"
                                        emptyTitle="No dishes available right now"
                                        emptyDescription="Check back soon for fresh dishes from local kitchens."
                                    />
                                </section>
                            </>
                        )}
                    </>
                )}
            </div>
        </CustomerLayout>
    );
};

export default Home;
