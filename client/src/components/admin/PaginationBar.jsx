import { ChevronLeft, ChevronRight } from "lucide-react";
import Button from "../common/Button";

const PaginationBar = ({ page = 1, totalPages = 1, total = 0, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white px-4 py-3 text-xs font-semibold text-[#737373]">
            <span>
                Page <strong className="text-[#171717]">{page}</strong> of{" "}
                <strong className="text-[#171717]">{totalPages}</strong> ({total} total)
            </span>
            <div className="flex items-center gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                >
                    Next
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};

export default PaginationBar;
