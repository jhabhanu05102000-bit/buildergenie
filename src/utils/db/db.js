import {
  FaCheckCircleIcon,
  FaClipboardListIcon,
  FaRegCalendarAltIcon,
  FaRegCommentsIcon,
  FaToolsIcon,
  FaUserTieIcon,
  StarTickIcon,
  FaUserShieldIcon,
  FaBoxOpenIcon,
  DeliveryIcon,
  ExecuteIcon,
  MoneyIcon,
  RatingIcon,
} from "@/components/shared/icons/Icons";
import { v4 as uuidv4 } from "uuid";
export const HERO_SECTION_DB = {
  id: uuidv4(),
  title: "Find a Trusted Contractor, Absolutely Free",
  subtitle:
    "Tell us what you need, and we'll match you with top-rated professionals for your project.",
  label: "I need help with:",
  categories: [
    {
      id: uuidv4(),
      name: "Bathroom Remodel",
      imgUrl: "/images/hero/bathroomHero.webp",
    },
    {
      id: uuidv4(),
      name: "Kitchen Remodel",
      imgUrl: "/images/hero/kitchenHero.webp",
    },
    {
      id: uuidv4(),
      name: "Multiroom Remodel",
      imgUrl: "/images/hero/miltiRoomHero.webp",
    },
  ],
};

export const TESTIMONIAL_SECTION_DB = [
  {
    id: uuidv4(),
    title: "End-to-End Execution",
    description: "From design to final touch, we handle everything—so you don't have to chase multiple vendors.",
    icon: <ExecuteIcon />,
  },
  {
    id: uuidv4(),
    title: "Expertise That Shows",
    description: "Our skilled professionals bring years of on-site experience, ensuring quality you can trust.",
    icon: <RatingIcon />,
  },
  {
    id: uuidv4(),
    title: "Transparent Pricing",
    description: "No hidden charges, no surprises. Know exactly what you're paying for—down to every square foot.",
    icon: <MoneyIcon />,
  },
  {
    id: uuidv4(),
    title: "On-Time Delivery, Every Time",
    description: "We respect your time. Our projects run on clear timelines with progress updates at every step.",
    icon: <DeliveryIcon />,
  },
];

export const FEATURE_PRODUCT_SECTION_DB = [
  {
    id: uuidv4(),
    title: "Nordic Elegance",
    collection: "DESIGNER COLLECTION",
    price: "INR 199",
    originalPrice: "$299",
    imgUrl: "/images/products/product1.webp",
    isPremium: true,
  },
  {
    id: uuidv4(),
    title: "Nordic Elegance",
    collection: "PREMIUM CLASS",
    price: "INR 795",
    originalPrice: "INR 1295",
    imgUrl: "/images/products/product2.webp",
    isPremium: true,
  },
  {
    id: uuidv4(),
    title: "Nordic Elegance",
    collection: "ARTISAN CRAFT",
    price: "INR 795",
    originalPrice: "INR 1295",
    imgUrl: "/images/products/product3.webp",
    isPremium: true,
  },
  {
    id: uuidv4(),
    title: "Nordic Elegance",
    collection: "DESIGNER COLLECTION",
    price: "INR 795",
    originalPrice: "INR 1295",
    imgUrl: "/images/products/product4.webp",
    isPremium: true,
  },
];

export const ALL_CATEGORIES_DB = [
  {
    id: uuidv4(),
    name: "Painting",
    imgUrl: "/images/categories/painting.png",
    redirectUrl: "/painting",
  },
  {
    id: uuidv4(),
    name: "False Ceiling",
    imgUrl: "/images/categories/false-ceiling.png",
    redirectUrl: "/false-ceiling",
  },
  {
    id: uuidv4(),
    name: "Flooring",
    imgUrl: "/images/categories/flooring.png",
    redirectUrl: "/flooring",
  },
  {
    id: uuidv4(),
    name: "Door",
    imgUrl: "/images/categories/doorUnitCategory.webp",
    redirectUrl: "/door",
  },
  {
    id: uuidv4(),
    name: "Wardrobe",
    imgUrl: "/images/categories/wardroveCategory.webp",
    redirectUrl: "/wardrobe",
  },
  {
    id: uuidv4(),
    name: "TV Unit",
    imgUrl: "/images/categories/tvunitCategory.webp",
    redirectUrl: "/tv-unit",
  },
  {
    id: uuidv4(),
    name: "Window",
    imgUrl: "/images/categories/livingroomCategory.webp",
    redirectUrl: "/window",
  },
  {
    id: uuidv4(),
    name: "Kitchen Work",
    imgUrl: "/images/categories/kitchen.png",
    redirectUrl: "/kitchen-work",
  },
  {
    id: uuidv4(),
    name: "Wall Decor",
    imgUrl: "/images/categories/painCategory.webp",
    redirectUrl: "/wall-decor",
  },
  {
    id: uuidv4(),
    name: "Bathroom Work",
    imgUrl: "/images/categories/bathroom.png",
    redirectUrl: "/bathroom-work",
  },
  {
    id: uuidv4(),
    name: "Electrical Work",
    imgUrl: "/images/categories/electricianCategory.webp",
    redirectUrl: "/electrical-work",
  },
];

export const OUR_SERVICES_DB = [
  {
    id: uuidv4(),
    icon: <FaBoxOpenIcon size={32} color="#2a4d9b" />,
    title: "Lowest inspection Charge",
    description:
      "If you are availing the service, no inspection charge only pay the service charge. Incase not availing the service you have to pay the inspection charge of Rs. 149",
  },
  {
    id: uuidv4(),
    icon: <FaRegCalendarAltIcon size={32} color="#2a4d9b" />,
    title: "30 days warranty",
    description:
      "All appliance services are covered by 30 days warranty. Any issues within our warranty period please reach us immediately",
  },
  {
    id: uuidv4(),
    icon: <FaUserShieldIcon size={32} color="#2a4d9b" />,
    title: "Trusted technicians",
    description: "ServiceTree provides services only from trusted technicians.",
  },
  {
    id: uuidv4(),
    icon: <FaClipboardListIcon size={32} color="#2a4d9b" />,
    title: "Transparent pricing",
    description:
      "Get a complete rate card before availing the service, no more surprises on pricing. No hidden charges, you would know your options.",
  },
  {
    id: uuidv4(),
    icon: <FaToolsIcon size={32} color="#2a4d9b" />,
    title: "Pay after service",
    description:
      "We go the extra mile for our customer's convenience with multiple payment modes—choose to pay before or after availing the services, either online or offline.",
  },
  {
    id: uuidv4(),
    icon: <FaRegCommentsIcon size={32} color="#2a4d9b" />,
    title: "Excellent customer support",
    description:
      "You can rely on us for any service assistance. We would be glad to answer your queries via call or e-mail.",
  },
];

export const HOW_IT_WORK_DB = [
  {
    id: uuidv4(),
    icon: <FaRegCommentsIcon />,
    title: "Share Your Requirements",
    description:
      "Tell us what you need done. We'll gather the details and prepare the next steps.",
  },
  {
    id: uuidv4(),
    icon: <FaClipboardListIcon />,
    title: "Get a Plan & Estimate",
    description:
      "We'll review your requirements and provide a rough estimate before proceeding.",
  },
  {
    id: uuidv4(),
    icon: <FaUserTieIcon />,
    title: "Pick the Best Contractor",
    description:
      "Choose from our list of trusted professionals, vetted for quality and reliability.",
  },
  {
    id: uuidv4(),
    icon: <FaToolsIcon />,
    title: "Work in Progress",
    description:
      "Track the status of your project and communicate with the contractor directly.",
  },
  {
    id: uuidv4(),
    icon: <FaCheckCircleIcon />,
    title: "Project Completion",
    description:
      "Once everything is done to your satisfaction, wrap up and enjoy your new space.",
  },
];

// utils/db/dummyData.js

export const ALL_CATEGORIES_WITH_PRODUCTS_DUMMY = [
  {
    id: "cat-1",
    name: "New Arrivals",
    icon: "/images/categories/bathroomCategory.webp", // use a dummy image or placeholder if needed
    products: [
      {
        id: "p1",
        title: "ADRIA DINING TABLE SET",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹499",
      },
      {
        id: "p2",
        title: "AURELIA BEDSIDE TABLE",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹199",
      },
      {
        id: "p3",
        title: "BELLE COFFEE TABLE",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹299",
      },
      {
        id: "p4",
        title: "ADRIA DINING TABLE SET",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹499",
      },
      {
        id: "p5",
        title: "AURELIA BEDSIDE TABLE",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹199",
      },
      {
        id: "p6",
        title: "BELLE COFFEE TABLE",
        image: "/images/categories/bathroomCategory.webp",
        price: "₹299",
      },
    ],
  },
  {
    id: "cat-2",
    name: "Sofas",
    icon: "/images/icons/sofas/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p4",
        title: "Stylish Leather Sofa",
        image: "/images/products/sofa1/images/categories/bathroomCategory.webp",
        price: "₹899",
      },
      {
        id: "p5",
        title: "Modern Fabric Sofa",
        image: "/images/products/sofa2/images/categories/bathroomCategory.webp",
        price: "₹699",
      },
    ],
  },
  {
    id: "cat-3",
    name: "Beds",
    icon: "/images/icons/beds/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p6",
        title: "Queen Size Bed",
        image: "/images/products/bed1/images/categories/bathroomCategory.webp",
        price: "₹799",
      },
    ],
  },
  {
    id: "cat-4",
    name: "Dining",
    icon: "/images/icons/dining/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p7",
        title: "Modern Dining Set",
        image:
          "/images/products/dining1/images/categories/bathroomCategory.webp",
        price: "₹699",
      },
    ],
  },
  {
    id: "cat-5",
    name: "Wardrobes",
    icon: "/images/icons/wardrobes/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p8",
        title: "Spacious Wardrobe",
        image:
          "/images/products/wardrobe1/images/categories/bathroomCategory.webp",
        price: "₹499",
      },
    ],
  },
  {
    id: "cat-6",
    name: "Shoe Racks",
    icon: "/images/icons/shoe-racks/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p9",
        title: "Modern Shoe Rack",
        image:
          "/images/products/shoe-rack1/images/categories/bathroomCategory.webp",
        price: "₹199",
      },
    ],
  },
  {
    id: "cat-7",
    name: "Bookshelves",
    icon: "/images/icons/bookshelves/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p10",
        title: "Wooden Bookshelf",
        image:
          "/images/products/bookshelf1/images/categories/bathroomCategory.webp",
        price: "₹299",
      },
    ],
  },
  {
    id: "cat-8",
    name: "TV Units",
    icon: "/images/icons/tv-units/images/categories/bathroomCategory.webp",
    products: [
      {
        id: "p11",
        title: "Modern TV Unit",
        image:
          "/images/products/tv-unit1/images/categories/bathroomCategory.webp",
        price: "₹399",
      },
    ],
  },
];

// utils/db/fullInteriorDB.js

// utils/db/fullInteriorDB.js

// utils/db/fullInteriorDB.js

export const FULL_INTERIOR_DUMMY = {
  types: [
    {
      id: "type-1",
      typeName: "Fase Ceiling Work",
      skipLabel: "SKIP",
      saveButtonLabel: "SAVE",

      // Fields for this type (including Area, No of Rooms, etc.)
      fields: [
        {
          key: "area",
          label: "AREA",
          type: "text",
          defaultValue: "",
        },
        {
          key: "noOfRooms",
          label: "No of Rooms",
          type: "number",
          defaultValue: "",
        },
      ],

      // If Fase Ceiling Work has only one "Main" section
      sections: [
        {
          sectionName: "Main",
          workTypes: [
            {
              id: "wt-1",
              name: "Adria Dining Table Set",
              image: "/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-1",
                  title: "Walls painting",
                  rating: 4.7,
                  reviewCount: 16,
                  priceStart: 2999,
                  time: "9 hrs",
                  description: "Suitable for walls anywhere in the house",
                },
                {
                  id: "des-2",
                  title: "Ceiling painting",
                  rating: 4.5,
                  reviewCount: 10,
                  priceStart: 1999,
                  time: "6 hrs",
                  description: "Ideal for bedroom or living room ceilings",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "type-2",
      typeName: "Kitchen Work",
      skipLabel: "SKIP",
      saveButtonLabel: "SAVE",

      // Kitchen might share Area, No of Rooms, or have extras
      fields: [
        {
          key: "area",
          label: "AREA",
          type: "text",
          defaultValue: "",
        },
        {
          key: "noOfRooms",
          label: "No of Rooms",
          type: "number",
          defaultValue: "",
        },
        {
          key: "noOfWindows",
          label: "No of Windows",
          type: "number",
          defaultValue: "",
        },
        // Possibly more fields specific to Kitchen
      ],

      sections: [
        {
          sectionName: "Category",
          workTypes: [
            {
              id: "wt-2",
              name: "Modern Kitchen Set",
              image:
                "/images/products/kitchen1/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-3",
                  title: "Granite Countertop",
                  rating: 4.9,
                  reviewCount: 22,
                  priceStart: 4999,
                  time: "12 hrs",
                  description: "Durable and stylish countertop solution",
                },
              ],
            },
            {
              id: "wt-3",
              name: "Classic Kitchen Island",
              image:
                "/images/products/kitchen2/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-4",
                  title: "Marble Finish",
                  rating: 4.8,
                  reviewCount: 14,
                  priceStart: 3999,
                  time: "10 hrs",
                  description: "Timeless marble finishing for your island",
                },
              ],
            },
          ],
        },
        {
          sectionName: "Wood",
          workTypes: [
            {
              id: "wt-4",
              name: "Teak Wood",
              image:
                "/images/products/wood1/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-5",
                  title: "Teak Polishing",
                  rating: 4.7,
                  reviewCount: 12,
                  priceStart: 2999,
                  time: "8 hrs",
                  description: "High-quality polish for teak surfaces",
                },
              ],
            },
            {
              id: "wt-5",
              name: "Engineered Wood",
              image:
                "/images/products/wood2/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-6",
                  title: "Engineered Wood Setup",
                  rating: 4.5,
                  reviewCount: 9,
                  priceStart: 1999,
                  time: "6 hrs",
                  description: "Cost-effective solution for cabinets/furniture",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "type-3",
      typeName: "Electrical Work",
      skipLabel: "SKIP",
      saveButtonLabel: "SAVE",

      fields: [
        {
          key: "area",
          label: "AREA",
          type: "text",
          defaultValue: "",
        },
        {
          key: "noOfRooms",
          label: "No of Rooms",
          type: "number",
          defaultValue: "",
        },
      ],

      sections: [
        {
          sectionName: "Wiring",
          workTypes: [
            {
              id: "wt-6",
              name: "Basic Wiring Setup",
              image:
                "/images/products/electrical1/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-7",
                  title: "Switch 6A",
                  rating: 4.2,
                  reviewCount: 9,
                  priceStart: 599,
                  time: "2 hrs",
                  description: "Standard 6A switch for general appliances",
                },
                {
                  id: "des-8",
                  title: "Socket 16A",
                  rating: 4.3,
                  reviewCount: 12,
                  priceStart: 699,
                  time: "2.5 hrs",
                  description: "High-power socket for heavy appliances",
                },
              ],
            },
            {
              id: "wt-7",
              name: "Advanced Panel Setup",
              image:
                "/images/products/electrical2/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-9",
                  title: "MCB",
                  rating: 4.7,
                  reviewCount: 20,
                  priceStart: 1299,
                  time: "3 hrs",
                  description: "Miniature circuit breaker for safety",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "type-4",
      typeName: "Bathroom Work",
      skipLabel: "SKIP",
      saveButtonLabel: "SAVE",

      fields: [
        {
          key: "area",
          label: "AREA",
          type: "text",
          defaultValue: "",
        },
        {
          key: "noOfRooms",
          label: "No of Rooms",
          type: "number",
          defaultValue: "",
        },
      ],

      sections: [
        {
          sectionName: "Model 1",
          workTypes: [
            {
              id: "wt-8",
              name: "Jaguar",
              image:
                "/images/products/jaguar/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-10",
                  title: "Spout & Diverter",
                  rating: 4.4,
                  reviewCount: 10,
                  priceStart: 1999,
                  time: "5 hrs",
                  description: "Basic spout, diverter, shower set",
                },
              ],
            },
            {
              id: "wt-9",
              name: "CERA",
              image:
                "/images/products/cera/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-11",
                  title: "Long Body / short body",
                  rating: 4.6,
                  reviewCount: 15,
                  priceStart: 2499,
                  time: "6 hrs",
                  description: "Mix of advanced faucet attachments",
                },
              ],
            },
          ],
        },
        {
          sectionName: "WC",
          workTypes: [
            {
              id: "wt-10",
              name: "Western Commode",
              image:
                "/images/products/wc1/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-12",
                  title: "Flush Tank Setup",
                  rating: 4.3,
                  reviewCount: 8,
                  priceStart: 1599,
                  time: "4 hrs",
                  description: "Installation and finishing for flush tank",
                },
              ],
            },
          ],
        },
        {
          sectionName: "Wall surface",
          workTypes: [
            {
              id: "wt-11",
              name: "Tiles",
              image:
                "/images/products/tiles/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-13",
                  title: "Tile Installation",
                  rating: 4.5,
                  reviewCount: 11,
                  priceStart: 2999,
                  time: "8 hrs",
                  description: "Water-resistant tiles for bathroom walls",
                },
              ],
            },
            {
              id: "wt-12",
              name: "Stone",
              image:
                "/images/products/stone/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-14",
                  title: "Stone Cladding",
                  rating: 4.7,
                  reviewCount: 6,
                  priceStart: 3499,
                  time: "10 hrs",
                  description: "Premium stone cladding for walls",
                },
              ],
            },
          ],
        },
        {
          sectionName: "Addons",
          workTypes: [
            {
              id: "wt-13",
              name: "Vanity",
              image:
                "/images/products/vanity/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-15",
                  title: "Vanity Installation",
                  rating: 4.4,
                  reviewCount: 10,
                  priceStart: 1999,
                  time: "5 hrs",
                  description: "Compact or large vanity setup",
                },
              ],
            },
            {
              id: "wt-14",
              name: "Partition Glass",
              image:
                "/images/products/glass/images/categories/bathroomCategory.webp",
              designs: [
                {
                  id: "des-16",
                  title: "Shower Partition",
                  rating: 4.6,
                  reviewCount: 12,
                  priceStart: 2499,
                  time: "6 hrs",
                  description: "Glass partition for shower area",
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
