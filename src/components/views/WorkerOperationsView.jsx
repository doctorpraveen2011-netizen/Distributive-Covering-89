import React, { useState } from 'react';
import {
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Scan,
  MapPin,
  ArrowUpRight,
  User,
  Radio,
  ExternalLink,
  Layers,
  Check,
  RefreshCw,
  AlertTriangle,
  UserCheck,
  AlertOctagon,
  ArrowRight,
  ShieldCheck,
  Plus,
  X,
  Search,
  Filter,
} from 'lucide-react';
import { useSystemState } from '../../context/SystemStateContext';
import { StatusPill } from '../common/StatusPill';

export function WorkerOperationsView() {
  const {
    workerTasks = [],
    adminWorkersList = [],
    workerDashboardData,
    adminAssignTask,
    adminReassignTask,
    adminResolveIssue,
    fetchAllData,
    isFetching,
    showToast,
    setCurrentRole,
  } = useSystemState();

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'Picking' | 'Packing' | 'Loading'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskForModal, setSelectedTaskForModal] = useState(null);
  const [assignModalTask, setAssignModalTask] = useState(null);
  const [selectedWorkerId, setSelectedWorkerId] = useState('WRK-102');
  const [reassignModalTask, setReassignModalTask] = useState(null);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Authoritative Priority Badge matching specs (P0-P4)
  const renderPriorityBadge = (priority) => {
    const p = String(priority || 'P3').toUpperCase();
    if (p.includes('P0') || p.includes('CRITICAL')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
          P0 CRITICAL
        </span>
      );
    }
    if (p.includes('P1') || p.includes('VERY HIGH')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
          P1 VERY HIGH
        </span>
      );
    }
    if (p.includes('P2') || p.includes('HIGH')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
          P2 HIGH
        </span>
      );
    }
    if (p.includes('P3') || p.includes('MODERATE')) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
          P3 MODERATE
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
        P4 STANDARD
      </span>
    );
  };

  const workers = adminWorkersList.length > 0 ? adminWorkersList : [
    { id: 'WRK-102', name: 'Rohit Kumar', status: 'Available', role: 'Picker & Packer', activeTasks: 1 },
    { id: 'WRK-103', name: 'Arun Kumar', status: 'Busy', role: 'Pallet Operator', activeTasks: 2 },
    { id: 'WRK-104', name: 'Suresh Raina', status: 'Available', role: 'Forklift Specialist', activeTasks: 0 },
    { id: 'WRK-105', name: 'Vikas Patil', status: 'Busy', role: 'Dock Loader', activeTasks: 2 },
  ];

  // Filter tasks
  const filteredTasks = workerTasks.filter((t) => {
    const matchesTab = activeTab === 'all' || t.type === activeTab;
    const matchesSearch =
      !searchQuery ||
      (t.id || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.product || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.worker || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.location || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const pickCount = workerTasks.filter((t) => t.type === 'Picking' && t.status !== 'COMPLETED' && t.status !== 'Completed').length;
  const packCount = workerTasks.filter((t) => t.type === 'Packing' && t.status !== 'COMPLETED' && t.status !== 'Completed').length;
  const loadCount = workerTasks.filter((t) => t.type === 'Loading' && t.status !== 'COMPLETED' && t.status !== 'Completed').length;
  const issuesCount = workerDashboardData?.issues?.length || 0;

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignModalTask) return;
    const worker = workers.find((w) => w.id === selectedWorkerId);
    const workerName = worker?.name || 'Rohit Kumar';
    await adminAssignTask(assignModalTask.id, selectedWorkerId, workerName);
    showToast(`Task ${assignModalTask.id} assigned to ${workerName} successfully.`, 'success');
    setAssignModalTask(null);
  };

  const handleReassignSubmit = async (e) => {
    e.preventDefault();
    if (!reassignModalTask) return;
    const worker = workers.find((w) => w.id === selectedWorkerId);
    const workerName = worker?.name || 'Rohit Kumar';
    await adminReassignTask(reassignModalTask.id, selectedWorkerId, workerName, 'Supervisor Reassignment');
    showToast(`Task ${reassignModalTask.id} reassigned to ${workerName}.`, 'success');
    setReassignModalTask(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-purple-600 text-white shadow-xs">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Worker Operations Control Hub</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Authoritative Central Dispatch, Floor Worker Allocation, Task Priorities & Exception Resolution
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAllData}
            disabled={isFetching}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-purple-600' : ''}`} />
            <span>Sync Live</span>
          </button>

          <button
            onClick={() => setCurrentRole('worker')}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <span>Switch to Worker Execution View</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Stats Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Picking Queue</div>
          <div className="text-2xl font-extrabold text-purple-700 mt-1">{pickCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Aisle bins assigned</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Packing Queue</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{packCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Packaging stations</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Loading Queue</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{loadCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Dock bay manifests</div>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Reported Exceptions</div>
          <div className="text-2xl font-extrabold text-rose-600 mt-1">{issuesCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Requiring supervisor action</div>
        </div>
      </div>

      {/* Exceptions Alert Panel if any */}
      {workerDashboardData?.issues && workerDashboardData.issues.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 animate-pulse" />
              <h3 className="font-bold text-sm text-amber-900">Floor Exceptions Requiring Resolution</h3>
            </div>
            <span className="text-xs text-amber-700 font-semibold">{workerDashboardData.issues.length} Active</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {workerDashboardData.issues.map((issue) => (
              <div key={issue.id} className="p-4 bg-white rounded-xl border border-amber-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{issue.taskId}</span>
                    <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold">
                      {issue.category}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{issue.reportedAt}</span>
                </div>
                <p className="text-xs text-slate-600">{issue.comment}</p>
                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="text-[11px] text-slate-500">Worker: {issue.workerId || 'Rohit Kumar'}</span>
                  <button
                    onClick={() => adminResolveIssue(issue.id)}
                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    Resolve & Clear
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Table: WORKER | TASK | TYPE | PRIORITY | WAREHOUSE | STATUS | SLA | ACTION */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Controls */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            {['all', 'Picking', 'Packing', 'Loading'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab === 'all' ? 'All Operations' : `${tab} Jobs`}
              </button>
            ))}
          </div>

          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by Task, Worker, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
            />
          </div>
        </div>

        {/* Master Operational Tasks Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Worker</th>
                <th className="py-3 px-4">Task</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Warehouse</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">SLA / Time</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No fulfillment tasks found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* WORKER */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                          {(task.worker || 'R')[0]}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{task.worker || 'Rohit Kumar'}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {task.workerId || 'WRK-102'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* TASK */}
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-700">
                      <div>{task.id}</div>
                      <div className="text-[10px] text-slate-500 font-sans font-normal truncate max-w-[120px]">
                        {task.product}
                      </div>
                    </td>

                    {/* TYPE */}
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{task.type}</span>
                      <div className="text-[10px] text-slate-400 font-mono">{task.location}</div>
                    </td>

                    {/* PRIORITY */}
                    <td className="py-3.5 px-4">
                      {renderPriorityBadge(task.priority)}
                    </td>

                    {/* WAREHOUSE */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{task.warehouse || 'Pune Hub'}</div>
                      <div className="text-[10px] text-slate-400">Zone A • Dock 1</div>
                    </td>

                    {/* STATUS */}
                    <td className="py-3.5 px-4">
                      <StatusPill status={task.status} />
                    </td>

                    {/* SLA */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 font-semibold text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{task.sla || '12 min remaining'}</span>
                      </div>
                    </td>

                    {/* ACTION */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedTaskForModal(task)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-[11px] cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          onClick={() => {
                            setAssignModalTask(task);
                            setSelectedWorkerId(task.workerId || 'WRK-102');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-semibold text-[11px] cursor-pointer"
                        >
                          Assign
                        </button>
                        <button
                          onClick={() => {
                            setReassignModalTask(task);
                            setSelectedWorkerId(task.workerId === 'WRK-102' ? 'WRK-103' : 'WRK-102');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 font-semibold text-[11px] cursor-pointer"
                        >
                          Reassign
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Available Floor Workers Roster */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h3 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-purple-600" />
          <span>Warehouse Floor Staff Availability Roster</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {workers.map((worker) => (
            <div
              key={worker.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:border-purple-200 transition-all space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-900">{worker.name}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    worker.status === 'Available'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {worker.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">{worker.role}</div>
              <div className="text-[10px] font-mono text-slate-400">ID: {worker.id} • Pune Hub</div>
            </div>
          ))}
        </div>
      </div>

      {/* ASSIGN TASK MODAL (Item 10 in spec) */}
      {assignModalTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-600" />
                <span>Assign Fulfilment Task</span>
              </h3>
              <button
                onClick={() => setAssignModalTask(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 border border-slate-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Task:</span>
                  <span className="font-mono font-bold text-purple-700">{assignModalTask.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Warehouse:</span>
                  <span className="font-medium text-slate-800">Pune Hub</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Required Operation:</span>
                  <span className="font-semibold text-slate-800">{assignModalTask.type}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Priority:</span>
                  <div>{renderPriorityBadge(assignModalTask.priority)}</div>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span className="font-mono text-slate-700">{assignModalTask.location}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Select Authoritative Worker:
                </label>
                <div className="space-y-2">
                  {workers.map((w) => (
                    <label
                      key={w.id}
                      className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedWorkerId === w.id
                          ? 'border-purple-600 bg-purple-50/50 text-purple-900'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="worker"
                          value={w.id}
                          checked={selectedWorkerId === w.id}
                          onChange={() => setSelectedWorkerId(w.id)}
                          className="text-purple-600"
                        />
                        <div>
                          <div className="font-bold text-xs">{w.name}</div>
                          <div className="text-[10px] text-slate-500">{w.role}</div>
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          w.status === 'Available' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {w.status}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignModalTask(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAssignSubmit}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-xs"
              >
                Assign Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REASSIGN TASK MODAL */}
      {reassignModalTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Reassign Task {reassignModalTask.id}</h3>
              <button
                onClick={() => setReassignModalTask(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Current assigned worker: <strong className="text-slate-900">{reassignModalTask.worker || 'Rohit Kumar'}</strong>
              </p>
              <div className="space-y-2">
                {workers.map((w) => (
                  <label
                    key={w.id}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer ${
                      selectedWorkerId === w.id ? 'border-amber-600 bg-amber-50/50' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="reassign_worker"
                        value={w.id}
                        checked={selectedWorkerId === w.id}
                        onChange={() => setSelectedWorkerId(w.id)}
                      />
                      <span className="font-bold">{w.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{w.status}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setReassignModalTask(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReassignSubmit}
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
              >
                Confirm Reassignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW TASK MODAL */}
      {selectedTaskForModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedTaskForModal.id} Details</h3>
                <span className="text-[11px] text-slate-500 font-mono">Order: {selectedTaskForModal.orderId}</span>
              </div>
              <button
                onClick={() => setSelectedTaskForModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Product:</span>
                <span className="font-bold text-slate-800">{selectedTaskForModal.product}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">SKU:</span>
                <span className="font-mono text-purple-700">{selectedTaskForModal.sku || 'SKU-501'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Location:</span>
                <span className="font-mono text-slate-800">{selectedTaskForModal.location}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Quantity:</span>
                <span className="font-bold text-slate-800">{selectedTaskForModal.quantity || 1} units</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Status:</span>
                <StatusPill status={selectedTaskForModal.status} />
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Assigned Worker:</span>
                <span className="font-medium text-slate-800">{selectedTaskForModal.worker || 'Rohit Kumar'}</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setSelectedTaskForModal(null)}
                className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

