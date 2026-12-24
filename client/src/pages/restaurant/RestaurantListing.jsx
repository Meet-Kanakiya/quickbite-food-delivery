import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import RestaurantList from "../../components/restaurant/RestaurantList";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import { fetchRestaurants } from "../../services/restaurant.service";
import { extractApiError } from "../../services/api";

const RestaurantListing = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [cuisine, setCuisine] = useState("");
    const [onlyOpen, setOnlyOpen] = useState(false);
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const loadRestaurants = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 9, sort };
            if (search.trim()) params.search = search.trim();
            if (cuisine) params.cuisine = cuisine;
            if (onlyOpen) params.isOpen = "true";

            const res = await fetchRestaurants(params);
            setRestaurants(res?.restaurants || []);
            setTotalPages(res?.totalPages || 1);
            setTotal(res?.total || 0);
        } catch (err) {
            setError(extractApiError(err, "Failed to load restaurants."));
        } finally {
            setLoading(false);
        }
    }, [cuisine, onlyOpen, page, search, sort]);

    useEffect(() => {
        const timer = setTimeout(loadRestaurants, 220);
        return () => clearTimeout(timer);
    }, [loadRestaurants]);

    const availableCuisines = useMemo(() => {
        const set = new Set();
        restaurants.forEach((r) => {
            (r.cuisines || []).forEach((c) => set.add(c));
        });
        if (cuisine) set.add(cuisine);
        return Array.from(set);
    }, [cuisine, restaurants]);

    const resetFilters = () => {
        setSearch("");
        setCuisine("");
        setOnlyOpen(false);
        setSort("newest");
        setPage(1);
    };

    return (
        <CustomerLayout>
            <div className="space-y-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">
                            Discover Restaurants
                        </h1>
                        <p className="text-sm text-[#737373]">
                            {total} approved kitchen{total === 1 ? "" : "s"} ready to serve
                        </p>
                    </div>
                </div>

                {/* Search & Filters Bar */}
                <div className="qb-card space-y-3 rounded-3xl p-4">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search by restaurant name or cuisine..."
                                className="w-full rounded-2xl border border-[#F0E5DC] bg-[#FFF4EA]/50 py-2.5 pr-9 pl-10 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearch("");
                                        setPage(1);
                                    }}
                                    aria-label="Clear search"
                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[#737373] hover:text-[#171717]"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setOnlyOpen((p) => !p);
                                    setPage(1);
                                }}
                                className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                                    onlyOpen
                                        ? "border-[#168A45] bg-[#168A45] text-white"
                                        : "border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00]"
                                }`}
                            >
                                Open Now
                            </button>

                            <div className="flex items-center gap-1.5 rounded-2xl border border-[#F0E5DC] bg-white px-3 py-2 text-xs font-bold text-[#171717]">
                                <SlidersHorizontal className="h-3.5 w-3.5 text-[#F45A00]" />
                                <select
                                    aria-label="Sort restaurants"
                                    value={sort}
                                    onChange={(e) => {
                                        setSort(e.target.value);
                                        setPage(1);
                                    }}
                                    className="bg-transparent focus:outline-none cursor-pointer"
                                >
                                    <option value="newest">Newest</option>
                                    <option value="rating">Top Rated</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {availableCuisines.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setCuisine("");
                                    setPage(1);
                                }}
                                className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                    !cuisine
                                        ? "bg-[#F45A00] text-white"
                                        : "bg-[#FFF4EA] text-[#171717] hover:bg-[#FFE9D6]"
                                }`}
                            >
                                All Cuisines
                            </button>
                            {availableCuisines.map((c) => (
                                <button
                                    key={c}
                                    type="button"
                                    onClick={() => {
                                        setCuisine((prev) => (prev === c ? "" : c));
                                        setPage(1);
                                    }}
                                    className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                        cuisine === c
                                            ? "bg-[#F45A00] text-white"
                                            : "bg-[#FFF4EA] text-[#171717] hover:bg-[#FFE9D6]"
                                    }`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {error ? (
                    <ErrorState message={error} onRetry={loadRestaurants} />
                ) : (
                    <>
                        <RestaurantList
                            restaurants={restaurants}
                            loading={loading}
                            emptyTitle="No matching restaurants"
                            emptyDescription="Try removing a filter or searching another term."
                            emptyActionLabel="Reset Filters"
                            onEmptyAction={resetFilters}
                        />

                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3 pt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page <= 1 || loading}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                >
                                    Previous
                                </Button>
                                <span className="text-xs font-bold text-[#737373]">
                                    Page {page} of {totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page >= totalPages || loading}
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </CustomerLayout>
    );
};

export default RestaurantListing;
