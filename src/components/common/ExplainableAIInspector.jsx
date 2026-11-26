import React, { useState } from 'react';
import {
  BrainCircuit,
  Activity,
  Layers,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Info,
  Thermometer,
  Gauge,
  Cpu,
  Compass,
  ArrowRight,
  Zap,
} from 'lucide-react';

export function ExplainableAIInspector({ xaiData, onExecuteRecovery, isHealing }) {
  const [activeTab, setActiveTab] = useState('shap'); // 'shap' | 'models' | 'physics' | 'narrative'
  const [isExpanded, setIsExpanded] = useState(true);

  if (!xaiData) return null;

  const {
    vehicleId,
    driver,
    distanceRemainingKm,
    kinematics,
    thermal,
    xgboost,
    tcn,
    isolationForest,
    shap,
    behaviorReasoning,
    prescriptiveAction,
  } = xaiData;

  const isAnomalous = isolationForest.anomalyStatus !== 'NOMINAL';

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden font-sans text-xs select-none animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shadow-xs">
            <BrainCircuit className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white tracking-tight">
                Explainable AI (XAI) Behavioral Engine
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                XGBoost + TCN + Isolation Forest + SHAP
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Deterministic Physics & ML Ensemble Explaining Truck #{vehicleId} ({driver})
            </p>
          </div>
        </div>

        {/* Quick Diagnostic Pill & Collapse Toggle */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono border flex items-center gap-1 ${
              isAnomalous
                ? 'bg-rose-500/20 text-rose-300 border-rose-400/40 animate-pulse'
                : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isAnomalous ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'
              }`}
            ></span>
            {isAnomalous ? `OUTLIER: ${isolationForest.primaryOutlierDimension}` : 'NOMINAL EQUILIBRIUM'}
          </span>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-4 bg-slate-50/60">
          {/* Top 4 Model Badges Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {/* 1. XGBoost Badge */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span>XGBOOST ENSEMBLE</span>
                <span className="text-blue-600">50 Trees</span>
              </div>
              <div className="text-base font-extrabold text-slate-900 font-mono">
                +{xgboost.predictedDelayMin} min
              </div>
              <div className="text-[10px] text-slate-500 flex justify-between">
                <span>SLA Breach:</span>
                <strong className={xgboost.slaBreachProbPct > 50 ? 'text-rose-600' : 'text-emerald-600'}>
                  {xgboost.slaBreachProbPct}%
                </strong>
              </div>
            </div>

            {/* 2. TCN Sequential Badge */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span>TCN TIME-SERIES</span>
                <span className="text-purple-600">Receptive: 16</span>
              </div>
              <div className="text-base font-extrabold text-slate-900 font-mono">
                {tcn.speedVolatilityIndex}% Volatility
              </div>
              <div className="text-[10px] text-slate-500 flex justify-between">
                <span>15-min Forecast:</span>
                <strong className="text-blue-700">{tcn.predictive15MinTempC}°C</strong>
              </div>
            </div>

            {/* 3. Isolation Forest Badge */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span>ISOLATION FOREST</span>
                <span className="text-amber-600">Multivariate</span>
              </div>
              <div
                className={`text-base font-extrabold font-mono ${
                  isAnomalous ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                Score: {isolationForest.anomalyScore}
              </div>
              <div className="text-[10px] text-slate-500 flex justify-between">
                <span>Status:</span>
                <strong className={isAnomalous ? 'text-rose-600' : 'text-emerald-600'}>
                  {isolationForest.anomalyStatus}
                </strong>
              </div>
            </div>

            {/* 4. Deterministic Physics Badge */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                <span>PHYSICS / HAVERSINE</span>
                <span className="text-emerald-600">Exact</span>
              </div>
              <div className="text-base font-extrabold text-slate-900 font-mono">
                {distanceRemainingKm} km
              </div>
              <div className="text-[10px] text-slate-500 flex justify-between">
                <span>Fuel / 100km:</span>
                <strong className="text-slate-800">{kinematics.instantaneousFuelL100km} L</strong>
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2">
            {[
              { id: 'shap', label: 'SHAP Waterfall Attributions' },
              { id: 'models', label: 'ML Ensemble Breakdown' },
              { id: 'physics', label: 'Deterministic Physics & Flux' },
              { id: 'narrative', label: 'Behavioral Explanation & Actions' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded-lg font-semibold text-xs transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white font-bold shadow-2xs'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: SHAP WATERFALL ATTRIBUTIONS */}
          {activeTab === 'shap' && (
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span>
                  Base Expected Value: <strong>{shap.baseExpectedDelayMin} min</strong>
                </span>
                <span>
                  Sum of SHAP Attributions: <strong>+{shap.totalShapAttributionMin} min</strong>
                </span>
              </div>

              {/* Visual Horizontal SHAP Force Bars */}
              <div className="space-y-2">
                {shap.shapContributions.map((item, idx) => {
                  const isPositive = item.val >= 0;
                  return (
                    <div
                      key={idx}
                      className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1.5 shadow-2xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {item.tag}
                          </span>
                          <span>{item.feature}</span>
                        </div>
                        <span
                          className={`font-mono font-bold ${
                            isPositive ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {isPositive ? `+${item.val} min` : `${item.val} min`}
                        </span>
                      </div>

                      {/* Bar indicator */}
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isPositive ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.abs(item.val) * 4.5)}%` }}
                        ></div>
                      </div>

                      <p className="text-[10px] text-slate-500">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ML ENSEMBLE BREAKDOWN */}
          {activeTab === 'models' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-in fade-in duration-150 font-mono text-[11px]">
              {/* XGBoost Decision Splits */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs">
                  XGBoost Gradient Boosting Diagnostics
                </span>
                <div className="space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>• Tree 1 (Congestion Split):</span>
                    <strong className="text-slate-900">+{xgboost.treeContributions.tree1} min</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>• Tree 2 (Kinematics Split):</span>
                    <strong className="text-slate-900">+{xgboost.treeContributions.tree2} min</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>• Tree 3 (Thermal Split):</span>
                    <strong className="text-slate-900">+{xgboost.treeContributions.tree3} min</strong>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100">
                    <span>• Corridor Congestion Index:</span>
                    <strong className="text-rose-600">{xgboost.congestionImpactFactor}x</strong>
                  </div>
                </div>
              </div>

              {/* TCN Dilated Convolutions */}
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800 block text-xs">
                  TCN Sequential Convolutions (Dilations 1, 2, 4)
                </span>
                <div className="space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>• Sequence Stability Score:</span>
                    <strong className="text-emerald-700">{tcn.sequenceStabilityScore}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>• 15-Minute Receptive Drift:</span>
                    <strong className="text-blue-700">{tcn.tempTrendRatePerStep}°C/step</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>• Receptive Horizon Steps:</span>
                    <strong className="text-slate-900">{tcn.receptiveFieldSteps} steps</strong>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100">
                    <span>• Volatility Metric:</span>
                    <strong className="text-purple-700">{tcn.speedVolatilityIndex}%</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DETERMINISTIC PHYSICS & FLUX */}
          {activeTab === 'physics' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-in fade-in duration-150 font-mono text-[11px]">
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-400 block">Kinetic Energy</span>
                <span className="text-sm font-bold text-slate-900">{kinematics.kineticEnergyMJ} MJ</span>
                <span className="text-[10px] text-slate-500 block">Mass: 24,000 kg</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-400 block">Net Thermal Flux</span>
                <span className="text-sm font-bold text-rose-600">{thermal.netThermalFluxWatts} W</span>
                <span className="text-[10px] text-slate-500 block">ΔT: +{thermal.deltaT}°C</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-400 block">Cryo Coolant Flow</span>
                <span className="text-sm font-bold text-cyan-600">{thermal.cryoCoolantFlowLMin} L/min</span>
                <span className="text-[10px] text-slate-500 block">Liquid N2 Buffer</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                <span className="text-[10px] text-slate-400 block">Carbon Intensity</span>
                <span className="text-sm font-bold text-emerald-700">{kinematics.carbonFootprintGPerKm} g/km</span>
                <span className="text-[10px] text-slate-500 block">CO2 Equivalent</span>
              </div>
            </div>
          )}

          {/* TAB 4: NARRATIVE BEHAVIORAL EXPLANATION & ACTIONS */}
          {activeTab === 'narrative' && (
            <div className="space-y-3 animate-in fade-in duration-150 font-sans text-xs">
              {/* Behavioral Reasoning Box */}
              <div className="p-3.5 bg-blue-50/70 rounded-xl border border-blue-200 space-y-1.5">
                <div className="font-bold text-blue-900 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>Why Did The Vehicle & Production Plant Act This Way?</span>
                </div>
                <p className="text-slate-700 leading-relaxed font-sans">{behaviorReasoning}</p>
              </div>

              {/* Prescriptive Recommended Action */}
              <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-2">
                <div className="font-bold text-emerald-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>Prescribed Autonomous Action (XAI Recommendation)</span>
                  </span>
                  {onExecuteRecovery && isAnomalous && (
                    <button
                      onClick={onExecuteRecovery}
                      disabled={isHealing}
                      className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-2xs transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>{isHealing ? 'Stabilizing...' : 'Execute AI Failover'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-slate-700 leading-relaxed font-sans">{prescriptiveAction}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

