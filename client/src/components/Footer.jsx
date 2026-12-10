import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-6 mt-auto border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center text-sm">
        <p className="font-semibold text-white">PERN LMS — Group 2 (NUML BSCS)</p>
        <p className="mt-2 sm:mt-0 text-gray-400">
          © {new Date().getFullYear()} All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
