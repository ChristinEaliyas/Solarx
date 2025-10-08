import { useState } from 'react';
import type { FeatureCollection } from 'geojson';
import MapContainer from '../components/MapContainer';
import ResultsSidebar from '../components/ResultsSidebar';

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

export default function AnalysisPage() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  const handleAnalysisComplete = (result: AnalysisResult) => {
    setAnalysisResult(result);
  };

  const handleCloseSidebar = () => {
    setAnalysisResult(null);
  };

  return (
    <div className="h-screen flex flex-col bg-dark-bg overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        <MapContainer onAnalysisComplete={handleAnalysisComplete} />
        {analysisResult && (
          <ResultsSidebar
            suitableArea={analysisResult.suitableArea}
            rooftopArea={analysisResult.rooftopArea}
            rooftopCount={analysisResult.rooftopCount}
            openAreaSize={analysisResult.openAreaSize}
            openAreaCount={analysisResult.openAreaCount}
            totalAreaAnalyzed={analysisResult.totalAreaAnalyzed}
            buildingsFound={analysisResult.buildingsFound}
            buildingArea={analysisResult.buildingArea}
            suitableSlopeArea={analysisResult.suitableSlopeArea}
            southFacingArea={analysisResult.southFacingArea}
            onClose={handleCloseSidebar}
          />
        )}
      </div>
    </div>
  );
}
