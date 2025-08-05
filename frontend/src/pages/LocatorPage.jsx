import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Search, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Loader,
  Star,
  Info,
  ChevronDown
} from 'lucide-react';
import { apiService, handleApiError } from '../config/api';

const LocatorPage = () => {
  const [selectedObject, setSelectedObject] = useState('');
  const [supportedObjects, setSupportedObjects] = useState([]);
  const [safeZones, setSafeZones] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingObjects, setLoadingObjects] = useState(true);

  useEffect(() => {
    loadSupportedObjects();
  }, []);

  const loadSupportedObjects = async () => {
    try {
      const response = await apiService.getSupportedObjects();
      setSupportedObjects(response.data.supported_objects || []);
    } catch (err) {
      console.error('Failed to load supported objects:', err);
      // Fallback to default objects
      setSupportedObjects([
        'fire_extinguisher',
        'oxygen_tank',
        'electrical_panel',
        'fuel_cell',
        'communication_device',
        'emergency_kit'
      ]);
    } finally {
      setLoadingObjects(false);
    }
  };

  const findSafeZones = async () => {
    if (!selectedObject) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.getSafeZones(selectedObject);
      setSafeZones(response.data);
    } catch (err) {
      const errorMessage = handleApiError(err, 'Failed to find safe zones');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatObjectName = (objectName) => {
    return objectName
      .replace(/_/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const getRiskColor = (riskScore) => {
    if (riskScore >= 0.7) return 'text-red-600';
    if (riskScore >= 0.4) return 'text-orange-600';
    if (riskScore >= 0.2) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getRiskBadge = (riskScore) => {
    if (riskScore >= 0.7) return 'bg-red-100 text-red-800';
    if (riskScore >= 0.4) return 'bg-orange-100 text-orange-800';
    if (riskScore >= 0.2) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const getSafetyRatingStars = (rating) => {
    const stars = Math.round(rating * 5);
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < stars ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            📍 Zone Locator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find safe zones for specific objects based on risk assessments and safety requirements
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Object Selection */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                🎯 Select Object Type
              </h2>
              
              {loadingObjects ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="h-6 w-6 animate-spin text-space-600" />
                  <span className="ml-2 text-gray-600">Loading objects...</span>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <select
                      value={selectedObject}
                      onChange={(e) => setSelectedObject(e.target.value)}
                      className="input-field pr-10 appearance-none"
                    >
                      <option value="">Choose an object type</option>
                      {supportedObjects.map((obj) => (
                        <option key={obj} value={obj}>
                          {formatObjectName(obj)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-3 h-5 w-5 text-gray-400 pointer-events-none" />
                  </div>

                  <button
                    onClick={findSafeZones}
                    disabled={!selectedObject || loading}
                    className="w-full mt-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Finding Zones...</span>
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5" />
                        <span>Find Safe Zones</span>
                      </>
                    )}
                  </button>
                </>
              )}

              {/* Object Info */}
              {selectedObject && (
                <div className="mt-6 p-4 bg-space-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Info className="h-5 w-5 text-space-600" />
                    <span className="font-medium text-space-800">
                      {formatObjectName(selectedObject)}
                    </span>
                  </div>
                  <p className="text-sm text-space-700">
                    Searching for optimal placement zones based on safety requirements 
                    and risk assessments for this object type.
                  </p>
                </div>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-red-400 mr-3 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-red-800">
                        Search Failed
                      </h3>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-2">
            {safeZones ? (
              <div className="space-y-6">
                {/* Summary */}
                <div className="card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">
                      Safe Zones for {safeZones.object_type}
                    </h2>
                    <div className="text-sm text-gray-600">
                      {safeZones.total_safe_zones} zones found
                    </div>
                  </div>
                </div>

                {/* Safe Zones List */}
                {safeZones.safe_zones && safeZones.safe_zones.length > 0 ? (
                  <div className="space-y-4">
                    {safeZones.safe_zones.map((zone, index) => (
                      <div key={index} className="card hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="flex-shrink-0">
                              <MapPin className="h-6 w-6 text-space-600" />
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {zone.zone}
                              </h3>
                              <div className="flex items-center space-x-2 mt-1">
                                <div className="flex items-center">
                                  {getSafetyRatingStars(zone.safety_rating)}
                                </div>
                                <span className="text-sm text-gray-600">
                                  Safety Rating: {zone.safety_rating}/1.0
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-medium ${getRiskBadge(zone.risk_score)}`}>
                            Risk: {(zone.risk_score * 100).toFixed(0)}%
                          </div>
                        </div>

                        {/* Zone Details */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">
                              Risk Assessment
                            </h4>
                            <div className={`text-2xl font-bold ${getRiskColor(zone.risk_score)}`}>
                              {(zone.risk_score * 100).toFixed(0)}%
                            </div>
                            <div className="text-xs text-gray-500">Risk Score</div>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">
                              Safety Features
                            </h4>
                            <div className="space-y-1">
                              {zone.reasons?.map((reason, idx) => (
                                <div key={idx} className="flex items-center text-xs text-gray-600">
                                  <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                                  <span>{reason}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card text-center py-8">
                    <AlertTriangle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">
                      No Safe Zones Found
                    </h3>
                    <p className="text-sm text-gray-500">
                      No zones meet the safety requirements for this object type.
                    </p>
                  </div>
                )}

                {/* Recommendations */}
                {safeZones.recommendations && safeZones.recommendations.length > 0 && (
                  <div className="card">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      💡 Placement Recommendations
                    </h3>
                    <div className="space-y-3">
                      {safeZones.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                          <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                          <span className="text-sm text-blue-800">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="card text-center py-12">
                <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-500 mb-2">
                  Select an Object Type
                </h3>
                <p className="text-sm text-gray-400">
                  Choose an object from the dropdown to find optimal placement zones
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocatorPage;