import { useState, useEffect } from 'react';
import { X, Calculator, Zap, DollarSign, TrendingUp } from 'lucide-react';

interface ResultsSidebarProps {
  suitableArea: number;
  rooftopArea: number;
  rooftopCount: number;
  openAreaSize: number;
  openAreaCount: number;
  totalAreaAnalyzed?: number;
  buildingsFound?: number;
  buildingArea?: number;
  suitableSlopeArea?: number;
  southFacingArea?: number;
  onClose: () => void;
}

interface FinancialParams {
  panelEfficiency: number;
  costPerWatt: number;
  energyCostPerKwh: number;
  sunlightHoursPerDay: number;
}

interface Calculations {
  totalPowerCapacity: number;
  annualEnergyGeneration: number;
  totalInstallationCost: number;
  annualSavings: number;
  paybackPeriod: number;
  roi25Years: number;
}

export default function ResultsSidebar({ suitableArea, rooftopArea, rooftopCount, openAreaSize, openAreaCount, totalAreaAnalyzed, buildingsFound, buildingArea, suitableSlopeArea, southFacingArea, onClose }: ResultsSidebarProps) {
  const [params, setParams] = useState<FinancialParams>({
    panelEfficiency: 20,
    costPerWatt: 1.5,
    energyCostPerKwh: 0.12,
    sunlightHoursPerDay: 5
  });

  const [calculations, setCalculations] = useState<Calculations>({
    totalPowerCapacity: 0,
    annualEnergyGeneration: 0,
    totalInstallationCost: 0,
    annualSavings: 0,
    paybackPeriod: 0,
    roi25Years: 0
  });

  useEffect(() => {
    const solarIrradiance = 1000;
    const performanceRatio = 0.75;

    // Use rooftopArea from GeoJSON data for calculations
    const actualArea = rooftopArea > 0 ? rooftopArea : suitableArea;

    const totalPowerCapacity = (actualArea * solarIrradiance * (params.panelEfficiency / 100)) / 1000;

    const annualEnergyGeneration = totalPowerCapacity * params.sunlightHoursPerDay * 365 * performanceRatio;

    const totalInstallationCost = totalPowerCapacity * 1000 * params.costPerWatt;

    const annualSavings = annualEnergyGeneration * params.energyCostPerKwh;

    const paybackPeriod = totalInstallationCost / annualSavings;

    const totalSavings25Years = annualSavings * 25;
    const roi25Years = ((totalSavings25Years - totalInstallationCost) / totalInstallationCost) * 100;

    setCalculations({
      totalPowerCapacity,
      annualEnergyGeneration,
      totalInstallationCost,
      annualSavings,
      paybackPeriod,
      roi25Years
    });
  }, [suitableArea, rooftopArea, params]);

  const handleParamChange = (param: keyof FinancialParams, value: number) => {
    setParams(prev => ({ ...prev, [param]: value }));
  };

  return (
    <div className="fixed top-0 right-0 h-full w-96 bg-dark-card shadow-2xl z-20 overflow-y-auto border-l border-dark-border">
      <div className="sticky top-0 bg-dark-card border-b border-dark-border p-6 flex items-center justify-between backdrop-blur-sm">
        <h2 className="text-xl font-bold text-dark-text">Analysis Results</h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-dark-cardHover rounded-lg transition-colors"
        >
          <X size={24} className="text-dark-textMuted" />
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Selected Area */}
        <div className="bg-gradient-to-br from-blue-600/20 to-blue-600/5 border border-blue-600/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="text-blue-400" size={20} />
            <h3 className="font-semibold text-dark-text">Selected Area</h3>
          </div>
          <p className="text-4xl font-bold text-blue-400">{suitableArea.toLocaleString()} m²</p>
        </div>

        {/* GeoJSON Data from Analysis */}
        {rooftopArea > 0 && (
          <div className="bg-gradient-to-br from-amber-600/20 to-amber-600/5 border border-amber-600/30 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="text-amber-400" size={20} />
              <h3 className="font-semibold text-dark-text">Rooftop Solar Suitable Area</h3>
            </div>
            <p className="text-4xl font-bold text-amber-400">{rooftopArea.toLocaleString()} m²</p>
            {rooftopCount > 0 && (
              <p className="text-sm text-dark-textMuted mt-2">
                Total rooftop panels detected: <span className="font-semibold text-amber-400">{rooftopCount}</span>
              </p>
            )}
          </div>
        )}

        {openAreaSize > 0 && (
          <div className="bg-gradient-to-br from-purple-600/20 to-purple-600/5 border border-purple-600/30 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="text-purple-400" size={20} />
              <h3 className="font-semibold text-dark-text">Open Area Solar Suitable</h3>
            </div>
            <p className="text-4xl font-bold text-purple-400">{openAreaSize.toLocaleString()} m²</p>
            {openAreaCount > 0 && (
              <p className="text-sm text-dark-textMuted mt-2">
                Total open area panels detected: <span className="font-semibold text-purple-400">{openAreaCount}</span>
              </p>
            )}
          </div>
        )}

        {/* Backend Analysis Data */}
        {totalAreaAnalyzed && totalAreaAnalyzed > 0 && (
          <div className="border-t border-dark-border pt-6">
            <h3 className="font-semibold text-dark-text flex items-center gap-2 mb-4">
              <TrendingUp className="text-cyan-400" size={20} />
              Detailed Analysis
            </h3>

            <div className="space-y-3">
              <div className="bg-dark-cardHover rounded-lg p-4">
                <p className="text-sm text-dark-textMuted mb-1">Total Area Analyzed</p>
                <p className="text-xl font-bold text-cyan-400">
                  {totalAreaAnalyzed.toLocaleString(undefined, { maximumFractionDigits: 2 })} m²
                </p>
              </div>

              {buildingsFound !== undefined && buildingsFound > 0 && (
                <div className="bg-dark-cardHover rounded-lg p-4">
                  <p className="text-sm text-dark-textMuted mb-1">Buildings Detected</p>
                  <p className="text-xl font-bold text-cyan-400">{buildingsFound}</p>
                </div>
              )}

              {buildingArea !== undefined && buildingArea > 0 && (
                <div className="bg-dark-cardHover rounded-lg p-4">
                  <p className="text-sm text-dark-textMuted mb-1">Total Building Area</p>
                  <p className="text-xl font-bold text-cyan-400">
                    {buildingArea.toLocaleString(undefined, { maximumFractionDigits: 2 })} m²
                  </p>
                </div>
              )}

              {suitableSlopeArea !== undefined && suitableSlopeArea > 0 && (
                <div className="bg-dark-cardHover rounded-lg p-4">
                  <p className="text-sm text-dark-textMuted mb-1">Suitable Slope Area</p>
                  <p className="text-xl font-bold text-cyan-400">
                    {suitableSlopeArea.toLocaleString(undefined, { maximumFractionDigits: 2 })} m²
                  </p>
                  <p className="text-xs text-dark-textMuted mt-1">Areas with slope &lt; 15°</p>
                </div>
              )}

              {southFacingArea !== undefined && southFacingArea > 0 && (
                <div className="bg-dark-cardHover rounded-lg p-4">
                  <p className="text-sm text-dark-textMuted mb-1">South-Facing Area</p>
                  <p className="text-xl font-bold text-cyan-400">
                    {southFacingArea.toLocaleString(undefined, { maximumFractionDigits: 2 })} m²
                  </p>
                  <p className="text-xs text-dark-textMuted mt-1">Optimal orientation (135° - 225°)</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Financial Calculator */}
        <div className="border-t border-dark-border pt-6">
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="text-accent-blue" size={20} />
            <h3 className="font-semibold text-dark-text">Financial Calculator</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Panel Efficiency (%)
              </label>
              <input
                type="number"
                value={params.panelEfficiency}
                onChange={(e) => handleParamChange('panelEfficiency', parseFloat(e.target.value) || 0)}
                step="0.1"
                className="w-full px-4 py-2.5 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:ring-2 focus:ring-accent-blue focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Cost per Watt ($)
              </label>
              <input
                type="number"
                value={params.costPerWatt}
                onChange={(e) => handleParamChange('costPerWatt', parseFloat(e.target.value) || 0)}
                step="0.01"
                className="w-full px-4 py-2.5 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:ring-2 focus:ring-accent-blue focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Energy Cost per kWh ($)
              </label>
              <input
                type="number"
                value={params.energyCostPerKwh}
                onChange={(e) => handleParamChange('energyCostPerKwh', parseFloat(e.target.value) || 0)}
                step="0.01"
                className="w-full px-4 py-2.5 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:ring-2 focus:ring-accent-blue focus:border-transparent outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-text mb-2">
                Average Sunlight Hours/Day
              </label>
              <input
                type="number"
                value={params.sunlightHoursPerDay}
                onChange={(e) => handleParamChange('sunlightHoursPerDay', parseFloat(e.target.value) || 0)}
                step="0.1"
                className="w-full px-4 py-2.5 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:ring-2 focus:ring-accent-blue focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
        </div>

        {/* Projected Results */}
        <div className="border-t border-dark-border pt-6 space-y-4">
          <h3 className="font-semibold text-dark-text flex items-center gap-2">
            <TrendingUp className="text-accent-purple" size={20} />
            Projected Results
          </h3>

          <div className="bg-gradient-to-br from-accent-blue/20 to-accent-blue/5 border border-accent-blue/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1">Total Power Capacity</p>
            <p className="text-2xl font-bold text-accent-blue">
              {calculations.totalPowerCapacity.toFixed(2)} kW
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-600/5 border border-green-600/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1">Annual Energy Generation</p>
            <p className="text-2xl font-bold text-green-400">
              {calculations.annualEnergyGeneration.toLocaleString(undefined, { maximumFractionDigits: 0 })} kWh/year
            </p>
          </div>

          <div className="bg-gradient-to-br from-amber-600/20 to-amber-600/5 border border-amber-600/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1 flex items-center gap-1">
              <DollarSign size={16} />
              Total Installation Cost
            </p>
            <p className="text-2xl font-bold text-amber-400">
              ${calculations.totalInstallationCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-600/20 to-green-600/5 border border-green-600/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1 flex items-center gap-1">
              <DollarSign size={16} />
              Annual Savings
            </p>
            <p className="text-2xl font-bold text-green-400">
              ${calculations.annualSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/year
            </p>
          </div>

          <div className="bg-gradient-to-br from-accent-purple/20 to-accent-purple/5 border border-accent-purple/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1">Payback Period</p>
            <p className="text-2xl font-bold text-accent-purple">
              {calculations.paybackPeriod.toFixed(1)} years
            </p>
          </div>

          <div className="bg-gradient-to-br from-accent-cyan/20 to-accent-cyan/5 border border-accent-cyan/30 rounded-xl p-4">
            <p className="text-sm text-dark-textMuted mb-1">25-Year ROI</p>
            <p className="text-2xl font-bold text-accent-cyan">
              {calculations.roi25Years.toFixed(0)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
