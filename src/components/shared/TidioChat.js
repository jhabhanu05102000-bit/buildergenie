"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TidioChat = () => {
	const pathname = usePathname();

	useEffect(() => {
		// Wait for Tidio to load
		const interval = setInterval(() => {
			const tidioRoot = document.getElementById("tidio-chat");
			if (tidioRoot) {
				tidioRoot.style.setProperty("bottom", "53px", "important");
				tidioRoot.style.setProperty("z-index", "999", "important");
				clearInterval(interval);
			}
		}, 500);
		return () => clearInterval(interval);
	}, []);

	// Hide Tidio chat on all pages except homepage
	useEffect(() => {
		const hideTidioChat = () => {
			const tidioRoot = document.getElementById("tidio-chat");
			if (tidioRoot) {
				if (pathname === '/') {
					// Show on homepage
					tidioRoot.style.display = 'block';
				} else {
					// Hide on all other pages
					tidioRoot.style.display = 'none';
				}
			}
		};

		// Run immediately
		hideTidioChat();

		// Also run after a delay to ensure Tidio has loaded
		const timeout = setTimeout(hideTidioChat, 1000);

		return () => clearTimeout(timeout);
	}, [pathname]);

	return (
		<Script
			src="//code.tidio.co/wuclbnhpfrwoztqy1po9wc0a6ghzcifj.js"
			strategy="afterInteractive"
		/>
	);
};

export default TidioChat;
