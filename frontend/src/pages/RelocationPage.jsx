import React, { useState } from 'react';
import { RotateCcw, ArrowRight, MapPin, Shield, AlertTriangle } from 'lucide-react';

const RelocationPage = () => {
  const [selectedObject, setSelectedObject] = useState('fire_extinguisher');

  const criticalObjects = [
    { id: 'fire_extinguisher', name: 'Fire Extinguisher', priority: 'Critical' },
    { id: 'oxygen_tank', name: 'Oxygen Tank', priority: 'Critical' },
    { id: 'emergency_kit', name: 'Emergency Kit', priority: 'High' },
    { id: 'communication_device', name: 'Communication Device', priority: 'High' }
  ];

  const relocationSuggestions = {
    fire_extinguisher: {
      currentZone: 'Storage Bay Alpha',
      recommendedZone: 'Central Corridor',
      reason: 'Better accessibility during emergencies',
      steps: [
        'Secure area and announce relocation',
        'Check expiration date and pressure',
        'Transport using anti-gravity cart',
        'Mount in designated wall bracket',
        'Update safety documentation'
      ]
    },
    oxygen_tank: {
      currentZone: 'Engine Bay',
      recommendedZone: 'Life Support Room',
      reason: 'Reduced fire risk and better ventilation',
      steps: [
        'Shut down engine systems',
        'Check tank integrity and seals',
        'Use specialized transport cradle',
        'Connect to life support manifold',
        'Test all connections and alarms'
      ]
    }
  };

  const suggestion = relocationSuggestions[selectedObject];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🔄 Relocation Assistant
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Get intelligent suggestions for relocating critical safety equipment
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Critical Objects</h2>
            <div className="space-y-3">
              {criticalObjects.map((obj) => (
                <button
                  key={obj.id}
                  onClick={() => setSelectedObject(obj.id)}
                  className={`w-full p-4 rounded-lg border-2 transition-colors text-left ${
                    selectedObject === obj.id
                      ? 'border-space-500 bg-space-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{obj.name}</div>
                      <div className="text-sm text-gray-600">Priority: {obj.priority}</div>
                    </div>
                    <Shield className="h-5 w-5 text-space-600" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Relocation Suggestion</h2>
            {suggestion ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-yellow-600" />
                    <span className="font-medium">Current: {suggestion.currentZone}</span>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Recommended: {suggestion.recommendedZone}</span>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <div className="font-medium text-blue-800">Reason</div>
                      <div className="text-blue-700">{suggestion.reason}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Relocation Steps</h3>
                  <div className="space-y-2">
                    {suggestion.steps.map((step, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-6 h-6 bg-space-600 text-white rounded-full flex items-center justify-center text-sm">
                          {index + 1}
                        </div>
                        <span className="text-gray-700">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No relocation data available for this object
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelocationPage;