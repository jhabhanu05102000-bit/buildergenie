import React, { useState } from "react";
import Image from "next/image";
import styles from "./FullInterior.module.css";
import ProgressBar from "@/components/ProgressBar/ProgressBar";

const PHASES = [
  {
    id: "ceiling",
    name: "Ceiling Work",
    designs: [
      {
        id: "pop",
        image: "/images/designs/ceiling/pop.jpg",
        name: "POP Design",
      },
      {
        id: "false",
        image: "/images/designs/ceiling/false.jpg",
        name: "False Ceiling",
      },
      {
        id: "wooden",
        image: "/images/designs/ceiling/wooden.jpg",
        name: "Wooden Ceiling",
      },
    ],
  },
  {
    id: "flooring",
    name: "Flooring Work",
    designs: [
      {
        id: "marble",
        image: "/images/designs/flooring/marble.jpg",
        name: "Marble",
      },
      {
        id: "wooden",
        image: "/images/designs/flooring/wooden.jpg",
        name: "Wooden",
      },
      {
        id: "tiles",
        image: "/images/designs/flooring/tiles.jpg",
        name: "Tiles",
      },
    ],
  },
  {
    id: "painting",
    name: "Painting Work",
    designs: [
      {
        id: "regular",
        image: "/images/designs/painting/regular.jpg",
        name: "Regular Paint",
      },
      {
        id: "textured",
        image: "/images/designs/painting/textured.jpg",
        name: "Textured Paint",
      },
      {
        id: "wallpaper",
        image: "/images/designs/painting/wallpaper.jpg",
        name: "Wallpaper",
      },
    ],
  },
];

const FURNITURE_CATEGORIES = [
  { id: "new", name: "New Arrivals", icon: "/images/furniture/new.png" },
  { id: "sofas", name: "Sofas", icon: "/images/furniture/sofa.png" },
  { id: "beds", name: "Beds", icon: "/images/furniture/bed.png" },
  { id: "dining", name: "Dining", icon: "/images/furniture/dining.png" },
  {
    id: "wardrobes",
    name: "Wardrobes",
    icon: "/images/furniture/wardrobe.png",
  },
  {
    id: "shoe_racks",
    name: "Shoe Racks",
    icon: "/images/furniture/shoe-rack.png",
  },
  {
    id: "book_shelves",
    name: "Book Shelves",
    icon: "/images/furniture/bookshelf.png",
  },
  { id: "tv_units", name: "TV Units", icon: "/images/furniture/tv-unit.png" },
];

const ROOM_TYPES = {
  new: [
    {
      id: "trending_sofa",
      name: "Trending Sofa",
      image: "/images/types/trending-sofa.jpg",
      price: "₹39,999",
    },
    {
      id: "modern_bed",
      name: "Modern Bed",
      image: "/images/types/modern-bed.jpg",
      price: "₹45,999",
    },
    {
      id: "latest_dining",
      name: "Latest Dining",
      image: "/images/types/latest-dining.jpg",
      price: "₹35,999",
    },
  ],
  sofas: [
    {
      id: "l_shaped",
      name: "L-Shaped Sofa",
      image: "/images/types/l-shaped-sofa.jpg",
      price: "₹45,999",
    },
    {
      id: "three_seater",
      name: "3 Seater Sofa",
      image: "/images/types/3-seater.jpg",
      price: "₹35,999",
    },
    {
      id: "two_seater",
      name: "2 Seater Sofa",
      image: "/images/types/2-seater.jpg",
      price: "₹25,999",
    },
    {
      id: "single_seater",
      name: "Single Seater",
      image: "/images/types/single-seater.jpg",
      price: "₹15,999",
    },
  ],
  beds: [
    {
      id: "king_size",
      name: "King Size Bed",
      image: "/images/types/king-bed.jpg",
      price: "₹49,999",
    },
    {
      id: "queen_size",
      name: "Queen Size Bed",
      image: "/images/types/queen-bed.jpg",
      price: "₹39,999",
    },
    {
      id: "single_bed",
      name: "Single Bed",
      image: "/images/types/single-bed.jpg",
      price: "₹25,999",
    },
    {
      id: "bunk_bed",
      name: "Bunk Bed",
      image: "/images/types/bunk-bed.jpg",
      price: "₹55,999",
    },
  ],
  dining: [
    {
      id: "six_seater",
      name: "6 Seater Set",
      image: "/images/types/6-seater.jpg",
      price: "₹45,999",
    },
    {
      id: "four_seater",
      name: "4 Seater Set",
      image: "/images/types/4-seater.jpg",
      price: "₹35,999",
    },
    {
      id: "eight_seater",
      name: "8 Seater Set",
      image: "/images/types/8-seater.jpg",
      price: "₹55,999",
    },
  ],
  wardrobes: [
    {
      id: "sliding",
      name: "Sliding Wardrobe",
      image: "/images/types/sliding-wardrobe.jpg",
      price: "₹55,999",
    },
    {
      id: "hinged",
      name: "Hinged Wardrobe",
      image: "/images/types/hinged-wardrobe.jpg",
      price: "₹45,999",
    },
    {
      id: "walk_in",
      name: "Walk-in Closet",
      image: "/images/types/walk-in-closet.jpg",
      price: "₹75,999",
    },
  ],
  shoe_racks: [
    {
      id: "wall_mounted",
      name: "Wall Mounted",
      image: "/images/types/wall-shoe-rack.jpg",
      price: "₹8,999",
    },
    {
      id: "standing",
      name: "Standing Rack",
      image: "/images/types/standing-shoe-rack.jpg",
      price: "₹12,999",
    },
    {
      id: "wooden",
      name: "Wooden Rack",
      image: "/images/types/wooden-shoe-rack.jpg",
      price: "₹15,999",
    },
  ],
  book_shelves: [
    {
      id: "ladder",
      name: "Ladder Shelf",
      image: "/images/types/ladder-shelf.jpg",
      price: "₹12,999",
    },
    {
      id: "wall_shelf",
      name: "Wall Shelf",
      image: "/images/types/wall-shelf.jpg",
      price: "₹9,999",
    },
    {
      id: "corner",
      name: "Corner Shelf",
      image: "/images/types/corner-shelf.jpg",
      price: "₹14,999",
    },
  ],
  tv_units: [
    {
      id: "modern",
      name: "Modern TV Unit",
      image: "/images/types/modern-tv-unit.jpg",
      price: "₹25,999",
    },
    {
      id: "wall_mounted",
      name: "Wall Mounted",
      image: "/images/types/wall-tv-unit.jpg",
      price: "₹19,999",
    },
    {
      id: "entertainment",
      name: "Entertainment Unit",
      image: "/images/types/entertainment-unit.jpg",
      price: "₹35,999",
    },
  ],
};

const FullInterior = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [rooms, setRooms] = useState([
    {
      id: 1,
      name: "Living Room",
      size: "medium",
      type: "",
      area: "",
      areaUnit: "sqft", // Default to sq ft
      selectedPhase: "ceiling",
      selectedDesigns: [],
      isEditing: false,
    },
  ]);

  const [selectedRoom, setSelectedRoom] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("new");
  const [selectedTypes, setSelectedTypes] = useState({});

  const steps = ["Room Details", "Design Selection", "Review", "Payment"];

  // Convert area to square feet based on selected unit
  const convertToSqFt = (value, unit) => {
    if (!value || isNaN(value)) return 0;
    const numValue = parseFloat(value);
    return unit === "sqyard" ? numValue * 9 : numValue; // 1 sq yard = 9 sq ft
  };

  // Get display unit text
  const getUnitDisplay = (unit) => {
    return unit === "sqyard" ? "sq yard (gaj)" : "sq ft";
  };

  const handleStepClick = (step) => {
    if (step <= currentStep + 1) {
      setCurrentStep(step);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleAddRoom = () => {
    setRooms([
      ...rooms,
      {
        id: rooms.length + 1,
        name: `Room ${rooms.length + 1}`,
        size: "",
        type: "",
        area: "",
        areaUnit: "sqft", // Default to sq ft
        selectedPhase: "ceiling",
        selectedDesigns: [],
        isEditing: false,
      },
    ]);
  };

  const handleEditRoomName = (roomId) => {
    setRooms(
      rooms.map((room) =>
        room.id === roomId ? { ...room, isEditing: true } : room
      )
    );
  };

  const handleSaveRoomName = (roomId, newName) => {
    setRooms(
      rooms.map((room) =>
        room.id === roomId ? { ...room, name: newName, isEditing: false } : room
      )
    );
  };

  const handleSizeChange = (roomId, size) => {
    setRooms(
      rooms.map((room) => (room.id === roomId ? { ...room, size } : room))
    );
  };

  const handleTypeChange = (roomId, typeId) => {
    setSelectedTypes((prev) => ({
      ...prev,
      [roomId]: typeId,
    }));
    setRooms(
      rooms.map((room) =>
        room.id === roomId ? { ...room, type: typeId } : room
      )
    );
  };

  const handleAddDesign = (roomId, design) => {
    setRooms(
      rooms.map((room) =>
        room.id === roomId
          ? { ...room, designs: [...room.designs, design] }
          : room
      )
    );
  };

  const handleAreaChange = (roomId, area) => {
    setRooms(
      rooms.map((room) => (room.id === roomId ? { ...room, area } : room))
    );
  };

  const handleAreaUnitChange = (roomId, areaUnit) => {
    setRooms(
      rooms.map((room) => (room.id === roomId ? { ...room, areaUnit } : room))
    );
  };

  const handlePhaseChange = (roomId, phase) => {
    setRooms(
      rooms.map((room) =>
        room.id === roomId ? { ...room, selectedPhase: phase } : room
      )
    );
  };

  const handleDesignSelect = (roomId, designId) => {
    setRooms(
      rooms.map((room) => {
        if (room.id === roomId) {
          const designs = room.selectedDesigns.includes(designId)
            ? room.selectedDesigns.filter((d) => d !== designId)
            : [...room.selectedDesigns, designId];
          return { ...room, selectedDesigns: designs };
        }
        return room;
      })
    );
  };

  const calculateTotal = () => {
    let total = 0;
    rooms.forEach((room) => {
      if (room.designs.length > 0) {
        total += 12999; // Base price per design
      }
    });
    return total;
  };

  return (
    <div className={styles.wizardWrapper}>
      <div className={styles.progressContainer}>
        <ProgressBar
          steps={steps}
          currentStep={currentStep}
          onStepClick={handleStepClick}
        />
      </div>

      <div className={styles.stepContent}>
        {currentStep === 0 && (
          <div className={styles.roomsContainer}>
            {rooms.map((room, index) => (
              <div
                key={room.id}
                className={`${styles.roomCard} ${
                  selectedRoom === index ? styles.selectedRoom : ""
                }`}
                onClick={() => setSelectedRoom(index)}
              >
                <div className={styles.roomHeader}>
                  {room.isEditing ? (
                    <input
                      type="text"
                      value={room.name}
                      className={styles.roomNameInput}
                      onChange={(e) =>
                        handleSaveRoomName(room.id, e.target.value)
                      }
                      onBlur={() => handleSaveRoomName(room.id, room.name)}
                      autoFocus
                    />
                  ) : (
                    <h3 className={styles.roomTitle}>
                      {room.name}
                      <button
                        className={styles.editNameButton}
                        onClick={() => handleEditRoomName(room.id)}
                      >
                        ✎
                      </button>
                    </h3>
                  )}
                </div>

                <div className={styles.roomFields}>
                  <div className={styles.phaseCard}>
                    <h3 className={styles.phaseTitle}>
                      {PHASES.find((p) => p.id === room.selectedPhase)?.name ||
                        "Phase"}
                      <button className={styles.skipButton}>SKIP</button>
                    </h3>

                    <div className={styles.phaseFields}>
                      <div className={styles.fieldGroup}>
                        <label>Area</label>
                        <div className={styles.areaInputGroup}>
                          <input
                            type="number"
                            value={room.area}
                            onChange={(e) =>
                              handleAreaChange(room.id, e.target.value)
                            }
                            className={styles.areaInput}
                            placeholder={`Enter area in ${getUnitDisplay(room.areaUnit)}`}
                          />
                          <select
                            value={room.areaUnit}
                            onChange={(e) =>
                              handleAreaUnitChange(room.id, e.target.value)
                            }
                            className={styles.unitSelect}
                          >
                            <option value="sqft">Sq Ft</option>
                            <option value="sqyard">Sq Yard (Gaj)</option>
                          </select>
                        </div>

                      </div>

                      <div className={styles.fieldGroup}>
                        <label>Select Designs</label>
                        <div className={styles.designGrid}>
                          {PHASES.find(
                            (p) => p.id === room.selectedPhase
                          )?.designs.map((design) => (
                            <div
                              key={design.id}
                              className={`${styles.designItem} ${
                                room.selectedDesigns.includes(design.id)
                                  ? styles.selectedDesign
                                  : ""
                              }`}
                              onClick={() =>
                                handleDesignSelect(room.id, design.id)
                              }
                            >
                              <div className={styles.designImage}>
                                <Image
                                  src={design.image}
                                  alt={design.name}
                                  width={80}
                                  height={80}
                                  className={styles.designThumb}
                                />
                              </div>
                              <span className={styles.designName}>
                                {design.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <button className={styles.saveButton}>SAVE</button>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label>Size</label>
                    <select
                      value={room.size}
                      onChange={(e) =>
                        handleSizeChange(room.id, e.target.value)
                      }
                      className={styles.sizeSelect}
                    >
                      <option value="">Select Size</option>
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label>Type</label>
                    <div className={styles.furnitureCategories}>
                      {FURNITURE_CATEGORIES.map((category) => (
                        <div
                          key={category.id}
                          className={`${styles.categoryItem} ${
                            selectedCategory === category.id
                              ? styles.selectedCategory
                              : ""
                          }`}
                          onClick={() => setSelectedCategory(category.id)}
                        >
                          <div className={styles.categoryIcon}>
                            <Image
                              src={category.icon}
                              alt={category.name}
                              width={32}
                              height={32}
                            />
                          </div>
                          <span>{category.name}</span>
                        </div>
                      ))}
                    </div>

                    <div className={styles.typeSlider}>
                      {ROOM_TYPES[selectedCategory]?.map((type) => (
                        <div
                          key={type.id}
                          className={`${styles.typeOption} ${
                            selectedTypes[room.id] === type.id
                              ? styles.selectedType
                              : ""
                          }`}
                          onClick={() => handleTypeChange(room.id, type.id)}
                        >
                          <div className={styles.typeImageContainer}>
                            <Image
                              src={type.image}
                              alt={type.name}
                              width={200}
                              height={150}
                              className={styles.typeImage}
                            />
                          </div>
                          <div className={styles.typeInfo}>
                            <span className={styles.typeName}>{type.name}</span>
                            <span className={styles.typePrice}>
                              {type.price}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button className={styles.addRoomButton} onClick={handleAddRoom}>
              + Add More Rooms
            </button>
          </div>
        )}

        {currentStep === 1 && (
          <div className={styles.designStep}>
            <h2 className={styles.stepTitle}>Select Designs</h2>
            {rooms.map((room) => (
              <div key={room.id} className={styles.roomDesignSection}>
                <h3 className={styles.roomDesignTitle}>{room.name}</h3>
                <div className={styles.designCards}>
                  <div className={styles.designCard}>
                    <div className={styles.designImageContainer}>
                      <Image
                        src="/images/design1.jpg"
                        alt="Design 1"
                        width={200}
                        height={150}
                        className={styles.designImage}
                      />
                    </div>
                    <div className={styles.designInfo}>
                      <h5>Walls painting</h5>
                      <p>From ₹ 12,999</p>
                      <button
                        onClick={() => handleAddDesign(room.id, "design1")}
                        className={styles.addDesignButton}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  {/* Add more design cards here */}
                </div>
              </div>
            ))}
          </div>
        )}

        {currentStep === 2 && (
          <div className={styles.reviewStep}>
            <h2 className={styles.stepTitle}>Review Your Selections</h2>
            {rooms.map((room) => (
              <div key={room.id} className={styles.reviewCard}>
                <h3 className={styles.reviewRoomTitle}>{room.name}</h3>
                <div className={styles.reviewDetails}>
                  <div className={styles.reviewItem}>
                    <span className={styles.reviewLabel}>Size:</span>
                    <span className={styles.reviewValue}>{room.size}</span>
                  </div>
                  <div className={styles.reviewItem}>
                    <span className={styles.reviewLabel}>Type:</span>
                    <span className={styles.reviewValue}>{room.type}</span>
                  </div>
                  <div className={styles.reviewItem}>
                    <span className={styles.reviewLabel}>Designs:</span>
                    <span className={styles.reviewValue}>
                      {room.designs.length} selected
                    </span>
                  </div>
                </div>
              </div>
            ))}
            <div className={styles.totalSection}>
              <h3 className={styles.totalTitle}>Total Amount</h3>
              <p className={styles.totalAmount}>₹ {calculateTotal()}</p>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className={styles.paymentStep}>
            <h2 className={styles.stepTitle}>Payment</h2>
            <div className={styles.paymentCard}>
              <div className={styles.paymentMethod}>
                <h3>Select Payment Method</h3>
                <div className={styles.paymentOptions}>
                  <button className={styles.paymentButton}>Credit Card</button>
                  <button className={styles.paymentButton}>Debit Card</button>
                  <button className={styles.paymentButton}>UPI</button>
                  <button className={styles.paymentButton}>Net Banking</button>
                </div>
              </div>
              <div className={styles.paymentSummary}>
                <h3>Payment Summary</h3>
                <div className={styles.summaryItem}>
                  <span>Subtotal</span>
                  <span>₹ {calculateTotal()}</span>
                </div>
                <div className={styles.summaryItem}>
                  <span>GST (18%)</span>
                  <span>₹ {(calculateTotal() * 0.18).toFixed(2)}</span>
                </div>
                <div className={styles.summaryTotal}>
                  <span>Total</span>
                  <span>₹ {(calculateTotal() * 1.18).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={styles.navigationButtons}>
          <button
            className={styles.prevButton}
            onClick={handlePrev}
            disabled={currentStep === 0}
          >
            Previous
          </button>
          <button
            className={styles.nextButton}
            onClick={handleNext}
            disabled={currentStep === steps.length - 1}
          >
            {currentStep === steps.length - 2 ? "Proceed to Payment" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FullInterior;
