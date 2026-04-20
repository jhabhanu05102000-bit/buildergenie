import { v4 as uuidv4 } from "uuid";

export const INITIAL_STATE = {
	data: {
		jwtToken: "",
		loginUserData: {
			id: `login-user-${uuidv4()}`,
			firstName: "Rishav",
			lastName: "Raj",
			role: "customer",
			email: "iamrishavraj1@gmail.com",
			mobileNumber: "9608341528",
		},
		projectDetails: {
			area: null,
			rooms: null,
		},
		navbarData: {
			dekstopNavbarData: [
				{
					id: `how-it-works-${uuidv4()}`,
					name: "How it works?",
					url: "howItWork",
				},
				{
					id: `products-${uuidv4()}`,
					name: "Products",
					url: "products",
				},
			],
			mobileNavbarData: [
				{
					id: `builder-genie-${uuidv4()}`,
					name: "",
					url: "hero",
					img: "/images/navbar/logo.png",
				},
				{
					id: `how-it-works-${uuidv4()}`,
					name: "How it works?",
					url: "howItWork",
					icon: "MdAddHomeWorkIcon",
				},
				{
					id: `products-${uuidv4()}`,
					name: "Products",
					url: "products",
					icon: "AiFillProductIcon",
				},
				// {
				// 	id: `carts-${uuidv4()}`,
				// 	name: "Carts",
				// 	url: "carts",
				// 	icon: "FaShoppingCartIcon",
				// },
			],
		},
	},

	setUserAuthorisedHandler: () => {},
};
