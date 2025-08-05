import React from 'react';
import { Satellite } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Satellite className="h-6 w-6 text-space-400" />
            <span className="text-lg font-semibold">Space Station AI</span>
          </div>
          <div className="text-center md:text-right">
            <p className="text-gray-400">
              © 2024 Space Station Maintenance Assistant
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Powered by YOLOv8 & FastAPI
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;