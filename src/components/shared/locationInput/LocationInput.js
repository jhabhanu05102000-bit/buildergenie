import { useState, useEffect, useRef } from "react";
import styles from "./LocationInput.module.css";
import { MdLocationOnIcon } from "../icons/Icons";

const LocationInput = ({ onLocationChange, variant = "full" }) => {
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const debounceTimeoutRef = useRef(null);
  const wrapperRef = useRef(null);

  // Auto-fetch user's current location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      console.error("Geolocation is not supported by this browser.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const address = data.display_name || `${latitude}, ${longitude}`;
          setLocation(address);
          if (onLocationChange) {
            onLocationChange(address);
          }
        } catch (error) {
          console.error("Error fetching location details:", error);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error getting current position:", error);
        setLoading(false);
      }
    );
  }, [onLocationChange]);

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
        if (variant === "icon") {
          setIsExpanded(false);
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [variant]);

  // Fetch suggestions based on user input
  const fetchSuggestions = async (query) => {
    if (!query) {
      setSuggestions([]);
      return;
    }
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          query
        )}`
      );
      const data = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    setLocation(newValue);
    if (onLocationChange) onLocationChange(newValue);

    // Debounce suggestion fetching
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(newValue);
      setShowSuggestions(true);
    }, 500);
  };

  const handleSuggestionClick = (suggestion) => {
    const address = suggestion.display_name;
    setLocation(address);
    if (onLocationChange) onLocationChange(address);
    setSuggestions([]);
    setShowSuggestions(false);
    if (variant === "icon") {
      setIsExpanded(false);
    }
  };

  const handleFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const toggleExpand = () => {
    if (variant === "icon") {
      setIsExpanded(!isExpanded);
    }
  };

  return (
    <div
      ref={wrapperRef}
      className={`
        ${styles.locationWrapper} 
        ${variant === "icon" ? styles.iconVariant : styles.fullVariant} 
        ${isExpanded ? styles.expanded : ""}
        ${showSuggestions && suggestions.length > 0 ? styles.showingSuggestions : ""}
      `}
    >
      <div className={styles.iconContainer} onClick={toggleExpand}>
        <MdLocationOnIcon className={styles.locationIcon} />
        {variant === "icon" && !isExpanded && location && (
          <span className={styles.locationTextBrief}>
            {location.split(',')[0]}
          </span>
        )}
      </div>

      {(variant === "full" || isExpanded) && (
        <div className={styles.inputContainer}>
          <input
            type="text"
            placeholder={loading ? "Fetching Location" : "Enter location"}
            className={styles.locationInput}
            value={location}
            onChange={handleInputChange}
            onFocus={handleFocus}
            autoFocus={isExpanded}
          />
          {showSuggestions && suggestions.length > 0 && (
            <ul className={styles.suggestionsList}>
              {suggestions.map((suggestion) => (
                <li
                  key={suggestion.place_id}
                  className={styles.suggestionItem}
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion.display_name}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationInput;
