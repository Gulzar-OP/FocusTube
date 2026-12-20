import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LoaderCircle } from "lucide-react";

import {
    getCurrentUser
} from "../../redux/slices/authSlice";

export default function AuthInitializer({ children }) {

    const dispatch = useDispatch();

    const requested = useRef(false);

    const initialized = useSelector(
        (state) => state.auth.initialized
    );

    useEffect(() => {

        if (requested.current) return;

        requested.current = true;

        dispatch(getCurrentUser());

    }, [dispatch]);

    if (!initialized) {
        return (
            <div className="min-h-dvh flex flex-col
                            items-center justify-center
                            bg-[#0f0f0f] gap-4">

                <LoaderCircle
                    size={38}
                    className="animate-spin text-red-500"
                />

                <p className="text-neutral-400 text-sm">
                    Loading FocusTube...
                </p>

            </div>
        );
    }

    return children;
}