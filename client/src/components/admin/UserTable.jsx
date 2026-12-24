import { Eye, Power } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";
import { ActiveBadge, RoleBadge } from "./StatusBadge";
import Button from "../common/Button";

const UserTable = ({
    users = [],
    currentAdminId = "",
    onViewUser,
    onToggleStatus,
    togglingId = "",
}) => (
    <>
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs md:block">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                    <tr>
                        <th className="px-4 py-3.5">User</th>
                        <th className="px-4 py-3.5">Phone</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5">Registered</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                    {users.map((u) => {
                        const isSelf = u._id === currentAdminId;
                        const isBusy = togglingId === u._id;
                        return (
                            <tr key={u._id} className="hover:bg-[#F8F8F8]/60">
                                <td className="px-4 py-3.5">
                                    <p className="font-bold text-[#171717]">
                                        {u.name}{" "}
                                        {isSelf && (
                                            <span className="ml-1 text-[11px] font-semibold text-[#F45A00]">
                                                (You)
                                            </span>
                                        )}
                                    </p>
                                    <p className="text-xs text-[#737373]">{u.email}</p>
                                </td>
                                <td className="px-4 py-3.5 text-xs font-semibold text-[#171717]">
                                    {u.phoneNumber}
                                </td>
                                <td className="px-4 py-3.5">
                                    <RoleBadge role={u.role} />
                                    {u.role === "restaurantOwner" && u.restaurantCount > 0 && (
                                        <span className="ml-1.5 text-[11px] font-semibold text-[#737373]">
                                            ({u.restaurantCount})
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-3.5">
                                    <ActiveBadge isActive={u.isActive} />
                                </td>
                                <td className="px-4 py-3.5 text-xs text-[#737373]">
                                    {formatDateTime(u.createdAt)}
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onViewUser(u)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            View
                                        </Button>
                                        {!isSelf && (
                                            <Button
                                                size="sm"
                                                variant={u.isActive !== false ? "danger" : "secondary"}
                                                loading={isBusy}
                                                disabled={isBusy}
                                                onClick={() => onToggleStatus(u)}
                                            >
                                                <Power className="h-3.5 w-3.5" />
                                                {u.isActive !== false ? "Deactivate" : "Reactivate"}
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
            {users.map((u) => {
                const isSelf = u._id === currentAdminId;
                const isBusy = togglingId === u._id;
                return (
                    <div
                        key={u._id}
                        className="rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs space-y-2.5"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <p className="truncate font-bold text-[#171717]">
                                    {u.name} {isSelf ? "(You)" : ""}
                                </p>
                                <p className="truncate text-xs text-[#737373]">{u.email}</p>
                            </div>
                            <ActiveBadge isActive={u.isActive} />
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#737373]">
                            <RoleBadge role={u.role} />
                            <span>• {u.phoneNumber}</span>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onViewUser(u)}
                            >
                                View Details
                            </Button>
                            {!isSelf && (
                                <Button
                                    size="sm"
                                    variant={u.isActive !== false ? "danger" : "secondary"}
                                    loading={isBusy}
                                    disabled={isBusy}
                                    onClick={() => onToggleStatus(u)}
                                >
                                    {u.isActive !== false ? "Deactivate" : "Reactivate"}
                                </Button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    </>
);

export default UserTable;
