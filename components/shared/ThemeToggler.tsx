
"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

function useIsMounted() {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false
    );
}

export default function ThemeToggler() {
    const { theme, setTheme } = useTheme();
    const mounted = useIsMounted();

    if (!mounted) {
        return (
            <Button
                variant="outline"
                size="icon"
                aria-label="Toggle theme"
                disabled
            >
                <Sun size={18} />
            </Button>
        );
    }

    const isDark = theme === "dark";

    return (
        <Button
            variant="outline"
            size="icon"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label="Toggle theme"
            title={`Switch to ${isDark ? "light" : "dark"} mode`}
        >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </Button>
    );
}
