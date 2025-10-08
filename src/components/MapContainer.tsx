import { useState, useCallback, useRef, useEffect } from 'react';
import {
  GoogleMap,
  useJsApiLoader,
  Autocomplete,
  DrawingManager,
  Data as GoogleMapData
} from '@react-google-maps/api';
import { Loader2, Search, Trash2, Hand, Pen } from 'lucide-react';
import type { FeatureCollection } from 'geojson';

const libraries: ("drawing" | "places" | "geometry")[] = ["drawing", "places", "geometry"];

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 10.94,
  lng: 76.74
};

interface MapContainerProps {
  onAnalysisComplete: (data: AnalysisResult) => void;
}

interface AnalysisResult {
  suitableArea: number;
  suitableFeatures: FeatureCollection;
  rooftopArea: number;
  rooftopCount: number;
  openAreaSize: number;
  openAreaCount: number;
  totalAreaAnalyzed?: number;
  buildingsFound?: number;
  buildingArea?: number;
  suitableSlopeArea?: number;
  southFacingArea?: number;
}

interface BackendResponse {
  totalAreaAnalyzed: number;
  buildingsFound: number;
  analysis: {
    buildingArea: number;
    suitableSlopeArea: number;
    southFacingArea: number;
    rooftopSuitableArea: number;
    openAreaSuitableArea: number;
    totalSuitableArea: number;
  };
  geoJsonData: {
    rooftopAreas: FeatureCollection;
    openAreas: FeatureCollection;
    combined: FeatureCollection;
  };
  debug?: {
    message: string;
    criteriaUsed: any;
  };
}

export default function MapContainer({ onAnalysisComplete }: MapContainerProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  const [polygon, setPolygon] = useState<google.maps.Polygon | null>(null);
  const [polygonCoords, setPolygonCoords] = useState<[number, number][] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [geoJsonData, setGeoJsonData] = useState<FeatureCollection | null>(null);
  const [drawingManager, setDrawingManager] = useState<google.maps.drawing.DrawingManager | null>(null);
  const [activeTool, setActiveTool] = useState<'hand' | 'draw'>('hand');
  const [showSolarData, setShowSolarData] = useState(false);
  const [rooftopSolarData, setRooftopSolarData] = useState<FeatureCollection | null>(null);
  const [openAreaSolarData, setOpenAreaSolarData] = useState<FeatureCollection | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries
  });

  const handleClearPolygon = useCallback(() => {
    if (polygon) {
      polygon.setMap(null);
      setPolygon(null);
      setPolygonCoords(null);
      setGeoJsonData(null);
      setShowSolarData(false);
      setRooftopSolarData(null);
      setOpenAreaSolarData(null);
    }
    // Re-enable drawing mode
    if (drawingManager && activeTool === 'draw') {
      drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
    }
  }, [polygon, drawingManager, activeTool]);

  const handleToolChange = useCallback((tool: 'hand' | 'draw') => {
    setActiveTool(tool);
    if (drawingManager) {
      if (tool === 'draw') {
        drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
      } else {
        drawingManager.setDrawingMode(null);
      }
    }
  }, [drawingManager]);

  // Update drawing mode when activeTool or drawingManager changes
  useEffect(() => {
    if (drawingManager) {
      if (activeTool === 'draw') {
        drawingManager.setDrawingMode(google.maps.drawing.OverlayType.POLYGON);
      } else {
        drawingManager.setDrawingMode(null);
      }
    }
  }, [activeTool, drawingManager]);

  // Handle escape key to reset selection
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClearPolygon();
      }
    };

    window.addEventListener('keydown', handleEscapeKey);
    return () => {
      window.removeEventListener('keydown', handleEscapeKey);
    };
  }, [handleClearPolygon]);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    setMap(map);
  }, []);

  const onAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
    setAutocomplete(autocomplete);
  }, []);

  const onPlaceChanged = useCallback(() => {
    if (autocomplete !== null && map !== null) {
      const place = autocomplete.getPlace();
      if (place.geometry && place.geometry.location) {
        map.panTo(place.geometry.location);
        map.setZoom(17);
      }
    }
  }, [autocomplete, map]);

  const onDrawingManagerLoad = useCallback((manager: google.maps.drawing.DrawingManager) => {
    setDrawingManager(manager);
  }, []);

  const onPolygonComplete = useCallback((newPolygon: google.maps.Polygon) => {
    // Remove previous polygon if exists
    if (polygon) {
      polygon.setMap(null);
    }

    setPolygon(newPolygon);

    const path = newPolygon.getPath();
    const coordinates: [number, number][] = [];

    for (let i = 0; i < path.getLength(); i++) {
      const point = path.getAt(i);
      coordinates.push([point.lng(), point.lat()]);
    }

    // Close the polygon by adding the first point at the end
    coordinates.push(coordinates[0]);

    setPolygonCoords(coordinates);

    // Disable drawing mode after completing polygon and switch to hand tool
    if (drawingManager) {
      drawingManager.setDrawingMode(null);
    }
    setActiveTool('hand');

    // Add listeners for editing
    google.maps.event.addListener(path, 'set_at', () => {
      updatePolygonCoords(newPolygon);
    });

    google.maps.event.addListener(path, 'insert_at', () => {
      updatePolygonCoords(newPolygon);
    });

    google.maps.event.addListener(path, 'remove_at', () => {
      updatePolygonCoords(newPolygon);
    });
  }, [polygon, drawingManager]);

  const updatePolygonCoords = (polygon: google.maps.Polygon) => {
    const path = polygon.getPath();
    const coordinates: [number, number][] = [];

    for (let i = 0; i < path.getLength(); i++) {
      const point = path.getAt(i);
      coordinates.push([point.lng(), point.lat()]);
    }

    coordinates.push(coordinates[0]);
    setPolygonCoords(coordinates);
  };

  const handleAnalyze = async () => {
    if (!polygonCoords) return;

    setIsAnalyzing(true);
    setGeoJsonData(null);

    try {
      // Calculate area from user's drawn polygon
      const area = calculatePolygonArea(polygonCoords);

      // Console log the coordinates being sent as a string
      console.log('Coordinates being sent to API:', JSON.stringify(polygonCoords));

      // Call backend API with the polygon coordinates
      const backendUrl = import.meta.env.VITE_BACKEND_API_URL;

      const response = await fetch(backendUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aoi: [polygonCoords]
        })
      });

      if (!response.ok) {
        throw new Error(`Backend API error: ${response.statusText}`);
      }

      const backendData: BackendResponse = await response.json();

      // Console log only the API response as a string
      console.log('Backend API Response:', JSON.stringify(backendData));

      // Extract rooftop and open area data from backend response
      const rooftopMetrics = calculateGeoJsonMetrics(backendData.geoJsonData.rooftopAreas);
      const openAreaMetrics = calculateGeoJsonMetrics(backendData.geoJsonData.openAreas);

      // Update the GeoJSON overlays with backend data
      setRooftopSolarData(backendData.geoJsonData.rooftopAreas);
      setOpenAreaSolarData(backendData.geoJsonData.openAreas);

      const mockGeoJson: FeatureCollection = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [polygonCoords]
            },
            properties: {}
          }
        ]
      };

      const result: AnalysisResult = {
        suitableArea: area,
        suitableFeatures: mockGeoJson,
        rooftopArea: rooftopMetrics.totalArea,
        rooftopCount: rooftopMetrics.totalCount,
        openAreaSize: openAreaMetrics.totalArea,
        openAreaCount: openAreaMetrics.totalCount,
        totalAreaAnalyzed: backendData.totalAreaAnalyzed,
        buildingsFound: backendData.buildingsFound,
        buildingArea: backendData.analysis.buildingArea,
        suitableSlopeArea: backendData.analysis.suitableSlopeArea,
        southFacingArea: backendData.analysis.southFacingArea
      };

      setGeoJsonData(mockGeoJson);
      setShowSolarData(true); // Show the solar data overlays
      onAnalysisComplete(result);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Failed to analyze area. Please check if the backend is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Calculate polygon area in square meters using the Spherical Geometry Library
  const calculatePolygonArea = (coords: [number, number][]): number => {
    if (!google.maps.geometry) return 0;

    const paths = coords.map(coord => ({
      lat: coord[1],
      lng: coord[0]
    }));

    const area = google.maps.geometry.spherical.computeArea(paths);
    return Math.round(area); // Return area in square meters
  };

  // Calculate total area and count from GeoJSON FeatureCollection
  const calculateGeoJsonMetrics = (geoJson: FeatureCollection | null): { totalArea: number; totalCount: number } => {
    if (!geoJson || !geoJson.features || geoJson.features.length === 0) {
      return { totalArea: 0, totalCount: 0 };
    }

    let totalArea = 0;
    let totalCount = 0;

    geoJson.features.forEach(feature => {
      // Calculate area from polygon coordinates
      if (feature.geometry.type === 'Polygon') {
        const coords = feature.geometry.coordinates[0] as [number, number][];
        const area = calculatePolygonArea(coords);
        totalArea += area;
      }

      // Get count from properties if available
      if (feature.properties && typeof feature.properties.count === 'number') {
        totalCount += feature.properties.count;
      }
    });

    return { totalArea, totalCount };
  };

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-screen bg-dark-bg">
        <div className="text-red-400 text-lg">Error loading maps</div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-screen bg-dark-bg">
        <Loader2 className="animate-spin text-accent-blue" size={48} />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Search Bar */}
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 w-96">
        <Autocomplete
          onLoad={onAutocompleteLoad}
          onPlaceChanged={onPlaceChanged}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-dark-textMuted" size={20} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search for a location..."
              className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-dark-card border border-dark-border text-dark-text placeholder-dark-textMuted focus:ring-2 focus:ring-accent-blue focus:border-transparent outline-none transition-all shadow-lg"
            />
          </div>
        </Autocomplete>
      </div>

      {/* Custom Drawing Tools */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
        <button
          onClick={() => handleToolChange('hand')}
          className={`p-3 rounded-xl transition-all duration-200 shadow-lg ${
            activeTool === 'hand'
              ? 'bg-accent-blue text-white border-2 border-accent-blue'
              : 'bg-dark-card text-dark-text border-2 border-dark-border hover:bg-dark-cardHover'
          }`}
          title="Hand Tool (Pan)"
        >
          <Hand size={24} />
        </button>
        <button
          onClick={() => handleToolChange('draw')}
          className={`p-3 rounded-xl transition-all duration-200 shadow-lg ${
            activeTool === 'draw'
              ? 'bg-accent-blue text-white border-2 border-accent-blue'
              : 'bg-dark-card text-dark-text border-2 border-dark-border hover:bg-dark-cardHover'
          }`}
          title="Drawing Tool (Polygon)"
        >
          <Pen size={24} />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-10 flex gap-3">
        {polygonCoords && (
          <button
            onClick={handleClearPolygon}
            className="flex items-center gap-2 px-6 py-3 bg-dark-card border border-dark-border text-dark-text rounded-xl hover:bg-dark-cardHover hover:border-red-500/50 transition-all duration-200 font-medium shadow-lg"
          >
            <Trash2 size={18} />
            Clear Selection
          </button>
        )}
        <button
          onClick={handleAnalyze}
          disabled={!polygonCoords || isAnalyzing}
          className="px-8 py-3 bg-gradient-to-r from-accent-blue to-accent-purple text-white rounded-xl hover:shadow-lg hover:shadow-accent-blue/30 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Analyzing...
            </>
          ) : (
            'Analyze Solar Potential'
          )}
        </button>
      </div>

      {/* Google Map */}
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={defaultCenter}
        zoom={15}
        onLoad={onMapLoad}
        options={{
          mapTypeId: 'hybrid', // Satellite view with street names and labels
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          gestureHandling: 'greedy', // Enable scroll zoom without ctrl key
          scrollwheel: true,
        }}
      >
        <DrawingManager
          onLoad={onDrawingManagerLoad}
          onPolygonComplete={onPolygonComplete}
          options={{
            drawingControl: false,
            drawingMode: null,
            polygonOptions: {
              fillColor: '#3b82f6',
              fillOpacity: 0.3,
              strokeWeight: 2,
              strokeColor: '#3b82f6',
              editable: true,
              draggable: true
            }
          }}
        />

        {geoJsonData && map && (
          <GoogleMapData
            onLoad={(data) => {
              data.addGeoJson(geoJsonData);
              data.setStyle({
                fillColor: '#10b981',
                fillOpacity: 0.4,
                strokeWeight: 2,
                strokeColor: '#059669'
              });
            }}
          />
        )}

        {/* Rooftop Solar Polygons - Orange/Yellow color */}
        {showSolarData && map && rooftopSolarData && rooftopSolarData.features.length > 0 && (
          <GoogleMapData
            onLoad={(data) => {
              data.addGeoJson(rooftopSolarData as FeatureCollection);
              data.setStyle({
                fillColor: '#f59e0b',
                fillOpacity: 0.5,
                strokeWeight: 2,
                strokeColor: '#d97706'
              });
            }}
          />
        )}

        {/* Open Area Solar Polygons - Purple color */}
        {showSolarData && map && openAreaSolarData && openAreaSolarData.features.length > 0 && (
          <GoogleMapData
            onLoad={(data) => {
              data.addGeoJson(openAreaSolarData as FeatureCollection);
              data.setStyle({
                fillColor: '#8b5cf6',
                fillOpacity: 0.5,
                strokeWeight: 2,
                strokeColor: '#7c3aed'
              });
            }}
          />
        )}
      </GoogleMap>
    </div>
  );
}
