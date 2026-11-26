import React, { useState } from 'react';
import {
  ShoppingCart,
  CheckCircle,
  Truck,
  Boxes,
  AlertTriangle,
  Layers,
  LayoutGrid,
  Maximize2,
  Minimize2,
  MessageSquare,
  Package,
  Activity,
  LineChart,
  Split,
  Table,
  CheckCircle2,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { StatCard } from '../common/StatCard';
import { SupplyChainMap } from './SupplyChainMap';
import { ShipmentDetailsCard } from './ShipmentDetailsCard';
import { PriorityDonutChart } from './PriorityDonutChart';
import { DeliveryTrendChart } from './DeliveryTrendChart';
import { DisruptionsTable } from './DisruptionsTable';
import { InventoryAlertsTable } from './InventoryAlertsTable';
import { RecentOrdersTable } from './RecentOrdersTable';
import { CrossDashboardSyncStream } from './CrossDashboardSyncStream';
import { CustomerCareExecutiveConsole } from './CustomerCareExecutiveConsole';
import { LiveWarehouseOperationsConsole } from './LiveWarehouseOperationsConsole';

export function AdminDashboard() {
  const { metrics, simulationMode, setSimulationMode, disruptions, recentOrders, inventoryAlerts } =
    useSystemState();

  // Mode: 'fit' (Single-Screen No-Scroll Fit) vs 'expanded' (Traditional Multi-Row Scroll)
  const [viewMode, setViewMode] = useState('fit');

  // Interactive Tab Controls for Fit View
  const [activeTableTab, setActiveTableTab] = useState('split'); // 'split' | 'disruptions' | 'orders' | 'inventory' | 'charts'
  const [activeConsoleTab, setActiveConsoleTab] = useState('customercare'); // 'customercare' | 'warehouse' | 'syncstream' | 'charts'

  // =========================================================================
  // 1. SINGLE-SCREEN VIEWPORT-FITTED MODE (ZERO PAGE SCROLL)
  // =========================================================================
  if (viewMode === 'fit') {
    return (
      <div className="h-full w-full flex flex-col gap-2 overflow-hidden select-none bg-white">
        {/* Top Slim KPI Ribbon + Executive Layout Switcher */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="grid grid-cols-5 gap-2 flex-1 min-w-0">
            <StatCard
              compact={true}
              title="Total Orders"
              value={metrics.totalOrders.value.toLocaleString()}
              change={metrics.totalOrders.change}
              period={metrics.totalOrders.period}
              icon={ShoppingCart}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />

            <StatCard
              compact={true}
              title="On-Time Rate"
              value={`${metrics.onTimeRate.value}%`}
              change={metrics.onTimeRate.change}
              period={metrics.onTimeRate.period}
              icon={CheckCircle}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />

            <StatCard
              compact={true}
              title="Active Fleet"
              value={metrics.activeShipments.value.toLocaleString()}
              change={metrics.activeShipments.change}
              period={metrics.activeShipments.period}
              icon={Truck}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />

            <StatCard
              compact={true}
              title="Inventory Health"
              value={`${metrics.inventoryHealth.value}%`}
              change={metrics.inventoryHealth.change}
              period={metrics.inventoryHealth.period}
              icon={Boxes}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />

            <StatCard
              compact={true}
              title="Disruptions"
              value={metrics.activeDisruptions.value}
              change={metrics.activeDisruptions.change}
              period={metrics.activeDisruptions.period}
              icon={AlertTriangle}
              iconBg="bg-red-50"
              iconColor="text-red-600"
              isNegativeGood={true}
            />
          </div>

          {/* View Mode Switcher Pill */}
          <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('fit')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-blue-700 shadow-2xs flex items-center gap-1.5 border border-slate-200"
              title="Single-Screen Fit: All features visible without scrolling"
            >
              <Minimize2 className="w-3 h-3 text-blue-600" />
              <span>Fit Screen (No Scroll)</span>
            </button>
            <button
              onClick={() => setViewMode('expanded')}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1.5"
              title="Expanded Mode: Traditional multi-row vertical layout"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Expanded</span>
            </button>
          </div>
        </div>

        {/* Main Split Grid (Fills remaining height: Left 58% | Right 42%) */}
        <div className="flex-1 min-h-0 flex gap-2.5 overflow-hidden">
          {/* ================================================================= */}
          {/* LEFT COLUMN: GIS MAP + MULTI-TABLE OPERATIONS DECK                */}
          {/* ================================================================= */}
          <div className="w-7/12 h-full flex flex-col gap-2 min-h-0 overflow-hidden">
            {/* Top: Live GIS Map Container (~60% of left height) */}
            <div className="h-[60%] min-h-0 overflow-hidden rounded-xl border border-slate-200 shadow-2xs flex flex-col bg-white">
              <SupplyChainMap />
            </div>

            {/* Bottom: Interactive Multi-Table & Trends Deck (~46% of left height) */}
            <div className="flex-1 min-h-0 rounded-xl border border-slate-200 bg-white shadow-2xs flex flex-col overflow-hidden">
              {/* Tab Header */}
              <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-1 overflow-x-auto text-xs">
                  <button
                    onClick={() => setActiveTableTab('split')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTableTab === 'split'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                    title="View all 3 tables side-by-side simultaneously"
                  >
                    <Split className="w-3 h-3" />
                    <span>Split Grid (All 3 Tables)</span>
                  </button>

                  <button
                    onClick={() => setActiveTableTab('disruptions')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTableTab === 'disruptions'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3 text-red-500" />
                    <span>Disruptions ({disruptions.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTableTab('orders')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTableTab === 'orders'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <ShoppingCart className="w-3 h-3 text-blue-500" />
                    <span>Recent Orders ({recentOrders.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTableTab('inventory')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTableTab === 'inventory'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <Boxes className="w-3 h-3 text-amber-500" />
                    <span>Inventory ({inventoryAlerts.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTableTab('charts')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeTableTab === 'charts'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <LineChart className="w-3 h-3 text-purple-500" />
                    <span>Analytics & Trends</span>
                  </button>
                </div>
              </div>

              {/* Deck Body (Scrolls internally if needed, outer page NEVER scrolls) */}
              <div className="flex-1 min-h-0 overflow-y-auto p-2 bg-white">
                {activeTableTab === 'split' ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 h-full min-h-0">
                    <div className="h-full overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/20">
                      <DisruptionsTable />
                    </div>
                    <div className="h-full overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/20">
                      <InventoryAlertsTable />
                    </div>
                    <div className="h-full overflow-y-auto rounded-lg border border-slate-100 bg-slate-50/20">
                      <RecentOrdersTable />
                    </div>
                  </div>
                ) : activeTableTab === 'disruptions' ? (
                  <div className="h-full overflow-y-auto">
                    <DisruptionsTable />
                  </div>
                ) : activeTableTab === 'orders' ? (
                  <div className="h-full overflow-y-auto">
                    <RecentOrdersTable />
                  </div>
                ) : activeTableTab === 'inventory' ? (
                  <div className="h-full overflow-y-auto">
                    <InventoryAlertsTable />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 h-full overflow-y-auto">
                    <PriorityDonutChart />
                    <DeliveryTrendChart />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* RIGHT COLUMN: ACTIVE SHIPMENT + SYNCHRONIZED CONSOLES HUB        */}
          {/* ================================================================= */}
          <div className="w-5/12 h-full flex flex-col gap-2 min-h-0 overflow-hidden">
            {/* Top: Active Shipment Telematics Card (~165px) */}
            <div className="shrink-0">
              <ShipmentDetailsCard compact={true} />
            </div>

            {/* Middle: Synchronized Live Operation Consoles Deck (flex-1) */}
            <div className="flex-1 min-h-0 rounded-xl border border-slate-200 bg-white shadow-2xs flex flex-col overflow-hidden">
              {/* Consoles Tab Switcher */}
              <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
                <div className="flex items-center gap-1 overflow-x-auto text-xs">
                  <button
                    onClick={() => setActiveConsoleTab('customercare')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeConsoleTab === 'customercare'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>Customer Care Desk</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  </button>

                  <button
                    onClick={() => setActiveConsoleTab('warehouse')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeConsoleTab === 'warehouse'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <Package className="w-3 h-3" />
                    <span>Warehouse Floor</span>
                    <span className="text-[9px] bg-purple-100 text-purple-700 px-1 rounded">Live</span>
                  </button>

                  <button
                    onClick={() => setActiveConsoleTab('syncstream')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeConsoleTab === 'syncstream'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <Activity className="w-3 h-3" />
                    <span>Sync Feed</span>
                  </button>

                  <button
                    onClick={() => setActiveConsoleTab('charts')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeConsoleTab === 'charts'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-200/60'
                    }`}
                  >
                    <LineChart className="w-3 h-3" />
                    <span>Charts</span>
                  </button>
                </div>
              </div>

              {/* Console Body: Fully interactive with internal scroll, never scrolls outer window */}
              <div className="flex-1 min-h-0 overflow-hidden p-1.5 bg-white flex flex-col">
                {activeConsoleTab === 'customercare' && <CustomerCareExecutiveConsole />}
                {activeConsoleTab === 'warehouse' && (
                  <div className="flex-1 min-h-0 overflow-y-auto">
                    <LiveWarehouseOperationsConsole />
                  </div>
                )}
                {activeConsoleTab === 'syncstream' && (
                  <div className="flex-1 min-h-0 overflow-y-auto">
                    <CrossDashboardSyncStream />
                  </div>
                )}
                {activeConsoleTab === 'charts' && (
                  <div className="space-y-2 h-full overflow-y-auto">
                    <PriorityDonutChart />
                    <DeliveryTrendChart />
                  </div>
                )}
              </div>
            </div>

            {/* Bottom: Slim Telemetry Pipeline Status Strip (~26px) */}
            <div className="shrink-0 bg-slate-50/80 rounded-lg border border-slate-200 px-3 py-1 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-2 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                <span className="truncate">
                  {simulationMode ? 'Monte Carlo Telemetry Simulation Active' : 'Live IoT Beacons & Carrier Webhooks Active'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-semibold text-slate-700">{simulationMode ? 'Sim Mode' : 'Live'}</span>
                <button
                  onClick={() => setSimulationMode(!simulationMode)}
                  className={`w-8 h-4 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                    simulationMode ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                >
                  <div
                    className={`bg-white w-3 h-3 rounded-full shadow-xs transform transition-transform ${
                      simulationMode ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. EXPANDED MULTI-ROW SCROLLABLE MODE (IF USER PREFERS LONG SCROLL)
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Top Header Row with Switcher */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900">Admin Control Tower (Expanded Mode)</h2>
          <p className="text-xs text-slate-500">Traditional multi-row layout with scrollable operational decks</p>
        </div>
        <button
          onClick={() => setViewMode('fit')}
          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Minimize2 className="w-3.5 h-3.5" />
          <span>Switch to Fit Screen (No Scroll)</span>
        </button>
      </div>

      {/* KPI Cards Row (5 Stat Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Orders"
          value={metrics.totalOrders.value.toLocaleString()}
          change={metrics.totalOrders.change}
          period={metrics.totalOrders.period}
          icon={ShoppingCart}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
        />

        <StatCard
          title="On-Time Delivery Rate"
          value={`${metrics.onTimeRate.value}%`}
          change={metrics.onTimeRate.change}
          period={metrics.onTimeRate.period}
          icon={CheckCircle}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />

        <StatCard
          title="Active Shipments"
          value={metrics.activeShipments.value.toLocaleString()}
          change={metrics.activeShipments.change}
          period={metrics.activeShipments.period}
          icon={Truck}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
        />

        <StatCard
          title="Inventory Health"
          value={`${metrics.inventoryHealth.value}%`}
          change={metrics.inventoryHealth.change}
          period={metrics.inventoryHealth.period}
          icon={Boxes}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />

        <StatCard
          title="Active Disruptions"
          value={metrics.activeDisruptions.value}
          change={metrics.activeDisruptions.change}
          period={metrics.activeDisruptions.period}
          icon={AlertTriangle}
          iconBg="bg-red-50"
          iconColor="text-red-600"
          isNegativeGood={true}
        />
      </div>

      {/* Main Grid: GIS Map + Shipment Details Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <SupplyChainMap />
        </div>
        <div className="lg:col-span-1">
          <ShipmentDetailsCard />
        </div>
      </div>

      {/* Middle Row: Priority Donut Chart + Delivery Trend Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PriorityDonutChart />
        <DeliveryTrendChart />
      </div>

      {/* Customer Care Executive Live Console */}
      <CustomerCareExecutiveConsole />

      {/* Live Warehouse Operations Console */}
      <LiveWarehouseOperationsConsole />

      {/* Cross-Dashboard Live Sync Stream */}
      <CrossDashboardSyncStream />

      {/* Bottom Row: Recent Disruptions, Top Inventory Alerts, Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DisruptionsTable />
        <InventoryAlertsTable />
        <RecentOrdersTable />
      </div>

      {/* Bottom Live Data vs Simulation Mode Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 px-5 flex items-center justify-between text-xs shadow-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-700">Data Pipeline Engine:</span>
          <span className="text-slate-500">
            {simulationMode
              ? 'Synthetic telemetry stream active with Monte Carlo disruption scenario simulation'
              : 'Connected to physical IoT GPS beacons, warehouse scanners & carrier webhooks'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 font-medium">{simulationMode ? 'Simulation Active' : 'Live Mode'}</span>
          <button
            onClick={() => setSimulationMode(!simulationMode)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ${
              simulationMode ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                simulationMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            ></div>
          </button>
        </div>
      </div>
    </div>
  );
}
