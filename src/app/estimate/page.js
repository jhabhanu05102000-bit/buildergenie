"use client";

import { useState, useEffect, useContext } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Navbar from "@/components/shared/navbar/Navbar";
import { BuilderGenieContext } from "@/context/context";
import AuthPopup from "@/components/auth/AuthPopup";
import { IoArrowBackCircleOutline, IoChevronDownOutline, IoChevronUpOutline } from "react-icons/io5";
import { motion, AnimatePresence } from "framer-motion";

// Force dynamic rendering to prevent build errors
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const EstimatePage = () => {
  const { data } = useContext(BuilderGenieContext);
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [groupedItems, setGroupedItems] = useState({});
  const [totalEstimate, setTotalEstimate] = useState(0);
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [showEstimateForm, setShowEstimateForm] = useState(false);
  const [showAuthPopup, setShowAuthPopup] = useState(false);
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    propertyId: '',
    notes: '',
    validUntil: ''
  });
  const [propertyFormData, setPropertyFormData] = useState({
    name: '',
    address: '',
    totalArea: '',
    areaUnit: 'sqft',
    bhkCount: '',
    propertyType: 'residential'
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [expandedRooms, setExpandedRooms] = useState({});

  // Initialize all rooms as expanded
  useEffect(() => {
    if (Object.keys(groupedItems).length > 0) {
      const initialExpanded = {};
      Object.keys(groupedItems).forEach(key => {
        initialExpanded[key] = true;
      });
      setExpandedRooms(initialExpanded);
    }
  }, [groupedItems]);

  const toggleRoom = (roomKey) => {
    setExpandedRooms(prev => ({
      ...prev,
      [roomKey]: !prev[roomKey]
    }));
  };

  // Function to calculate MRP (design price without discount)
  const calculateDesignMRP = (product) => {
    // Parse all values as floats, defaulting to 0
    const labour_cost = parseFloat(product.labourCost) || 0;
    const building_material = parseFloat(product.buildingMaterial) || 0;
    const profit_margin_percent = parseFloat(product.profitMargin) || 0;
    const shipping_cost = parseFloat(product.shippingCost) || 0;

    // Subtotal without discount
    const subtotal = labour_cost + building_material;

    // Shipping cost: percentage of subtotal
    const shipping = subtotal * (shipping_cost / 100);

    // Profit margin: percentage of subtotal
    const profit = subtotal * (profit_margin_percent / 100);

    // MRP (without discount)
    const mrp = subtotal + shipping + profit;
    return mrp;
  };

  // Function to calculate discounted design price
  const calculateDiscountedDesignPrice = (product) => {
    // Parse all values as floats, defaulting to 0
    const labour_cost = parseFloat(product.labourCost) || 0;
    const building_material = parseFloat(product.buildingMaterial) || 0;
    const profit_margin_percent = parseFloat(product.profitMargin) || 0;
    const discount_percent = parseFloat(product.discount) || 0;
    const shipping_cost = parseFloat(product.shippingCost) || 0;

    // Subtotal without discount
    const subtotal = labour_cost + building_material;

    // Shipping cost: percentage of subtotal
    const shipping = subtotal * (shipping_cost / 100);

    // Profit margin: percentage of subtotal
    const profit = subtotal * (profit_margin_percent / 100);

    // Apply discount to the total
    const total_without_discount = subtotal + shipping + profit;
    const discounted_price = total_without_discount * (1 - discount_percent / 100);

    return discounted_price;
  };

  // Function to calculate product design price per unit (per sqft or per unit)
  const calculateProductDesignPricePerUnit = (product) => {
    // Check if product has design price data
    if (product.buildingMaterial || product.labourCost) {
      // For per sqft products, the design price should be per sqft
      // For per unit products, the design price should be per unit
      return calculateDiscountedDesignPrice(product);
    }

    // Fallback to original price if no design price data
    return product.price;
  };

  // Function to calculate total price for a product based on price type and size
  const calculateProductTotalPrice = (product, area = 0, quantity = 1) => {
    const pricePerUnit = calculateProductDesignPricePerUnit(product);

    console.log('=== CALCULATION DEBUG ===');
    console.log('Product:', product.name);
    console.log('Price Type (camelCase):', product.priceType);
    console.log('Price Type (snake_case):', product.price_type);
    console.log('Price Per Unit:', pricePerUnit);
    console.log('Area:', area);
    console.log('Quantity:', quantity);

    // Debug the condition check
    const isPerSqft = (product.priceType === 'PER_SQFT' || product.priceType === 'PER_SQ_FT' || product.price_type === 'per_sqft' || product.price_type === 'PER_SQ_FT');
    console.log('Is Per Sqft?', isPerSqft);
    console.log('Area > 0?', area > 0);
    console.log('Should multiply by area?', isPerSqft && area > 0);

    // If price type is per sqft, multiply by area first, then by quantity
    if ((product.priceType === 'PER_SQFT' || product.priceType === 'PER_SQ_FT' || product.price_type === 'per_sqft' || product.price_type === 'PER_SQ_FT') && area > 0) {
      const result = pricePerUnit * area * quantity;
      console.log('PER_SQFT Calculation:', `${pricePerUnit} × ${area} × ${quantity} = ${result}`);
      return result;
    }

    // If price type is per unit, multiply by quantity
    const result = pricePerUnit * quantity;
    console.log('PER_UNIT Calculation:', `${pricePerUnit} × ${quantity} = ${result}`);
    console.log('=======================');
    return result;
  };

  const getItemArea = (item, categoryName = '') => {
    let area = 0;
    const catName = (categoryName || item.categoryName || '').toLowerCase();

    // BHK count for calculations
    const bhk = parseInt(data?.projectDetails?.rooms) || parseInt(propertyFormData.bhkCount) || 1;

    // 1. Standard extraction from item properties
    if (item.area && item.area > 0) {
      area = parseFloat(item.area) || 0;
    } else if (item.selectedSize && item.selectedSize.area) {
      area = parseFloat(item.selectedSize.area) || 0;
    } else if (item.wardrobeSize && item.wardrobeSize.area) {
      area = parseFloat(item.wardrobeSize.area) || 0;
    } else if (item.wardrobeSize?.width && item.wardrobeSize?.height) {
      area = parseFloat(item.wardrobeSize.width) * parseFloat(item.wardrobeSize.height);
    } else if (item.wardrobeSize?.name) {
      const match = item.wardrobeSize.name.match(/(\d+)\s*x\s*(\d+)/);
      if (match) area = parseInt(match[1]) * parseInt(match[2]);
    } else if (item.doorSize && item.doorSize.area) {
      area = item.doorSize.area;
    } else if (item.windowSize && item.windowSize.area) {
      area = item.windowSize.area;
    } else if (item.falseCeilingSize && item.falseCeilingSize.area) {
      area = item.falseCeilingSize.area;
    } else if (item.fabricationSize && item.fabricationSize.area) {
      area = item.fabricationSize.area;
    } else if (item.chawkhatSize && item.chawkhatSize.area) {
      area = item.chawkhatSize.area;
    }

    // 2. Category specific overrides/logic
    if (catName.includes('tv unit') || catName.includes('tv')) {
      if (area === 0) {
        if (item.tvUnitSize && item.tvUnitSize.area) {
          area = parseFloat(item.tvUnitSize.area) || 0;
        } else if (item.name) {
          const match = item.name.match(/(\d+)\s*x\s*(\d+)\s*ft/i) || item.name.match(/(\d+)x(\d+)/i);
          if (match) area = parseInt(match[1]) * parseInt(match[2]);
        }
        if (area === 0) {
          const tvUnitLengthType = item.lengthType || item.tvUnitLengthType || 'short';
          area = tvUnitLengthType === 'long' ? 90 : 36;
        }
      }
    } else if (catName.includes('paint')) {
      if (area === 0) {
        const paintAreas = { 1: 1300, 2: 1800, 3: 2300, 4: 2800, 5: 3300 };
        area = paintAreas[Math.min(bhk, 5)] || 1300;
      }
    } else if (catName.includes('wall surface') || catName.includes('wall decor')) {
      if (area === 0) area = bhk * 90;
    } else if (catName.includes('kitchen')) {
      if (area === 0) {
        const kitchenAreas = { 1: 40, 2: 80, 3: 120, 4: 160, 5: 200 };
        area = kitchenAreas[Math.min(bhk, 5)] || 40;
      }
    } else if (catName.includes('bathroom') || catName.includes('bath')) {
      let bArea = item.bathroomArea ? parseFloat(item.bathroomArea) : 0;
      if (!bArea && typeof window !== 'undefined') {
        try {
          const cartMetadata = localStorage.getItem('builderGenieCartMetadata');
          if (cartMetadata) {
            const metadata = JSON.parse(cartMetadata);
            bArea = parseFloat(metadata.bathroomArea) || 0;
          }
        } catch (e) { }
      }
      if (area === 0 && bArea > 0) area = bArea;
    }

    if (area === 0 && item.name) {
      const match = item.name.match(/(\d+)\s*x\s*(\d+)/);
      if (match) area = parseInt(match[1]) * parseInt(match[2]);
    }

    if (area === 0 && data?.projectDetails?.area) {
      area = parseFloat(data.projectDetails.area) || 0;
    }

    return area;
  };

  const calculateTotalAreaFromCart = (cartItems) => {
    const roomAreas = {};
    cartItems.forEach(item => {
      const roomKey = item.roomKey || 'room_1';
      const itemArea = getItemArea(item);
      if (!roomAreas[roomKey] || itemArea > roomAreas[roomKey]) {
        roomAreas[roomKey] = itemArea;
      }
    });
    return Object.values(roomAreas).reduce((sum, area) => sum + area, 0);
  };

  const calculateBHKFromCart = (cartItems) => {
    const uniqueRooms = new Set();
    cartItems.forEach(item => {
      const roomKey = item.roomKey || 'room_1';
      if (roomKey && !roomKey.toLowerCase().includes('bathroom')) {
        uniqueRooms.add(roomKey);
      }
    });
    return uniqueRooms.size;
  };

  useEffect(() => {
    // Get cart data from localStorage
    const cartData = localStorage.getItem('builderGenieCart');
    if (cartData) {
      const parsedCart = JSON.parse(cartData);
      console.log('DEBUG: Parsed Cart:', parsedCart);
      setCart(parsedCart);
      processCartData(parsedCart);
    } else {
      // If no cart data, redirect back to categories
      router.push('/categories');
    }

    // Load user from localStorage
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      // If user is logged in, fetch their properties
      fetchProperties(userData.id);
    }
  }, [router]);

  // Update property form data when cart changes
  useEffect(() => {
    if (cart.length > 0) {
      updatePropertyFormFromCart();
    }
  }, [cart]);

  const fetchProperties = async (userId) => {
    try {
      const response = await fetch(`/api/properties?userId=${userId}`);
      const data = await response.json();
      if (response.ok) {
        setProperties(data.properties || []);
      }
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
  };

  const processCartData = (cartItems) => {
    // Extract bathroom area, kitchen type, and wood type from cart items
    let bathroomArea = null;
    let kitchenType = null;
    let woodType = null;

    // Look for bathroom area, kitchen type, and wood type in cart items or their metadata
    cartItems.forEach(item => {
      if (item.bathroomArea) {
        bathroomArea = parseFloat(item.bathroomArea);
      }
      if (item.kitchenType) {
        kitchenType = item.kitchenType;
      }
      if (item.woodType) {
        woodType = item.woodType;
      }
    });

    // Find TV Unit size pattern from cart items to use as default for items without size
    let tvUnitDefaultArea = null;
    let tvUnitDefaultLengthType = null;
    cartItems.forEach(item => {
      const categoryName = item.categoryName || '';
      if ((categoryName.toLowerCase().includes('tv unit') || categoryName.toLowerCase().includes('tv')) &&
        (item.selectedSize?.area || item.area || item.tvUnitSize?.area)) {
        const itemArea = parseFloat(item.selectedSize?.area || item.area || item.tvUnitSize?.area) || 0;
        if (itemArea > 0) {
          // Determine length type based on area (long is typically 90, short is 36)
          const lengthType = itemArea >= 80 ? 'long' : 'short';
          if (!tvUnitDefaultArea || itemArea > tvUnitDefaultArea) {
            tvUnitDefaultArea = itemArea;
            tvUnitDefaultLengthType = lengthType;
          }
        }
      }
    });

    // Also check localStorage for these values
    try {
      const cartMetadata = localStorage.getItem('builderGenieCartMetadata');
      if (cartMetadata) {
        const metadata = JSON.parse(cartMetadata);
        if (metadata.bathroomArea && !bathroomArea) {
          bathroomArea = parseFloat(metadata.bathroomArea);
        }
        if (metadata.kitchenType && !kitchenType) {
          kitchenType = metadata.kitchenType;
        }
        if (metadata.woodType && !woodType) {
          woodType = metadata.woodType;
        }
      }
    } catch (e) {
      console.error('Error reading cart metadata:', e);
    }

    // Group items by room and category
    const grouped = {};

    cartItems.forEach(item => {
      const roomKey = item.roomKey || 'room_1';
      const roomName = item.roomName || roomKey;
      const categoryName = item.categoryName || 'Unknown Category';

      if (!grouped[roomKey]) {
        grouped[roomKey] = {
          roomKey: roomKey,
          roomName: roomName,
          categories: {}
        };
      }

      if (!grouped[roomKey].categories[categoryName]) {
        grouped[roomKey].categories[categoryName] = [];
      }

      grouped[roomKey].categories[categoryName].push(item);
    });

    // Calculate pricing with design price logic
    let totalEstimate = 0;
    const fixedCosts = new Map(); // Track fixed costs per product

    Object.keys(grouped).forEach(roomKey => {
      const room = grouped[roomKey];

      Object.keys(room.categories).forEach(categoryName => {
        let categoryItems = room.categories[categoryName];

        // Special handling for Door category - keep individual doors with quantity 1 each
        // Don't aggregate doors - each door should show quantity 1
        // Area calculation will be done per door item

        // Calculate design price for each item
        const updatedItems = categoryItems.map(item => {
          // Handle models separately
          if (item.isModel && item.modelId) {
            // Calculate model price from all model products
            let modelPrice = 0;
            let modelArea = 0;

            // First, try to use the price that was already calculated when adding to cart
            if (item.price && !isNaN(parseFloat(item.price))) {
              modelPrice = parseFloat(item.price);
            } else if (item.modelProducts && item.modelProducts.length > 0) {
              // If price not available, calculate from model products
              item.modelProducts.forEach(mp => {
                if (mp && mp.product) {
                  const product = mp.product;
                  let productPrice = 0;

                  // Try to get design price if available
                  if (product.buildingMaterial || product.labourCost) {
                    productPrice = calculateDiscountedDesignPrice(product);
                  } else if (product.price) {
                    productPrice = parseFloat(product.price) || 0;
                  }

                  // Ensure we have a valid number
                  productPrice = parseFloat(productPrice) || 0;
                  if (!isNaN(productPrice)) {
                    modelPrice += productPrice;
                  }

                  // Sum area if products have area
                  if (product.area) {
                    const area = parseFloat(product.area);
                    if (!isNaN(area)) {
                      modelArea += area;
                    }
                  } else if (product.selectedSize && product.selectedSize.area) {
                    const area = parseFloat(product.selectedSize.area);
                    if (!isNaN(area)) {
                      modelArea += area;
                    }
                  }
                }
              });
            }

            // Ensure modelPrice is a valid number
            modelPrice = parseFloat(modelPrice) || 0;
            if (isNaN(modelPrice)) {
              modelPrice = 0;
            }

            // Calculate total price (model price * quantity)
            const quantity = parseFloat(item.quantity) || 1;
            const totalPrice = modelPrice * quantity;

            // Add fixed cost if applicable (per room+model)
            let fixedCost = 0;
            const fixedCostKey = `${roomKey}_${item.modelId}`;
            if (item.fixedCost && !fixedCosts.has(fixedCostKey)) {
              fixedCost = parseFloat(item.fixedCost) || 0;
              if (!isNaN(fixedCost)) {
                fixedCosts.set(fixedCostKey, fixedCost);
              } else {
                fixedCost = 0;
              }
            }

            return {
              ...item,
              calculatedPrice: totalPrice + fixedCost,
              pricePerUnit: modelPrice,
              designPrice: modelPrice,
              fixedCost: fixedCost,
              area: modelArea || item.area || 0
            };
          }

          // Get area using the unified helper
          let area = getItemArea(item, categoryName);

          // Debug logging for area extraction
          console.log('=== AREA DEBUG ===');
          console.log('Item:', item.name);
          console.log('Category:', categoryName);
          console.log('Calculated Area:', area);
          console.log('==================');

          // Calculate price per unit (per sqft or per unit)
          let pricePerUnit = calculateProductDesignPricePerUnit(item);

          // Apply kitchen type pricing adjustment for kitchen products
          if (kitchenType && categoryName && (categoryName.toLowerCase().includes('kitchen') || categoryName.toLowerCase().includes('kitchen work'))) {
            // If Modular Kitchen, add 200 rupees per sqft to design price
            if (kitchenType === "Modular Kitchen") {
              // Only add if it's a per sqft product
              if (item.priceType === 'PER_SQFT' || item.priceType === 'PER_SQ_FT' || item.price_type === 'per_sqft' || item.price_type === 'PER_SQ_FT') {
                pricePerUnit = pricePerUnit + 200;
              }
            }
            // Normal Kitchen: no change to price
          }

          // Apply wood type pricing adjustment for Wardrobe and Kitchen Work products
          if (woodType && categoryName && (categoryName.toLowerCase().includes('wardrobe') || categoryName.toLowerCase().includes('kitchen work'))) {
            // Wood type prices per sqft
            const woodTypePrices = {
              'MDF': 35,
              'HDF': 35,
              'HDHMR': 60,
              'BWP': 80
            };

            const woodTypePrice = woodTypePrices[woodType] || 0;
            if (woodTypePrice > 0) {
              // Only add if it's a per sqft product
              if (item.priceType === 'PER_SQFT' || item.priceType === 'PER_SQ_FT' || item.price_type === 'per_sqft' || item.price_type === 'PER_SQ_FT') {
                pricePerUnit = pricePerUnit + woodTypePrice;
              }
            }
          }

          let finalArea = area;

          // Calculate total price based on price type and area
          // Use the adjusted pricePerUnit (which includes kitchen type and wood type adjustments)
          let totalPrice = 0;
          if ((item.priceType === 'PER_SQFT' || item.priceType === 'PER_SQ_FT' || item.price_type === 'per_sqft' || item.price_type === 'PER_SQ_FT') && finalArea > 0) {
            totalPrice = pricePerUnit * finalArea * item.quantity;
          } else {
            totalPrice = pricePerUnit * item.quantity;
          }

          // Additional debug for wardrobe items
          if (categoryName && categoryName.toLowerCase().includes('wardrobe')) {
            console.log('=== WARDROBE CALCULATION DEBUG ===');
            console.log('Room:', roomKey);
            console.log('Item:', item.name);
            console.log('Extracted Area:', area);
            console.log('Final Area:', finalArea);
            console.log('Price Per Unit:', pricePerUnit);
            console.log('Price Type:', item.priceType || item.price_type);
            console.log('Quantity:', item.quantity);
            console.log('Total Price:', totalPrice);
            console.log('Expected:', pricePerUnit, '×', finalArea, '×', item.quantity, '=', pricePerUnit * finalArea * item.quantity);
            console.log('===================================');
          }

          // Additional debug for TV Unit items
          if (categoryName && (categoryName.toLowerCase().includes('tv unit') || categoryName.toLowerCase().includes('tv'))) {
            console.log('=== TV UNIT CALCULATION DEBUG ===');
            console.log('Room:', roomKey);
            console.log('Item:', item.name);
            console.log('item.selectedSize:', item.selectedSize);
            console.log('item.tvUnitSize:', item.tvUnitSize);
            console.log('item.area:', item.area);
            console.log('Extracted Area:', area);
            console.log('Final Area:', finalArea);
            console.log('Price Per Unit:', pricePerUnit);
            console.log('Price Type:', item.priceType || item.price_type);
            console.log('Quantity:', item.quantity);
            console.log('Total Price:', totalPrice);
            console.log('Expected:', pricePerUnit, '×', finalArea, '×', item.quantity, '=', pricePerUnit * finalArea * item.quantity);
            console.log('===================================');
          }

          // Debug logging for calculation
          console.log('Calculation Debug:', {
            itemName: item.name,
            priceType: item.priceType,
            pricePerUnit: pricePerUnit,
            area: area,
            quantity: item.quantity,
            totalPrice: totalPrice,
            calculation: (item.priceType === 'PER_SQFT' || item.priceType === 'PER_SQ_FT' || item.price_type === 'per_sqft' || item.price_type === 'PER_SQ_FT') ? `${pricePerUnit} × ${area} × ${item.quantity} = ${totalPrice}` : `${pricePerUnit} × ${item.quantity} = ${totalPrice}`,
            expectedCalculation: (item.priceType === 'PER_SQFT' || item.priceType === 'PER_SQ_FT' || item.price_type === 'per_sqft' || item.price_type === 'PER_SQ_FT') ? `Design price per sqft: ${pricePerUnit}, Area: ${area}, Total: ${pricePerUnit} × ${area} = ${pricePerUnit * area}` : `Price per unit: ${pricePerUnit}, Quantity: ${item.quantity}, Total: ${pricePerUnit} × ${item.quantity} = ${pricePerUnit * item.quantity}`
          });

          // Add fixed cost once per product per room (not per quantity, but per room+product combination)
          let fixedCost = 0;
          const fixedCostKey = `${roomKey}_${item.id}`;
          if (item.fixedCost && !fixedCosts.has(fixedCostKey)) {
            fixedCost = parseFloat(item.fixedCost) || 0;
            fixedCosts.set(fixedCostKey, fixedCost);
          }

          return {
            ...item,
            calculatedPrice: totalPrice + fixedCost,
            pricePerUnit: pricePerUnit,
            designPrice: pricePerUnit,
            fixedCost: fixedCost,
            area: parseFloat(finalArea) || 0 // Always use finalArea which is the validated and calculated area, ensure it's a number
          };
        });

        // Update the category items
        room.categories[categoryName] = updatedItems;

        // Calculate category total
        const categoryTotal = updatedItems.reduce((sum, item) => sum + item.calculatedPrice, 0);
        totalEstimate += categoryTotal;
      });
    });

    setGroupedItems(grouped);
    setTotalEstimate(totalEstimate);

    // Extract BHK count and total area from cart data for property form

    // Update property form data with extracted values
    const totalArea = calculateTotalAreaFromCart(cartItems);
    const bhkCount = calculateBHKFromCart(cartItems);

    setPropertyFormData(prev => ({
      ...prev,
      bhkCount: bhkCount > 0 ? bhkCount.toString() : prev.bhkCount,
      totalArea: totalArea > 0 ? totalArea.toString() : prev.totalArea
    }));
  };



  const updatePropertyFormFromCart = () => {
    const cartData = localStorage.getItem('builderGenieCart');
    if (cartData) {
      const parsedCart = JSON.parse(cartData);
      const totalArea = calculateTotalAreaFromCart(parsedCart);
      const bhkCount = calculateBHKFromCart(parsedCart);

      setPropertyFormData(prev => ({
        ...prev,
        bhkCount: bhkCount > 0 ? bhkCount.toString() : prev.bhkCount,
        totalArea: totalArea > 0 ? totalArea.toString() : prev.totalArea
      }));
    }
  };

  const handleSubmitQuotation = () => {
    if (!user?.id) {
      // User not logged in, show login popup
      setShowAuthPopup(true);
      return;
    }

    if (properties.length === 0) {
      // No properties, show property creation form
      updatePropertyFormFromCart(); // Update form with cart data
      setShowPropertyForm(true);
    } else {
      // Show estimate form
      setShowEstimateForm(true);
    }
  };

  const handleLoginSuccess = async (userData) => {
    setShowAuthPopup(false);
    setUser(userData); // Set the local user state

    // Fetch properties for the newly logged-in user
    try {
      const response = await fetch(`/api/properties?userId=${userData.id}`);
      const data = await response.json();
      if (response.ok) {
        const userProperties = data.properties || [];
        setProperties(userProperties);

        // After fetching properties, check if user has properties
        if (userProperties.length === 0) {
          setShowPropertyForm(true);
        } else {
          setShowEstimateForm(true);
        }
      }
    } catch (error) {
      console.error('Error fetching properties after login:', error);
      // If there's an error, show property form as fallback
      setShowPropertyForm(true);
    }
  };

  const handleCreateProperty = () => {
    router.push('/dashboard/properties/new');
  };

  const handlePropertySelect = (property) => {
    setSelectedProperty(property);
    setFormData(prev => ({
      ...prev,
      propertyId: property.id
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePropertyInputChange = (e) => {
    const { name, value } = e.target;
    setPropertyFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreatePropertyInline = async () => {
    // Validate required fields
    if (!propertyFormData.name || !propertyFormData.bhkCount || !propertyFormData.totalArea) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...propertyFormData,
          userId: user.id,
          totalArea: parseFloat(propertyFormData.totalArea),
          bhkCount: parseInt(propertyFormData.bhkCount)
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Property created successfully, close the form and show estimate form
        setShowPropertyForm(false);
        setShowEstimateForm(true);

        // Refresh properties list
        fetchProperties(user.id);

        // Reset property form
        setPropertyFormData({
          name: '',
          address: '',
          totalArea: '',
          areaUnit: 'sqft',
          bhkCount: '',
          propertyType: 'residential'
        });
      } else {
        console.error('Property creation failed:', result);
        alert(result.error || 'Failed to create property');
      }
    } catch (error) {
      console.error('Error creating property:', error);
      alert('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEstimate = async () => {
    if (!selectedProperty && !formData.propertyId) {
      setErrors({ property: 'Please select a property' });
      return;
    }

    setLoading(true);
    try {
      // Extract configurations (bathroom area, kitchen type, etc.) from cart metadata
      const configurations = [];
      try {
        const cartMetadata = localStorage.getItem('builderGenieCartMetadata');
        if (cartMetadata) {
          const metadata = JSON.parse(cartMetadata);

          // Add bathroom area configuration if available
          if (metadata.bathroomArea) {
            Object.keys(groupedItems).forEach(roomKey => {
              const roomData = groupedItems[roomKey];
              Object.keys(roomData.categories).forEach(categoryName => {
                if (categoryName && (categoryName.toLowerCase().includes('bathroom') || categoryName.toLowerCase().includes('bath'))) {
                  // Find the category ID
                  const categoryItem = roomData.categories[categoryName][0];
                  if (categoryItem && categoryItem.category_id) {
                    configurations.push({
                      roomId: roomKey,
                      categoryId: categoryItem.category_id,
                      bathroomArea: parseFloat(metadata.bathroomArea),
                      bathroomAreaUnit: metadata.bathroomAreaUnit || 'sqft'
                    });
                  }
                }
              });
            });
          }

          // Add kitchen type configuration if available
          if (metadata.kitchenType) {
            Object.keys(groupedItems).forEach(roomKey => {
              const roomData = groupedItems[roomKey];
              Object.keys(roomData.categories).forEach(categoryName => {
                if (categoryName && categoryName.toLowerCase().includes('kitchen')) {
                  const categoryItem = roomData.categories[categoryName][0];
                  if (categoryItem && categoryItem.category_id) {
                    configurations.push({
                      roomId: roomKey,
                      categoryId: categoryItem.category_id,
                      kitchenType: metadata.kitchenType
                    });
                  }
                }
              });
            });
          }

          // Add wood type configuration if available (for Wardrobe and Kitchen Work)
          if (metadata.woodType) {
            Object.keys(groupedItems).forEach(roomKey => {
              const roomData = groupedItems[roomKey];
              Object.keys(roomData.categories).forEach(categoryName => {
                if (categoryName && (categoryName.toLowerCase().includes('wardrobe') || categoryName.toLowerCase().includes('kitchen work'))) {
                  const categoryItem = roomData.categories[categoryName][0];
                  if (categoryItem && categoryItem.category_id) {
                    configurations.push({
                      roomId: roomKey,
                      categoryId: categoryItem.category_id,
                      woodType: metadata.woodType
                    });
                  }
                }
              });
            });
          }
        }
      } catch (e) {
        console.error('Error extracting configurations:', e);
      }

      // Prepare estimate data
      const estimateData = {
        propertyId: selectedProperty?.id || formData.propertyId,
        userId: user.id,
        totalAmount: totalEstimate,
        currency: 'INR',
        validUntil: formData.validUntil ? new Date(formData.validUntil) : null,
        notes: formData.notes,
        configurations: configurations,
        categories: Object.entries(groupedItems).map(([roomKey, roomData]) => ({
          categoryId: roomData.categories[Object.keys(roomData.categories)[0]]?.[0]?.categoryId || null,
          categoryName: Object.keys(roomData.categories)[0] || 'Unknown',
          totalArea: null,
          areaUnit: 'sqft',
          services: Object.entries(roomData.categories).flatMap(([categoryName, categoryItems]) =>
            categoryItems.map(item => ({
              roomId: roomData.roomKey,
              subcategoryId: item.subcategoryId || null,
              subcategoryName: item.subcategoryName || categoryName,
              productId: item.isModel ? null : (item.productId || null),
              productName: item.name,
              productDescription: item.description || '',
              productImageUrl: item.image_url || '',
              modelId: item.isModel ? (item.modelId || null) : null,
              sizeId: item.sizeId || null,
              sizeName: item.sizeName || '',
              width: item.width || null,
              height: item.height || null,
              thickness: item.thickness || null,
              area: item.area || 0,
              areaUnit: item.areaUnit || 'sqft',
              unitPrice: item.pricePerUnit || item.price,
              quantity: item.quantity || 1,
              totalPrice: item.calculatedPrice || (item.price * item.quantity),
              customNotes: item.isModel && item.modelProducts ? JSON.stringify({ modelProducts: item.modelProducts.map(mp => ({ productId: mp.product?.id, productName: mp.product?.name })) }) : (item.notes || '')
            }))
          )
        }))
      };

      const response = await fetch('/api/estimates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(estimateData),
      });

      const result = await response.json();

      if (response.ok) {
        // Clear cart and redirect to dashboard
        localStorage.removeItem('builderGenieCart');
        console.log('Estimate saved successfully, user data in localStorage:', localStorage.getItem('user'));
        console.log('Redirecting to dashboard...');
        router.push('/dashboard');
      } else {
        setErrors({ submit: result.error || 'Failed to save estimate' });
      }
    } catch (error) {
      console.error('Error saving estimate:', error);
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleBackToCategories = () => {
    // Preserve project details (rooms and area) when going back to categories
    if (data?.projectDetails) {
      const projectDetailsToSave = {
        area: data.projectDetails.area,
        rooms: data.projectDetails.rooms,
        originalArea: data.projectDetails.originalArea,
        areaUnit: data.projectDetails.areaUnit
      };
      localStorage.setItem('builderGenieProjectDetails', JSON.stringify(projectDetailsToSave));
    }
    router.push('/categories');
  };

  const handleCloseForms = () => {
    setShowPropertyForm(false);
    setShowEstimateForm(false);
    setErrors({});
  };

  if (cart.length === 0) {
    return (
      <>
        <Navbar />
        <div className={styles.container}>
          <div className={styles.loading}>Loading estimate...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.titleWrapper}>
            <button className={styles.backButtonIcon} onClick={handleBackToCategories}>
              <IoArrowBackCircleOutline size={32} />
            </button>
            <div>
              <h1>Cost Estimation</h1>
              <p className={styles.subtitle}>
                Detailed breakdown of your selected services and approximate costs
              </p>
            </div>
          </div>
        </div>

        <div className={styles.estimateContent}>
          {Object.entries(groupedItems).map(([roomKey, roomData]) => {
            // Calculate total items and total price for this room
            const roomItemsCount = Object.values(roomData.categories).flat().length;
            const roomTotalPrice = Object.values(roomData.categories).flat().reduce((sum, item) => sum + (item.calculatedPrice || 0), 0);
            const isExpanded = expandedRooms[roomKey];

            return (
              <div key={roomKey} className={styles.roomSection}>
                <div className={styles.roomHeader} onClick={() => toggleRoom(roomKey)}>
                  <div className={styles.roomHeaderLeft}>
                    <h2 className={styles.roomTitle}>{roomData.roomName}</h2>
                    <div className={styles.roomTags}>
                      <span className={styles.roomTag}>{roomItemsCount} Items</span>
                      <span className={styles.roomTagPrice}>₹{roomTotalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className={styles.roomHeaderRight}>
                    {isExpanded ? <IoChevronUpOutline size={20} /> : <IoChevronDownOutline size={20} />}
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className={styles.roomContent}
                    >
                      {Object.entries(roomData.categories).map(([categoryName, categoryItems], catIndex) => {
                        const categoryTotal = categoryItems.reduce((sum, item) => sum + (item.calculatedPrice || 0), 0);

                        return (
                          <div key={categoryName} className={styles.categorySection}>
                            <h3 className={styles.categoryTitle}>{categoryName}</h3>

                            {/* ✅ DESKTOP TABLE */}
                            <div className={styles.tableContainer}>
                              <table className={styles.estimateTable}>
                                <thead>
                                  <tr>
                                    <th className={styles.productCell}>Product</th>
                                    <th className={styles.quantityCell}>Quantity</th>
                                    <th className={styles.priceCell}>Price per Unit</th>
                                    <th className={styles.totalCell}>Total Price</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {categoryItems.map((item, index) => (
                                    <tr key={item.cartItemId || index}>
                                      <td className={styles.productCell}>
                                        <div className={styles.productInfo}>
                                          <img
                                            src={item.image_url || "/images/placeholder.png"}
                                            className={styles.productImage}
                                          />
                                          <div>
                                            <div className={styles.productName}>{item.name}</div>
                                            <div className={styles.productDescription}>
                                              {item.description}
                                            </div>
                                          </div>
                                        </div>
                                      </td>
                                      <td className={styles.quantityCell}>{item.quantity}</td>
                                      <td className={styles.priceCell}>
                                        ₹{item.pricePerUnit?.toLocaleString()}
                                      </td>
                                      <td className={styles.totalCell}>
                                        ₹{item.calculatedPrice?.toLocaleString()}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* ✅ MOBILE CARDS */}
                            <div className={styles.mobileCardWrapper}>
                              {categoryItems.map((item, index) => (
                                <div key={index} className={styles.mobileCard}>
                                  <div className={styles.mobileTop}>
                                    <img src={item.image_url} className={styles.mobileImage} />
                                    <div>
                                      <div className={styles.mobileTitle}>{item.name}</div>
                                      <div className={styles.mobileDesc}>{item.description}</div>
                                    </div>
                                  </div>

                                  <div className={styles.mobileRow}>
                                    <span>Qty</span>
                                    <span>{item.quantity}</span>
                                  </div>

                                  <div className={styles.mobileRow}>
                                    <span>Price</span>
                                    <span>₹{item.pricePerUnit?.toLocaleString()}</span>
                                  </div>

                                  <div className={styles.mobileRowTotal}>
                                    <span>Total</span>
                                    <span>₹{item.calculatedPrice?.toLocaleString()}</span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Display buttons ONLY after the FIRST category of the FIRST room as per the image mockup */}
                            {catIndex === 0 && roomKey === Object.keys(groupedItems)[0] ? (
                              <div className={styles.mockupButtonGroup}>
                                <button className={styles.btnBackMockup} onClick={handleBackToCategories}>
                                  Back To Categories
                                </button>
                                <span className={styles.savePromptText}>Save to continue to next category</span>
                                <button className={styles.btnSaveMockup} onClick={handleSubmitQuotation}>
                                  SAVE AND LOGIN
                                </button>
                              </div>
                            ) : (
                              <div className={styles.categoryTotalBar}>
                                <div className={styles.categoryTotalLabel}>Category Total</div>
                                <div className={styles.categoryTotalPrice}>₹{categoryTotal.toLocaleString()}</div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className={styles.footerSticky}>
          <div className={styles.footerFlex}>
            <div className={styles.disclaimerContainer}>
              <p className={styles.disclaimerText}>
                This is an approximate estimate. Final pricing may vary based on site conditions and specific requirements.
              </p>
            </div>
            <div className={styles.grandTotalContainer}>
              <div className={styles.totalHeading}>Total Estimated Cost</div>
              <div className={styles.grandTotalPrice}>₹{totalEstimate.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Property Creation Modal */}
        {showPropertyForm && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h2>Create New Property</h2>
                <button className={styles.closeButton} onClick={handleCloseForms}>×</button>
              </div>
              <div className={styles.modalContent}>
                <div className={styles.formGroup}>
                  <label>Property Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={propertyFormData.name}
                    onChange={handlePropertyInputChange}
                    placeholder="e.g., My Dream Home"
                    required
                  />
                </div>

                <div className={styles.compactFormRow}>
                  <div className={`${styles.formGroup} ${styles.compact}`}>
                    <label>BHK Count *</label>
                    <select
                      name="bhkCount"
                      value={propertyFormData.bhkCount}
                      onChange={handlePropertyInputChange}
                      required
                    >
                      <option value="">Select BHK</option>
                      <option value="1">1 BHK</option>
                      <option value="2">2 BHK</option>
                      <option value="3">3 BHK</option>
                      <option value="4">4 BHK</option>
                      <option value="5">5+ BHK</option>
                    </select>
                  </div>

                  <div className={`${styles.formGroup} ${styles.compact}`}>
                    <label>Total Area *</label>
                    <div className={styles.areaInputGroup}>
                      <input
                        type="number"
                        name="totalArea"
                        value={propertyFormData.totalArea}
                        onChange={handlePropertyInputChange}
                        placeholder="Enter area"
                        min="1"
                        step="0.01"
                        required
                      />
                      <select
                        name="areaUnit"
                        value={propertyFormData.areaUnit}
                        onChange={handlePropertyInputChange}
                      >
                        <option value="sqft">sqft</option>
                        <option value="sqm">sqm</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={propertyFormData.address}
                    onChange={handlePropertyInputChange}
                    placeholder="Enter property address..."
                    rows="2"
                  />
                </div>

                <div className={styles.modalActions}>
                  <button className={styles.cancelButton} onClick={handleCloseForms}>
                    Cancel
                  </button>
                  <button className={styles.primaryButton} onClick={handleCreatePropertyInline}>
                    Create Property
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Estimate Form Modal */}
        {showEstimateForm && (
          <div className={styles.modalOverlay}>
            <div className={styles.modal}>
              <div className={styles.modalHeader}>
                <h2>Save Estimate</h2>
                <button className={styles.closeButton} onClick={handleCloseForms}>×</button>
              </div>
              <div className={styles.modalContent}>
                <div className={styles.formGroup}>
                  <label>Select Property *</label>
                  <div className={styles.propertySelector}>
                    {properties.map((property) => (
                      <div
                        key={property.id}
                        className={`${styles.propertyOption} ${selectedProperty?.id === property.id ? styles.selected : ''}`}
                        onClick={() => handlePropertySelect(property)}
                      >
                        <h4>{property.name}</h4>
                        <p>{property.address || 'No address'}</p>
                        <p><strong>Area:</strong> {property.totalArea} {property.areaUnit}</p>
                      </div>
                    ))}
                  </div>
                  {errors.property && <span className={styles.errorText}>{errors.property}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label>Notes (Optional)</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Add any special requirements or notes..."
                    rows="3"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Valid Until (Optional)</label>
                  <input
                    type="date"
                    name="validUntil"
                    value={formData.validUntil}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                {errors.submit && (
                  <div className={styles.errorMessage}>
                    {errors.submit}
                  </div>
                )}

                <div className={styles.modalActions}>
                  <button className={styles.cancelButton} onClick={handleCloseForms}>
                    Cancel
                  </button>
                  <button
                    className={styles.primaryButton}
                    onClick={handleSaveEstimate}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Estimate'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Auth Popup */}
        {showAuthPopup && (
          <AuthPopup
            onClose={() => setShowAuthPopup(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        )}
      </div>
    </>
  );
};

export default EstimatePage; 