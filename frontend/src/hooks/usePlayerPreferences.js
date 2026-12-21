import { useState, useEffect } from "react";

const STORAGE_KEY = "focustube-player-preferences";

const DEFAULT_PREFERENCES = {
    playbackRate: 1,
    volume: 100,
    muted: false,
    autoplay: true,
    autoLandscape: true,
    keepScreenAwake: true
};

export default function usePlayerPreferences() {

    const [preferences, setPreferences] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            return {
                ...DEFAULT_PREFERENCES,
                ...(saved ? JSON.parse(saved) : {})
            };
        } catch {
            return { ...DEFAULT_PREFERENCES };
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(preferences)
            );
        } catch (error) {
            console.warn("Unable to save preferences", error);
        }
    }, [preferences]);

    const updatePreference = (key, value) => {
        setPreferences(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const resetPreferences = () => {
        setPreferences({ ...DEFAULT_PREFERENCES });
    };

    return {
        preferences,
        updatePreference,
        resetPreferences
    };
}