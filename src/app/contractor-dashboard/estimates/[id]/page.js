"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import styles from "./estimate-edit.module.css";
import { getSizesForSubcategory, getSizeById } from "@/utils/sizeOptions";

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

// Force dynamic rendering
export const dynamic = 'force-dynamic';
export const revalidate = 0;

const ContractorEstimateEdit = () => {
  const router = useRouter();
  const params = useParams();
  const estimateId = params.id;
  
  const [user, setUser] = useState(null);
  const [estimate, setEstimate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  
  // Property editing
  const [propertyData, setPropertyData] = useState({
    totalArea: '',
    areaUnit: 'sqft',
    bhkCount: ''
  });
  
  // UI State
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [expandedServices, setExpandedServices] = useState({});
  
  // Add Product Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalStep, setAddModalStep] = useState(1); // 1: Category, 2: Room, 3: Subcategory, 4: Size, 5: Product
  const [availableCategories, setAvailableCategories] = useState([]);
  const [availableRooms, setAvailableRooms] = useState([]);
  const [availableSubcategories, setAvailableSubcategories] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [selectedNewCategory, setSelectedNewCategory] = useState(null);
  const [selectedNewRoom, setSelectedNewRoom] = useState(null);
  const [selectedNewSubcategory, setSelectedNewSubcategory] = useState(null);
  const [selectedNewSize, setSelectedNewSize] = useState(null);
  const [selectedNewProduct, setSelectedNewProduct] = useState(null);
  const [newProductQuantity, setNewProductQuantity] = useState(1);

  // Check authentication
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        if (userData.userType !== 'CONTRACTOR') {
          router.push('/login');
          return;
        }
        setUser(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  // Fetch estimate data
  useEffect(() => {
    if (estimateId && user) {
      fetchEstimateData();
    }
  }, [estimateId, user]);

  const fetchEstimateData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/estimates/${estimateId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch estimate');
      }
      
      const data = await response.json();
      const est = data.estimate;
      setEstimate(est);
      
      // Initialize property data
      setPropertyData({
        totalArea: est.property?.totalArea || '',
        areaUnit: est.property?.areaUnit || 'sqft',
        bhkCount: est.property?.bhkCount || ''
      });
      
      // Set first category as selected
      if (est.categories && est.categories.length > 0) {
        setSelectedCategory(est.categories[0]);
      }
      
    } catch (error) {
      console.error('Error fetching estimate:', error);
      setError('Failed to load estimate data');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/contractor-dashboard');
  };

  const handlePropertyChange = (field, value) => {
    setPropertyData(prev => ({ ...prev, [field]: value }));
  };

  const savePropertyChanges = async () => {
    if (!estimate?.property) return;
    
    try {
      await fetch(`/api/properties/${estimate.property.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalArea: parseFloat(propertyData.totalArea),
          areaUnit: propertyData.areaUnit,
          bhkCount: parseInt(propertyData.bhkCount)
        })
      });
    } catch (error) {
      console.error('Error saving property:', error);
      throw error;
    }
  };

  const handleQuantityChange = async (serviceId, newQuantity) => {
    try {
      const response = await fetch(`/api/estimates/${estimateId}/services/${serviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: parseInt(newQuantity) || 0 })
      });

      if (response.ok) {
        const data = await response.json();
        // Update local state
        setEstimate(prev => ({
          ...prev,
          totalAmount: data.newTotal,
          categories: prev.categories.map(cat => ({
            ...cat,
            services: cat.services.map(service =>
              service.id === serviceId
                ? { ...service, quantity: parseInt(newQuantity) || 0 }
                : service
            )
          }))
        }));
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleSizeChange = async (serviceId, newSizeId, categoryName, subcategoryName) => {
    try {
      // Get the size object
      const sizeObj = getSizeById(categoryName, newSizeId, subcategoryName);
      
      if (!sizeObj) {
        alert('Size not found');
        return;
      }

      const response = await fetch(`/api/estimates/${estimateId}/services/${serviceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sizeId: sizeObj.id,
          sizeName: sizeObj.name,
          area: sizeObj.area
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Update local state
        setEstimate(prev => ({
          ...prev,
          totalAmount: data.newTotal,
          categories: prev.categories.map(cat => ({
            ...cat,
            services: cat.services.map(service =>
              service.id === serviceId
                ? { 
                    ...service, 
                    sizeId: sizeObj.id,
                    sizeName: sizeObj.name,
                    area: sizeObj.area
                  }
                : service
            )
          }))
        }));
      }
    } catch (error) {
      console.error('Error updating size:', error);
      alert('Failed to update size. Please try again.');
    }
  };

  const handleRemoveService = async (serviceId) => {
    if (!confirm('Remove this service from the estimate?')) return;

    try {
      const response = await fetch(`/api/estimates/${estimateId}/services/${serviceId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const data = await response.json();
        // Update local state - remove service
        setEstimate(prev => ({
          ...prev,
          totalAmount: data.newTotal,
          categories: prev.categories.map(cat => ({
            ...cat,
            services: cat.services.filter(service => service.id !== serviceId)
          })).filter(cat => cat.services.length > 0)
        }));
      }
    } catch (error) {
      console.error('Error removing service:', error);
    }
  };

  const toggleServiceExpand = (serviceId) => {
    setExpandedServices(prev => ({
      ...prev,
      [serviceId]: !prev[serviceId]
    }));
  };

  const handleSaveAll = async () => {
    try {
      setSaving(true);
      await savePropertyChanges();
      alert('Changes saved successfully!');
      router.push('/contractor-dashboard');
    } catch (error) {
      console.error('Error saving:', error);
      alert('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Group services by room
  const groupServicesByRoom = (services) => {
    const grouped = {};
    services.forEach(service => {
      const roomKey = service.room?.name || 'General';
      if (!grouped[roomKey]) {
        grouped[roomKey] = [];
      }
      grouped[roomKey].push(service);
    });
    return grouped;
  };

  // Add Product Flow Functions
  const openAddModal = async () => {
    setShowAddModal(true);
    setAddModalStep(1);
    // Fetch available categories
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setAvailableCategories(data.categories || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const closeAddModal = () => {
    setShowAddModal(false);
    setAddModalStep(1);
    setSelectedNewCategory(null);
    setSelectedNewRoom(null);
    setSelectedNewSubcategory(null);
    setSelectedNewSize(null);
    setSelectedNewProduct(null);
    setNewProductQuantity(1);
  };

  const handleCategorySelect = async (category) => {
    setSelectedNewCategory(category);
    setAddModalStep(2);
    // Set available rooms from property
    if (estimate?.property?.rooms) {
      setAvailableRooms(estimate.property.rooms);
    }
  };

  const handleRoomSelect = async (room) => {
    setSelectedNewRoom(room);
    setAddModalStep(3);
    // Fetch subcategories for selected category
    try {
      const response = await fetch(`/api/categories/${selectedNewCategory.id}/subcategories`);
      const data = await response.json();
      setAvailableSubcategories(data.subcategories || []);
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };

  const handleSubcategorySelect = async (subcategory) => {
    setSelectedNewSubcategory(subcategory);
    setAddModalStep(4);
    // Fetch products for selected subcategory
    try {
      const response = await fetch(`/api/subcategories/${subcategory.id}/products`);
      const data = await response.json();
      setAvailableProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const handleSizeSelect = (size) => {
    setSelectedNewSize(size);
    setAddModalStep(5);
  };

  const handleProductSelect = (product) => {
    setSelectedNewProduct(product);
  };

  const handleAddProduct = async () => {
    if (!selectedNewProduct) {
      alert('Please select a product');
      return;
    }

    try {
      setSaving(true);
      
      // Calculate area and price
      const area = selectedNewSize ? parseFloat(selectedNewSize.area) : 100;
      
      // Calculate discounted unit price
      const discountedUnitPrice = calculateDiscountedDesignPrice(selectedNewProduct);
      
      // Check if product is PER_SQFT or PER_UNIT
      const isPerSqft = (selectedNewProduct.priceType === 'PER_SQFT' || 
                        selectedNewProduct.priceType === 'PER_SQ_FT' || 
                        selectedNewProduct.price_type === 'per_sqft' || 
                        selectedNewProduct.price_type === 'PER_SQ_FT');
      
      // Calculate unit price and total price
      let unitPrice = discountedUnitPrice;
      let totalPrice;
      
      if (isPerSqft && area > 0) {
        // For PER_SQFT: unitPrice is per sqft, totalPrice = unitPrice * area * quantity
        totalPrice = discountedUnitPrice * area * newProductQuantity;
      } else {
        // For PER_UNIT: unitPrice is per unit, totalPrice = unitPrice * quantity
        totalPrice = discountedUnitPrice * newProductQuantity;
      }

      const serviceData = {
        estimateId: estimateId,
        categoryId: selectedNewCategory.id,
        roomId: selectedNewRoom?.id || null,
        subcategoryId: selectedNewSubcategory.id,
        productId: selectedNewProduct.id,
        sizeId: selectedNewSize?.id || null,
        sizeName: selectedNewSize?.name || null,
        quantity: newProductQuantity,
        area: area,
        areaUnit: 'sqft',
        unitPrice: unitPrice,
        totalPrice: totalPrice
      };

      const response = await fetch(`/api/estimates/${estimateId}/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serviceData)
      });

      if (response.ok) {
        alert('Product added successfully!');
        closeAddModal();
        fetchEstimateData(); // Refresh data
      } else {
        throw new Error('Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loading}>Loading estimate...</div>
      </div>
    );
  }

  if (error || !estimate) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.error}>{error || 'Estimate not found'}</div>
        <button onClick={handleBack} className={styles.backButton}>
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  const selectedCategoryServices = selectedCategory?.services || [];
  const groupedServices = groupServicesByRoom(selectedCategoryServices);

  return (
    <div className={styles.pageContainer}>
      {/* Header */}
      <div className={styles.header}>
        <button onClick={handleBack} className={styles.backButton}>
          ← Back
        </button>
        <div className={styles.headerInfo}>
          <h1>Edit Estimate</h1>
          <p>{estimate.estimateNumber} - {estimate.user?.name}</p>
        </div>
        <button 
          onClick={handleSaveAll} 
          className={styles.saveButton}
          disabled={saving}
        >
          {saving ? 'Saving...' : '💾 Save'}
        </button>
      </div>

      {/* Property Details - Left Sidebar */}
      <div className={styles.contentWrapper}>
        <aside className={styles.leftSidebar}>
          <div className={styles.sidebarSection}>
            <h3>Property Details</h3>
            
            <div className={styles.formGroup}>
              <label>Area (Sq Ft)</label>
              <div className={styles.editableField}>
                <input
                  type="number"
                  value={propertyData.totalArea}
                  onChange={(e) => handlePropertyChange('totalArea', e.target.value)}
                />
                <button className={styles.editIcon}>EDIT</button>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>No of Bhk</label>
              <div className={styles.editableField}>
                <input
                  type="number"
                  value={propertyData.bhkCount}
                  onChange={(e) => handlePropertyChange('bhkCount', e.target.value)}
                />
                <button className={styles.editIcon}>EDIT</button>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Property</label>
              <div className={styles.infoText}>{estimate.property?.name}</div>
            </div>

            <div className={styles.formGroup}>
              <label>Address</label>
              <div className={styles.infoText}>{estimate.property?.address || 'N/A'}</div>
            </div>
          </div>
        </aside>

        {/* Main Content - Center */}
        <main className={styles.mainContent}>
          {/* Category Tabs */}
          <div className={styles.categoriesTabs}>
            {estimate.categories && estimate.categories.map((category) => (
              <button
                key={category.id}
                className={`${styles.categoryTab} ${selectedCategory?.id === category.id ? styles.active : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category.category?.name || 'Category'}
              </button>
            ))}
          </div>

          {/* Services List */}
          <div className={styles.servicesContainer}>
            {selectedCategory && (
              <div className={styles.categoryContent}>
                <h2 className={styles.categoryTitle}>{selectedCategory.category?.name}</h2>
                
                {Object.entries(groupedServices).map(([roomName, services]) => (
                  <div key={roomName} className={styles.roomSection}>
                    <div className={styles.roomHeader}>
                      <span className={styles.roomIcon}>📍</span>
                      <h3>{roomName}</h3>
                      <span className={styles.roomCount}>{services.length} {services.length === 1 ? 'item' : 'items'}</span>
                    </div>
                    
                    <div className={styles.servicesGrid}>
                      {services.map((service) => (
                        <div key={service.id} className={styles.serviceCard}>
                          {/* Service Card Header */}
                          <div 
                            className={styles.serviceCardHeader}
                            onClick={() => toggleServiceExpand(service.id)}
                          >
                            <div className={styles.serviceCardTitle}>
                              <span className={styles.serviceIcon}>📦</span>
                              <div className={styles.serviceTitleText}>
                                <h4>{service.subcategory?.name || 'Product'}</h4>
                                <p className={styles.serviceSubtitle}>
                                  {service.sizeName ? `Size: ${service.sizeName}` : 'Standard Size'}
                                </p>
                              </div>
                            </div>
                            <button className={styles.expandButton}>
                              {expandedServices[service.id] ? '▼' : '▶'}
                            </button>
                          </div>

                          {/* Expanded Details */}
                          {expandedServices[service.id] && (
                            <div className={styles.serviceCardBody}>
                              {/* Configuration Details */}
                              <div className={styles.configSection}>
                                <h5 className={styles.sectionTitle}>📋 Configuration</h5>
                                
                                <div className={styles.configGrid}>
                                  <div className={styles.configItem}>
                                    <label>Subcategory</label>
                                    <div className={styles.configValue}>
                                      {service.subcategory?.name || 'N/A'}
                                    </div>
                                  </div>

                                  {(() => {
                                    const categoryName = selectedCategory?.category?.name || '';
                                    const subcategoryName = service.subcategory?.name || '';
                                    const availableSizes = getSizesForSubcategory(categoryName, subcategoryName);
                                    
                                    // Only show dropdown if sizes are available for this subcategory
                                    if (availableSizes.length > 0) {
                                      // Try to find current size by ID first, then by name
                                      let currentSizeId = service.sizeId || '';
                                      if (!currentSizeId && service.sizeName) {
                                        // Try to match by name
                                        const matchedSize = availableSizes.find(
                                          size => size.name === service.sizeName || 
                                                  size.name.includes(service.sizeName) ||
                                                  service.sizeName.includes(size.name)
                                        );
                                        if (matchedSize) {
                                          currentSizeId = matchedSize.id;
                                        }
                                      }
                                      
                                      return (
                                        <div className={styles.configItem}>
                                          <label>Size</label>
                                          <select
                                            className={styles.sizeDropdown}
                                            value={currentSizeId}
                                            onChange={(e) => handleSizeChange(service.id, e.target.value, categoryName, subcategoryName)}
                                          >
                                            <option value="">Select Size</option>
                                            {availableSizes.map((size) => (
                                              <option key={size.id} value={size.id}>
                                                {size.name}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      );
                                    } else if (service.sizeName) {
                                      // Fallback to read-only display if no sizes available
                                      return (
                                        <div className={styles.configItem}>
                                          <label>Size</label>
                                          <div className={styles.configValue}>
                                            📏 {service.sizeName}
                                          </div>
                                        </div>
                                      );
                                    }
                                    return null;
                                  })()}

                                  <div className={styles.configItem}>
                                    <label>Product/Model</label>
                                    <div className={styles.configValue}>
                                      {service.product?.name || service.productName || 'N/A'}
                                    </div>
                                  </div>

                                  {(service.width || service.height) && (
                                    <div className={styles.configItem}>
                                      <label>Dimensions</label>
                                      <div className={styles.configValue}>
                                        {service.width && service.height 
                                          ? `${service.width} × ${service.height} ft`
                                          : service.width 
                                            ? `${service.width} ft (W)`
                                            : `${service.height} ft (H)`
                                        }
                                      </div>
                                    </div>
                                  )}

                                  {service.area && (
                                    <div className={styles.configItem}>
                                      <label>Area</label>
                                      <div className={styles.configValue}>
                                        {parseFloat(service.area).toFixed(2)} {service.areaUnit || 'sqft'}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Product Image */}
                              {(service.product?.imageUrl || service.productImageUrl) && (
                                <div className={styles.productImageSection}>
                                  <img 
                                    src={service.product?.imageUrl || service.productImageUrl} 
                                    alt={service.product?.name || 'Product'} 
                                    className={styles.productImage}
                                  />
                                </div>
                              )}

                              {/* Product Description */}
                              {(service.product?.description || service.productDescription) && (
                                <div className={styles.descriptionSection}>
                                  <h5 className={styles.sectionTitle}>📝 Description</h5>
                                  <p>{service.product?.description || service.productDescription}</p>
                                </div>
                              )}

                              {/* Add-ons */}
                              {service.addons && service.addons.length > 0 && (
                                <div className={styles.addonsSection}>
                                  <h5 className={styles.sectionTitle}>➕ Add-ons</h5>
                                  <div className={styles.addonsList}>
                                    {service.addons.map((addon, idx) => (
                                      <div key={idx} className={styles.addonItem}>
                                        <span className={styles.addonName}>
                                          ✓ {addon.addonProduct?.name || 'Add-on'}
                                        </span>
                                        <span className={styles.addonPrice}>
                                          +₹{parseFloat(addon.unitPrice).toFixed(2)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Quantity & Pricing */}
                              <div className={styles.pricingSection}>
                                <h5 className={styles.sectionTitle}>💰 Quantity & Pricing</h5>
                                
                                <div className={styles.quantityEditor}>
                                  <label>Quantity</label>
                                  <div className={styles.quantityControls}>
                                    <button
                                      onClick={() => handleQuantityChange(service.id, (service.quantity || 0) - 1)}
                                      disabled={(service.quantity || 0) <= 0}
                                      className={styles.qtyBtn}
                                    >
                                      −
                                    </button>
                                    <input
                                      type="number"
                                      value={service.quantity || 0}
                                      onChange={(e) => handleQuantityChange(service.id, e.target.value)}
                                      min="0"
                                      className={styles.qtyInput}
                                    />
                                    <button
                                      onClick={() => handleQuantityChange(service.id, (service.quantity || 0) + 1)}
                                      className={styles.qtyBtn}
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>

                                <div className={styles.priceBreakdown}>
                                  <div className={styles.priceRow}>
                                    <span>Unit Price</span>
                                    <span>₹{parseFloat(service.unitPrice || 0).toFixed(2)}</span>
                                  </div>
                                  <div className={styles.priceRow}>
                                    <span>Quantity</span>
                                    <span>× {service.quantity || 0}</span>
                                  </div>
                                  <div className={styles.priceDivider}></div>
                                  <div className={`${styles.priceRow} ${styles.priceTotal}`}>
                                    <span>Total</span>
                                    <span>₹{parseFloat((service.unitPrice || 0) * (service.quantity || 0)).toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className={styles.cardActions}>
                                <button
                                  className={styles.deleteButton}
                                  onClick={() => handleRemoveService(service.id)}
                                >
                                  <span>🗑</span>
                                  Remove Service
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {selectedCategoryServices.length === 0 && (
                  <div className={styles.emptyState}>
                    <p>No services in this category</p>
                  </div>
                )}

                {/* Add Product Button */}
                <div className={styles.addProductSection}>
                  <button 
                    className={styles.addProductButton}
                    onClick={openAddModal}
                  >
                    <span className={styles.addIcon}>+</span>
                    Add New Product
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Right Sidebar - Summary */}
        <aside className={styles.rightSidebar}>
          <div className={styles.sidebarSection}>
            <h3>Estimate Summary</h3>
            
            <div className={styles.summaryCard}>
              <h4>Total Amount</h4>
              <div className={styles.totalAmount}>
                ₹{estimate.totalAmount?.toLocaleString() || '0'}
              </div>
            </div>

            <div className={styles.summaryDetails}>
              <div className={styles.summaryRow}>
                <span>Status:</span>
                <span className={styles.statusBadge}>
                  {estimate.status || 'DRAFT'}
                </span>
              </div>
              <div className={styles.summaryRow}>
                <span>Services:</span>
                <strong>
                  {estimate.categories?.reduce((sum, cat) => sum + cat.services.length, 0) || 0}
                </strong>
              </div>
              <div className={styles.summaryRow}>
                <span>Categories:</span>
                <strong>{estimate.categories?.length || 0}</strong>
              </div>
            </div>

            <button 
              onClick={handleSaveAll} 
              className={styles.saveButtonLarge}
              disabled={saving}
            >
              {saving ? 'Saving Changes...' : '💾 Save All Changes'}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Bottom Bar */}
      <div className={styles.mobileBottomBar}>
        <div className={styles.mobileTotal}>
          <span>Total:</span>
          <strong>₹{estimate.totalAmount?.toLocaleString() || '0'}</strong>
        </div>
        <button 
          onClick={handleSaveAll} 
          className={styles.mobileSaveButton}
          disabled={saving}
        >
          {saving ? 'Saving...' : '💾 Save Changes'}
        </button>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={closeAddModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Add New Product</h2>
              <button className={styles.modalClose} onClick={closeAddModal}>×</button>
            </div>

            <div className={styles.modalBody}>
              {/* Step Indicator */}
              <div className={styles.stepIndicator}>
                <div className={`${styles.step} ${addModalStep >= 1 ? styles.active : ''}`}>
                  <div className={styles.stepNumber}>1</div>
                  <div className={styles.stepLabel}>Category</div>
                </div>
                <div className={`${styles.step} ${addModalStep >= 2 ? styles.active : ''}`}>
                  <div className={styles.stepNumber}>2</div>
                  <div className={styles.stepLabel}>Room</div>
                </div>
                <div className={`${styles.step} ${addModalStep >= 3 ? styles.active : ''}`}>
                  <div className={styles.stepNumber}>3</div>
                  <div className={styles.stepLabel}>Subcategory</div>
                </div>
                <div className={`${styles.step} ${addModalStep >= 4 ? styles.active : ''}`}>
                  <div className={styles.stepNumber}>4</div>
                  <div className={styles.stepLabel}>Size</div>
                </div>
                <div className={`${styles.step} ${addModalStep >= 5 ? styles.active : ''}`}>
                  <div className={styles.stepNumber}>5</div>
                  <div className={styles.stepLabel}>Product</div>
                </div>
              </div>

              {/* Step 1: Select Category */}
              {addModalStep === 1 && (
                <div className={styles.modalStep}>
                  <h3>Select Category</h3>
                  <div className={styles.optionsGrid}>
                    {availableCategories.map((category) => (
                      <button
                        key={category.id}
                        className={styles.optionCard}
                        onClick={() => handleCategorySelect(category)}
                      >
                        <div className={styles.optionIcon}>📦</div>
                        <div className={styles.optionName}>{category.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Select Room */}
              {addModalStep === 2 && (
                <div className={styles.modalStep}>
                  <h3>Select Room</h3>
                  <p className={styles.stepHint}>For category: {selectedNewCategory?.name}</p>
                  <div className={styles.optionsGrid}>
                    {availableRooms.map((room) => (
                      <button
                        key={room.id}
                        className={styles.optionCard}
                        onClick={() => handleRoomSelect(room)}
                      >
                        <div className={styles.optionIcon}>📍</div>
                        <div className={styles.optionName}>{room.roomName}</div>
                      </button>
                    ))}
                    <button
                      className={styles.optionCard}
                      onClick={() => handleRoomSelect({ id: null, roomName: 'General' })}
                    >
                      <div className={styles.optionIcon}>🏠</div>
                      <div className={styles.optionName}>General</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Select Subcategory */}
              {addModalStep === 3 && (
                <div className={styles.modalStep}>
                  <h3>Select Subcategory</h3>
                  <p className={styles.stepHint}>Room: {selectedNewRoom?.roomName}</p>
                  <div className={styles.optionsGrid}>
                    {availableSubcategories.map((subcategory) => (
                      <button
                        key={subcategory.id}
                        className={styles.optionCard}
                        onClick={() => handleSubcategorySelect(subcategory)}
                      >
                        <div className={styles.optionIcon}>🔖</div>
                        <div className={styles.optionName}>{subcategory.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Select Size */}
              {addModalStep === 4 && (
                <div className={styles.modalStep}>
                  <h3>Select Size</h3>
                  <p className={styles.stepHint}>Subcategory: {selectedNewSubcategory?.name}</p>
                  <div className={styles.optionsGrid}>
                    <button
                      className={styles.optionCard}
                      onClick={() => handleSizeSelect({ id: 'standard', name: 'Standard Size', area: 100 })}
                    >
                      <div className={styles.optionIcon}>📏</div>
                      <div className={styles.optionName}>Standard Size</div>
                    </button>
                  </div>
                  <button className={styles.skipButton} onClick={() => setAddModalStep(5)}>
                    Skip Size Selection →
                  </button>
                </div>
              )}

              {/* Step 5: Select Product */}
              {addModalStep === 5 && (
                <div className={styles.modalStep}>
                  <h3>Select Product & Quantity</h3>
                  <p className={styles.stepHint}>Size: {selectedNewSize?.name || 'Not specified'}</p>
                  
                  <div className={styles.productsGrid}>
                    {availableProducts.map((product) => (
                      <div
                        key={product.id}
                        className={`${styles.productCard} ${selectedNewProduct?.id === product.id ? styles.selected : ''}`}
                        onClick={() => handleProductSelect(product)}
                      >
                        {product.imageUrl && (
                          <img src={product.imageUrl} alt={product.name} className={styles.productImage} />
                        )}
                        <div className={styles.productInfo}>
                          <h4>{product.name}</h4>
                          {product.description && (
                            <p className={styles.productDescription}>{product.description.substring(0, 60)}...</p>
                          )}
                          <div className={styles.productPrice}>
                            ₹{calculateDiscountedDesignPrice(product).toFixed(2)}
                            {product.priceType === 'PER_SQFT' || product.priceType === 'PER_SQ_FT' || product.price_type === 'per_sqft' || product.price_type === 'PER_SQ_FT' 
                              ? '/sqft' 
                              : '/unit'}
                          </div>
                        </div>
                        {selectedNewProduct?.id === product.id && (
                          <div className={styles.selectedBadge}>✓</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {selectedNewProduct && (
                    <div className={styles.quantitySection}>
                      <label>Quantity:</label>
                      <div className={styles.quantityControls}>
                        <button
                          className={styles.qtyBtn}
                          onClick={() => setNewProductQuantity(Math.max(1, newProductQuantity - 1))}
                        >
                          −
                        </button>
                        <input
                          type="number"
                          className={styles.qtyInput}
                          value={newProductQuantity}
                          onChange={(e) => setNewProductQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          min="1"
                        />
                        <button
                          className={styles.qtyBtn}
                          onClick={() => setNewProductQuantity(newProductQuantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className={styles.modalFooter}>
              {addModalStep > 1 && (
                <button 
                  className={styles.backBtn}
                  onClick={() => setAddModalStep(addModalStep - 1)}
                >
                  ← Back
                </button>
              )}
              {addModalStep === 5 && selectedNewProduct && (
                <button 
                  className={styles.addBtn}
                  onClick={handleAddProduct}
                  disabled={saving}
                >
                  {saving ? 'Adding...' : '+ Add Product'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractorEstimateEdit;
