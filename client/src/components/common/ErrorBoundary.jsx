import { Component } from "react";
import Button from "./Button";

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-screen items-center justify-center bg-[#FFF4EA] px-4">
                    <div className="qb-card max-w-md rounded-3xl p-8 text-center">
                        <h1 className="text-xl font-extrabold text-[#171717]">
                            Something went wrong
                        </h1>
                        <p className="mt-2 text-sm text-[#737373]">
                            An unexpected display error occurred. Reload to continue.
                        </p>
                        <Button
                            className="mt-5"
                            onClick={() => window.location.assign("/")}
                        >
                            Reload QuickBite
                        </Button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
