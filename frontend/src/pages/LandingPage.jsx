import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Satellite, 
  Shield, 
  MapPin, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Loader,
  ArrowRight
} from 'lucide-react';
import { checkBackendHealth } from '../config/api';

const LandingPage = () => {
  const [backendStatus, setBackendStatus] = useState({ 
    isHealthy: null, 
    message: '', 
    loading: true 
  });

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    setBackendStatus({ ...backendStatus, loading: true });
    try {
      const health = await checkBackendHealth();
      setBackendStatus({
        isHealthy: health.isHealthy,
        message: health.message,
        loading: false
      });
    } catch (error) {
      setBackendStatus({
        isHealthy: false,
        message: 'Failed to connect to backend',
        loading: false
      });
    }
  };

  const services = [
    {
      title: 'Risk Assessment',
      description: 'Upload images for AI-powered object detection and fire risk analysis',
      icon: Shield,
      link: '/risk',
      color: 'bg-red-500',
      features: ['YOLOv8 Object Detection', 'Fire Risk Scoring', 'Safety Recommendations']
    },
    {
      title: 'Zone Locator',
      description: 'Find safe zones for specific objects based on risk assessments',
      icon: MapPin,
      link: '/locator',
      color: 'bg-blue-500',
      features: ['Safe Zone Mapping', 'Risk-Based Filtering', 'Compliance Checks']
    },
    {
      title: 'Relocation Assistant',
      description: 'Get relocation suggestions for critical safety equipment',
      icon: RotateCcw,
      link: '/relocation',
      color: 'bg-green-500',
      features: ['Smart Suggestions', 'Safety Protocols', 'Optimal Placement']
    }
  ];

  const statusIcon = () => {
    if (backendStatus.loading) {
      return <Loader className="h-5 w-5 animate-spin text-yellow-500" />;
    }
    return backendStatus.isHealthy ? (
      <CheckCircle className="h-5 w-5 text-green-500" />
    ) : (
      <XCircle className="h-5 w-5 text-red-500" />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-space-50 to-space-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <Satellite className="h-20 w-20 text-space-600 animate-pulse-slow" />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Space Station
              <span className="text-space-600"> AI Assistant</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Advanced maintenance assistant powered by YOLOv8 object detection 
              for space station safety and risk assessment 🚀
            </p>

            {/* Backend Status */}
            <div className="inline-flex items-center space-x-2 mb-8 px-4 py-2 rounded-full bg-white shadow-md">
              {statusIcon()}
              <span className={`text-sm font-medium ${
                backendStatus.loading 
                  ? 'text-yellow-600' 
                  : backendStatus.isHealthy 
                    ? 'text-green-600' 
                    : 'text-red-600'
              }`}>
                {backendStatus.loading 
                  ? 'Checking backend...' 
                  : backendStatus.message
                }
              </span>
              {!backendStatus.loading && !backendStatus.isHealthy && (
                <button 
                  onClick={checkHealth}
                  className="text-xs text-space-600 hover:text-space-700 underline ml-2"
                >
                  Retry
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/risk" 
                className="btn-primary inline-flex items-center space-x-2"
              >
                <Shield className="h-5 w-5" />
                <span>Start Risk Assessment</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link 
                to="/locator" 
                className="btn-secondary inline-flex items-center space-x-2"
              >
                <MapPin className="h-5 w-5" />
                <span>Find Safe Zones</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            AI-Powered Services
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Comprehensive maintenance assistance using advanced computer vision and machine learning
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Link 
              key={index}
              to={service.link}
              className="group card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <div className="flex items-center mb-4">
                <div className={`p-3 rounded-lg ${service.color} text-white mr-4`}>
                  <service.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 group-hover:text-space-600 transition-colors">
                  {service.title}
                </h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                {service.description}
              </p>
              
              <div className="space-y-2">
                {service.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center text-sm text-gray-500">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              
              <div className="flex items-center text-space-600 mt-4 group-hover:text-space-700 transition-colors">
                <span className="text-sm font-medium">Learn more</span>
                <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose Our AI Assistant?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: '🤖', title: 'AI-Powered', desc: 'Advanced YOLOv8 model for accurate detection' },
              { icon: '⚡', title: 'Real-time', desc: 'Instant analysis and recommendations' },
              { icon: '🛡️', title: 'Safety First', desc: 'Comprehensive risk assessment protocols' },
              { icon: '🚀', title: 'Space Ready', desc: 'Designed for space station environments' }
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Warning Section */}
      {!backendStatus.isHealthy && !backendStatus.loading && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mx-4 mb-8">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-yellow-400 mr-3 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">
                Backend Connection Issue
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                The backend API is not accessible. Please ensure the FastAPI server is running 
                and update the VITE_API_BASE_URL in your .env file with your Codespace URL.
              </p>
              <p className="text-xs text-yellow-600 mt-2 font-mono">
                Expected format: https://your-codespace-name-8000.app.github.dev
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;