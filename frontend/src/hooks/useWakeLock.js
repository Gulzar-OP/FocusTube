import { useEffect, useRef } from "react";

export default function useWakeLock(enabled = true) {
    const wakeLockRef = useRef(null);

    useEffect(() => {
        if (!enabled || !("wakeLock" in navigator)) {
            return;
        }

        let active = true;
        let requesting = false;

        const releaseWakeLock = async () => {
            const lock = wakeLockRef.current;
            wakeLockRef.current = null;

            if (lock && !lock.released) {
                await lock.release().catch(console.error);
            }
        };

        const requestWakeLock = async () => {
            if (
                !active ||
                requesting ||
                document.visibilityState !== "visible" ||
                wakeLockRef.current
            ) return;

            requesting = true;

            try {
                const lock = await navigator.wakeLock.request("screen");

                if (!active || document.visibilityState !== "visible") {
                    await lock.release();
                    return;
                }

                wakeLockRef.current = lock;

                lock.addEventListener("release", () => {
                    if (wakeLockRef.current === lock) {
                        wakeLockRef.current = null;
                    }
                });

            } catch (error) {
                console.warn("Wake Lock unavailable:", error.message);
            } finally {
                requesting = false;
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                requestWakeLock();
            } else {
                releaseWakeLock();
            }
        };

        requestWakeLock();

        document.addEventListener(
            "visibilitychange",
            handleVisibilityChange
        );

        return () => {
            active = false;

            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange
            );

            releaseWakeLock();
        };

    }, [enabled]);
}