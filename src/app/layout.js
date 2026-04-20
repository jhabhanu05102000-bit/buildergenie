import { Poppins } from "next/font/google";
import "./globals.css";
import { BuilderGenieProvider } from "@/context/provider";
import { CartProvider } from "@/context/CartContext";
import { ServiceProvider } from "@/context/ServiceContext";
import ChatWidgets from "@/components/shared/ChatWidgets";
import LoadingWrapper from "@/components/shared/LoadingWrapper";

const poppinsFont = Poppins({
	subsets: ["latin"],
	weight: ["100", "300", "400", "500", "700", "900"],
	display: "swap",
	preload: true,
	fallback: ["system-ui", "arial"],
});

export const metadata = {
	title: "Builder Genie",
	description: "Builder Genie",
};

export default function RootLayout({ children }) {
	return (
		<html lang="en">
			<body className={poppinsFont.className}>
				<ServiceProvider>
					<CartProvider>
						<BuilderGenieProvider>
							<LoadingWrapper>
								{children}
								<ChatWidgets />
							</LoadingWrapper>
						</BuilderGenieProvider>
					</CartProvider>
				</ServiceProvider>
			</body>
		</html>
	);
}
