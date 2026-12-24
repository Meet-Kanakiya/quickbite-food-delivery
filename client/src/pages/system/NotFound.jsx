import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import Button from "../../components/common/Button";

const NotFound = () => (
    <CustomerLayout>
        <div className="qb-card mx-auto my-10 max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF4EA] text-[#F45A00]">
                <Compass className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-[#171717]">404</h1>
            <p className="mt-2 text-base font-bold text-[#171717]">
                Page not found
            </p>
            <p className="mt-1 text-sm text-[#737373]">
                The page you are looking for doesn&apos;t exist or may have moved.
            </p>
            <div className="mt-6">
                <Link to="/">
                    <Button fullWidth>Back to Home</Button>
                </Link>
            </div>
        </div>
    </CustomerLayout>
);

export default NotFound;
