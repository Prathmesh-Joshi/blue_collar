// components/dashboard/EmployerDashboard.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../common/Header";
import Footer from "../common/Footer";

import {
  dashboard_1, dashboard_2, dashboard_3, dashboard_4,
  cleaningImg, repairImg, salonImg, repairImg2, salonImg2, cleaningImg2,
  washroomImg,
  cleanupImg, waxingImg, manicureimg, haircolorImg,
  acImg, wmImg, fridgeImg, mwImg, gyserImg, tvImg,
  colorImg
} from "../../assets";


import { BiRightArrowAlt, BiLeftArrowAlt } from "react-icons/bi";
import {
  FaTools, FaSpa, FaBroom, FaPaintRoller, FaLock, FaTshirt, FaMale, FaShower,
} from "react-icons/fa";

const services = [
  { name: "Women's Salon & Spa", icon: <FaSpa size={24} />, target: "salon-section" },
  { name: "Men's Salon & Massage", icon: <FaMale size={24} />, route: "#" },
  { name: "AC & Appliance Repair", icon: <FaTools size={24} />, target: "appliance-section" },
  { name: "Cleaning & Pest Control", icon: <FaBroom size={24} />, target: "cleaning-section" },
  { name: "Electrician & Plumber", icon: <FaTshirt size={24} />, route: "#" },
  { name: "Water repairing", icon: <FaShower size={24} />, route: "#" },
  { name: "Lock Repair", icon: <FaLock size={24} />, route: "#" },
  { name: "Painting & Carpenter", icon: <FaPaintRoller size={24} />, target: "color-section" },
];

const popularCategories = [
  { type: "cleaning", img: cleaningImg },
  { type: "repair", img: repairImg },
  { type: "salon", img: salonImg },
  { type: "plumber" || "carpenter", img: repairImg2 },
  { type: "beauty", img: salonImg2 },
  { type: "plumbing", img: cleaningImg2 },
];

const EmployerDashboard = () => {
  const navigate = useNavigate();

  // --- Popular Categories slider state ---
  const [currentIndex, setCurrentIndex] = useState(0);
  const total = popularCategories.length;

  const handlePrev = () => {
    if (currentIndex === 0) return;
    setCurrentIndex((prev) => Math.max(prev - 3, 0));
  };

  const handleNext = () => {
    if (currentIndex + 3 >= total) return;
    setCurrentIndex((prev) => Math.min(prev + 3, total - 3));
  };

  const handleCategoryClick = (type) => {
    navigate(`/category/${type}`);
  };

  return (
    <>
      <Header />

      {/* Main Section */}
      <div className="min-h-screen bg-white text-black px-6 md:px-20 py-6">
        <h1 className="text-2xl md:text-3xl font-semibold mb-6">
          Home services at your
          <h1>doorstep</h1> 
        </h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Services Grid */}
          <div className="lg:w-1/2 bg-gray-50 p-6 rounded-2xl shadow-md">
            <h2 className="text-2xl font-semibold mb-6 text-gray-800">
              What are you looking for?
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              {services.map((service, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    document.getElementById(service.target)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="flex flex-col items-center gap-3 p-6 bg-white rounded-xl shadow-sm hover:shadow-xl transition-all transform hover:-translate-y-2 hover:scale-105 cursor-pointer text-center"
                >
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-primary text-2xl shadow-sm">
                    {service.icon}
                  </div>
                  <span className="text-base font-medium text-gray-700">{service.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Images Layout */}
          <div className="lg:w-1/2 grid grid-cols-2 gap-1">
            <div className="flex flex-col gap-1">
              <img src={dashboard_1} alt="Service 1" className="w-full h-100 object-cover rounded-tl-xl shadow" />
              <img src={dashboard_2} alt="Service 2" className="w-full h-72 object-cover rounded-bl-xl shadow" />
            </div>
            <div className="flex flex-col gap-1">
              <img src={dashboard_4} alt="Service 3" className="w-full h-64 object-cover rounded-tr-xl shadow" />
              <img src={dashboard_3} alt="Service 4" className="w-full h-108 object-cover rounded-br-xl shadow" />
            </div>
          </div>
        </div>
      </div>

      {/* Popular Categories */}
      <div className="px-4 sm:px-6 lg:px-20 py-10 bg-white">
        <h2 className="text-2xl font-semibold mb-6">Popular Categories</h2>

        <div className="relative flex items-center">
          {/* Left Arrow */}
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="mr-2 p-2 rounded-full bg-gray-100 hover:bg-gray-200 shadow disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Previous"
          >
            <BiLeftArrowAlt className="text-2xl" />
          </button>

          {/* Slider viewport */}
          <div className="overflow-hidden w-full">
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{
                width: `${total * (100 / 3)}%`, // each item is 1/3 of viewport
                transform: `translateX(-${(currentIndex / total) * 100}%)`,
              }}
            >
              {popularCategories.map((cat, index) => (
                <div key={index} className="w-1/3 px-2 sm:px-3">
                  <div
                    onClick={() => handleCategoryClick(cat.type)}
                    className="rounded-xl overflow-hidden border border-gray-200 shadow-md hover:shadow-xl transition-transform hover:scale-[1.02] cursor-pointer bg-white"
                  >
                    <img
                      src={cat.img}
                      alt={`Category ${cat.type}`}
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={handleNext}
            disabled={currentIndex + 3 >= total}
            className="ml-2 p-2 rounded-full bg-gray-100 hover:bg-gray-200 shadow disabled:opacity-40 disabled:cursor-not-allowed"
            aria-label="Next"
          >
            <BiRightArrowAlt className="text-2xl" />
          </button>
        </div>
      </div>

      {/* Promotional Section */}
      <Link
        to="/category/cleaning"
        className="block px-4 sm:px-6 lg:px-20 py-10"
        id="cleaning-section"
      >
        <div className="bg-blue-50 shadow-lg p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 rounded-xl transform transition duration-300 hover:scale-[1.02] hover:shadow-xl group cursor-pointer">
          <div className="md:w-1/2">
            <h2 className="text-3xl font-bold text-blue-900 mb-4">
              Make Your Home Sparkle ✨
            </h2>
            <p className="text-gray-700 text-lg mb-6">
              Book expert cleaning services now and enjoy a fresh, sanitized living space.
            </p>
            <button className="bg-black text-white px-5 py-2 rounded-full font-medium hover:bg-gray-800 transition">
              Explore Now
            </button>
          </div>

          <div className="md:w-1/2 overflow-hidden rounded-lg">
            <img
              src={washroomImg}
              alt="Cleaning Poster"
              className="w-full h-auto rounded-lg shadow transform transition duration-300 group-hover:scale-105"
            />
          </div>
        </div>
      </Link>
      
      {/* Home Appliances Service & Repair Section */}
<div id="appliance-section" className="mt-12 px-6 lg:px-20">
  <h2 className="text-2xl font-semibold mb-6">Home Appliances Service & Repair</h2>

  <div className="flex overflow-x-auto space-x-4 pb-4">
    {[
      { img: acImg, label: "AC Service", type: "AC Service" },
      { img: fridgeImg, label: "Fridge Repair", type: "Fridge Repair" },
      { img: wmImg, label: "Washing Machine", type: "Washing Machine" },
      { img: mwImg, label: "Microwave", type: "Microwave" },
      { img: gyserImg, label: "Geyser", type: "Geyser" },
      { img: tvImg, label: "TV Repair", type: "TV Repair" },
    ].map(({ img, label, type }, idx) => (
      <div
        key={idx}
        onClick={() => handleCategoryClick(type)}
        className="flex-shrink-0 w-53 bg-white rounded-xl shadow-md hover:shadow-lg transition-transform hover:scale-105 cursor-pointer overflow-hidden flex flex-col"
      >
        <img
          src={img}
          alt={label}
          className="w-full h-64 object-cover"
        />
        <div className="p-3 text-center">
          <span className="text-sm font-medium">{label}</span>
        </div>
      </div>
    ))}
  </div>
</div>


      {/* Salon for Women */}
<div id="salon-section" className="px-4 sm:px-6 lg:px-20 py-10 bg-white">
  <h2 className="text-2xl font-semibold mb-6">Salon for Women</h2>

  <div className="flex flex-wrap gap-4">
    {[
      { img: cleanupImg, label: "Cleanup", type: "Cleanup" },
      { img: waxingImg, label: "Waxing", type: "Waxing" },
      { img: manicureimg, label: "Manicure", type: "Manicure" },
      { img: haircolorImg, label: "Hair Color", type: "Hair Color" },
    ].map(({ img, label, type }, idx) => (
      <div
        key={idx}
        onClick={() => handleCategoryClick(type)}
        className="flex-1 min-w-[140px] max-w-[320px] bg-pink-50 rounded-xl shadow-md hover:shadow-lg transition-transform hover:scale-105 cursor-pointer overflow-hidden flex flex-col"
      >
        <img
          src={img}
          alt={label}
          className="w-full h-48 sm:h-56 md:h-92 object-cover"
        />
        <div className="text-center py-3 px-2">
          <h3 className="text-sm sm:text-base font-semibold text-gray-800">{label}</h3>
        </div>
      </div>
    ))}
  </div>
</div>



      {/* Promotional Section */}
      <Link
        to="/category/painting"
        className="block px-4 sm:px-6 lg:px-20 py-10"
        id="color-section"
      >
        <div className="bg-orange-200 shadow-lg p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 rounded-xl transform transition duration-300 hover:scale-[1.02] hover:shadow-xl group cursor-pointer">
          <div className="md:w-1/2">
            <h2 className="text-3xl font-bold text-blue-900 mb-4">
              Give your space the glow-up it deserves ✨
            </h2>
            <p className="text-gray-700 text-2xl mb-6">Home Painting</p>
            <button className="bg-black text-white px-5 py-2 rounded-full font-medium hover:bg-gray-800 transition">
              Explore Now
            </button>
          </div>

          <div className="md:w-1/2 overflow-hidden rounded-lg">
            <img
              src={colorImg}
              alt="Home Painting Poster"
              className="w-full h-auto rounded-lg shadow transform transition duration-300 group-hover:scale-105"
            />
          </div>
        </div>
      </Link>


      <Footer />
    </>
  );
};

export default EmployerDashboard;
