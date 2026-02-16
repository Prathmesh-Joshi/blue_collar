// components/common/Footer.jsx
import React, { useState } from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTwitter } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-gray-200 text-gray-900 px-6 py-10">
      <div className="max-w-7xl mx-auto">
        {/* Logo */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-black">BlueCollarConnect</h2>
        </div>

        {/* Footer Sections */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          {/* Company */}
          <div>
            <h3 className="font-semibold text-black mb-3">Company</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:underline">About Us</a></li>
              <li><a href="#" className="hover:underline">Careers</a></li>
              <li><a href="#" className="hover:underline">Blog</a></li>
              <li><a href="#" className="hover:underline">Contact</a></li>
            </ul>
          </div>

          {/* For Customers */}
          <div>
            <h3 className="font-semibold text-black mb-3">For Customers</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:underline">Post a Job</a></li>
              <li><a href="#" className="hover:underline">Search Services</a></li>
              <li><a href="#" className="hover:underline">Help Center</a></li>
            </ul>
          </div>

          {/* For Professionals */}
          <div>
            <h3 className="font-semibold text-black mb-3">For Professionals</h3>
            <ul className="space-y-2">
              <li><a href="#" className="hover:underline">Register as Worker</a></li>
              <li><a href="#" className="hover:underline">How it Works</a></li>
              <li><a href="#" className="hover:underline">Guidelines</a></li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="font-semibold text-black mb-3">Follow Us</h3>
            <div className="flex space-x-4 text-lg">
              <a href="#" className="hover:text-black"><FaFacebookF /></a>
              <a href="#" className="hover:text-black"><FaTwitter /></a>
              <a href="#" className="hover:text-black"><FaInstagram /></a>
              <a href="#" className="hover:text-black"><FaLinkedinIn /></a>
            </div>
          </div>
        </div>

        {/* Divider & Copyright */}
        <div className="border-t border-gray-700 mt-10 pt-4 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} BlueCollarConnect. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
