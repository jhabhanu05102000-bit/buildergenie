"use client";

import React, { createContext, useState, useContext, useEffect } from "react";

const ServiceContext = createContext();

export function ServiceProvider({ children }) {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookings, setBookings] = useState([]);

  // New states for feedback
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch services from backend on mount
  useEffect(() => {
    setLoading(true);
    fetch("/api/services", { method: "GET" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.services)) {
          setServices(data.services);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to fetch services");
        setLoading(false);
      });
  }, []);

  // Helper to clear messages
  const clearMessages = () => {
    setTimeout(() => {
      setError("");
      setSuccess("");
    }, 2500);
  };

  // Add service via API
  const addService = async (service) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });
      const data = await res.json();
      if (res.ok && data.service) {
        setServices((prev) => [...prev, data.service]);
        setSuccess("Service added successfully!");
      } else {
        setError(data.error || "Failed to add service");
      }
    } catch (err) {
      setError("Failed to add service");
    }
    setLoading(false);
    clearMessages();
  };

  // Update service via API
  const updateService = async (updatedService) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedService),
      });
      const data = await res.json();
      if (res.ok && data.service) {
        setServices((prev) =>
          prev.map((service) =>
            service.id === data.service.id ? data.service : service
          )
        );
        setSuccess("Service updated successfully!");
      } else {
        setError(data.error || "Failed to update service");
      }
    } catch (err) {
      setError("Failed to update service");
    }
    setLoading(false);
    clearMessages();
  };

  // Delete service via API
  const deleteService = async (serviceId) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: serviceId }),
      });
      if (res.ok) {
        setServices((prev) => prev.filter((service) => service.id !== serviceId));
        setSuccess("Service deleted successfully!");
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete service");
      }
    } catch (err) {
      setError("Failed to delete service");
    }
    setLoading(false);
    clearMessages();
  };

  const addProvider = (provider) => {
    setProviders([...providers, { ...provider, id: Date.now() }]);
  };

  const updateProvider = (updatedProvider) => {
    setProviders(
      providers.map((provider) =>
        provider.id === updatedProvider.id ? updatedProvider : provider
      )
    );
  };

  const addCategory = (category) => {
    setCategories([...categories, { ...category, id: Date.now() }]);
  };

  const addBooking = (booking) => {
    setBookings([...bookings, { ...booking, id: Date.now() }]);
  };

  const value = {
    services,
    providers,
    categories,
    bookings,
    addService,
    updateService,
    deleteService,
    addProvider,
    updateProvider,
    addCategory,
    addBooking,
    loading,
    error,
    success,
  };

  return (
    <ServiceContext.Provider value={value}>{children}</ServiceContext.Provider>
  );
}

export function useService() {
  const context = useContext(ServiceContext);
  if (!context) {
    // throw new Error("useService must be used within a ServiceProvider");
  }
  return context;
}
