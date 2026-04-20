"use client";
import FullInterior from "@/components/sections/fullInterior/FullInterior";
import Footer from "@/components/shared/footer/Footer";
import Navbar from "@/components/shared/navbar/Navbar";
import React from "react";

const page = () => {
  return (
    <div>
      <Navbar />
      <FullInterior />
      <Footer />
    </div>
  );
};

export default page;
