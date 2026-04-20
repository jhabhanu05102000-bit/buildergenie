"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * ChatWidgets component (Now localized)
 * Cloud-based widgets (Tidio, WhatsApp) have been removed.
 * Internal chat is accessible via the project dashboard.
 */
const ChatWidgets = () => {
    const pathname = usePathname();
    const isHomepage = pathname === '/';

    // Add/remove homepage class on body element
    useEffect(() => {
        if (isHomepage) {
            document.body.classList.add('homepage');
        } else {
            document.body.classList.remove('homepage');
        }
        
        return () => {
            document.body.classList.remove('homepage');
        };
    }, [isHomepage]);

    return null; // No cloud widgets to render
};

export default ChatWidgets;

