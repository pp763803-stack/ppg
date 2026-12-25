import { useEffect, useState } from 'react';
import {
  NETWORK_DEVICES,
  SIMULATION_HOPS,
  type TrafficMode,
} from '../data/slidesData';

const MODE_ORDER: TrafficMode[] = ['legit', 'phish', 'spam'];

const PALETTE_DEVICES: { label: string; targets: string[] }[] = [
  { label: '2911', targets: ['Router0', 'Router1'] },
  { label: '2960-24TT', targets: ['Switch0', 'Switch1'] },
  { label: 'ASA 5505', targets: ['ASA 5505'] },
  { label: 'PC-PT', targets: ['Sender-PC', 'Receiver-PC'] },
  { label: 'Server-PT', targets: ['Mail-Server'] },
];

export function PacketTracerSection() {
  const [mode, setMode] = useState<TrafficMode>('legit');
  const [running, setRunning] = useState(true);
  const [step, setStep] = useState(0);
  const [workspaceTab, setWorkspaceTab] = useState<'logical' | 'physical'>('logical');
  const [simMode, setSimMode] = useState<'realtime' | 'simulation'>('simulation');
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [highlightPalette, setHighlightPalette] = useState<string | null>(null);

  const hops = SIMULATION_HOPS[mode];
  const safeStep = step % hops.length;
  const currentHop = hops[safeStep];
  const isFinalHop = safeStep === hops.length - 1;

  useEffect(() => {
    if (!running) return;
    const intervalMs = simMode === 'realtime' ? 520 : 1050;
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % SIMULATION_HOPS[mode].length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [running, mode, simMode]);

  const handleModeChange = (nextMode: TrafficMode) => {
    setMode(nextMode);
    setStep(0);
    setSelectedDevice(null);
  };

  const handleRestartPdu = () => {
    setStep(0);
    setSelectedDevice(null);
    setRunning(true);
  };

  const handleCycleComplexPdu = () => {
    const nextIdx = (MODE_ORDER.indexOf(mode) + 1) % MODE_ORDER.length;
    handleModeChange(MODE_ORDER[nextIdx]);
    setRunning(true);
  };

  const handleForward = () => {
    setRunning(false);
    setSelectedDevice(null);
    setStep((prev) => (prev + 1) % hops.length);
  };

  const handleBack = () => {
    setRunning(false);
    setSelectedDevice(null);
    setStep((prev) => (prev - 1 + hops.length) % hops.length);
  };

  const handleSelectDevice = (deviceKey: string) => {
    setSelectedDevice((prev) => (prev === deviceKey ? null : deviceKey));
    setHighlightPalette(null);
  };

  const highlightedNames = new Set<string>();
  if (selectedDevice) highlightedNames.add(selectedDevice);
  if (highlightPalette) {
    const match = PALETTE_DEVICES.find((item) => item.label === highlightPalette);
    match?.targets.forEach((t) => highlightedNames.add(t));
  }

  const packetFill = mode === 'legit' ? '#16A34A' : mode === 'phish' ? '#DC2626' : '#D97706';

  const statusText = isFinalHop
    ? mode === 'legit'
      ? 'DELIVERED · CLEAN MAIL'
      : mode === 'phish'
        ? 'QUARANTINED · PHISHING'
        : 'DROPPED · SPAM'
    : 'RUNNING · SMTP/25';

  const statusBadgeClass = isFinalHop
    ? mode === 'legit'
      ? 'bg-emerald-600 text-white'
      : 'bg-red-600 text-white'
    : 'bg-blue-600 text-white';

  const inspectedDevice = selectedDevice ? NETWORK_DEVICES[selectedDevice] : null;

  return (
    <section
      id="simulation"
      className="w-full py-5 lg:py-6"
    >
      <div className="max-w-[1280px] mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1">
              Network Architecture · Cisco Packet Tracer
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
              Live Perimeter Firewall &amp; DMZ Simulation
            </h2>
            <p className="text-sm text-slate-600 mt-1 leading-relaxed">
              Switch scenarios to trace clean mail, quarantined phishing, and ASA-dropped spam. Click any device to inspect its role.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleModeChange('legit')}
              className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'legit'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
              }`}
            >
              Clean Mail
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('phish')}
              className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'phish'
                  ? 'bg-red-600 text-white border-red-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-red-400'
              }`}
            >
              Phishing
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('spam')}
              className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'spam'
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
              }`}
            >
              Bulk Spam
            </button>
          </div>
        </div>

        {/* Authentic Cisco Packet Tracer Desktop Window */}
        <div className="w-full overflow-x-auto rounded-xl border border-slate-400 shadow-lg bg-[#E8EAED]">
          <div className="min-w-[960px] flex flex-col select-none">
            {/* Window Title Bar */}
            <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#1B365D] text-white text-xs">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <rect width="16" height="16" rx="3" fill="#00BCEB" />
                  <path
                    d="M3 10V6M6 12V4M9 11V5M12 12V4M14 9V7"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-semibold tracking-tight">
                  Cisco Packet Tracer — Email_Spam_Phishing_Detection.pkt
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="px-2 py-0.5 rounded bg-white/10 capitalize">{workspaceTab}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/85 text-white font-semibold">
                  {running ? 'LIVE' : 'PAUSED'}
                </span>
              </div>
            </div>

            {/* Classic Menu Bar */}
            <div className="flex items-center gap-5 px-3.5 py-1 bg-[#F3F4F6] border-b border-slate-300 text-[11px] text-slate-700">
              {['File', 'Edit', 'Options', 'View', 'Tools', 'Extensions', 'Window', 'Help'].map(
                (item) => (
                  <span key={item} className="hover:text-slate-950 transition-colors cursor-default">
                    {item}
                  </span>
                ),
              )}
            </div>

            {/* Main Toolbar + Scenario Selector */}
            <div className="flex items-center justify-between px-3.5 py-2 bg-[#E5E7EB] border-b border-slate-300 gap-4">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 pr-2 border-r border-slate-300">
                  <button
                    type="button"
                    onClick={handleRestartPdu}
                    className="w-6 h-6 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Reset Simulation"
                    aria-label="Reset Simulation"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M4 2h5l3 3v9H4V2z" />
                      <path d="M9 2v3h3" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="w-6 h-6 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title={running ? 'Pause Simulation' : 'Resume Simulation'}
                    aria-label={running ? 'Pause Simulation' : 'Resume Simulation'}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M3 2h8l2 2v10H3V2z" />
                      <path d="M5 2v4h5V2M5 10h6v4H5z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDevice('Mail-Server')}
                    className="w-6 h-6 rounded bg-white border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-50 cursor-pointer"
                    title="Inspect Mail-Server"
                    aria-label="Inspect Mail-Server"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="7" cy="7" r="4.5" />
                      <path d="M10.5 10.5L14 14" />
                    </svg>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 pl-1">
                  <button
                    type="button"
                    onClick={handleRestartPdu}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-300 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-block w-3 h-2 bg-emerald-500 border border-slate-600 rounded-[1px]" />
                    Add Simple PDU (P)
                  </button>
                  <button
                    type="button"
                    onClick={handleCycleComplexPdu}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white border border-slate-300 text-[11px] font-medium text-slate-600 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-block w-3 h-2 bg-amber-400 border border-slate-600 rounded-[1px]" />
                    Complex PDU
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="traffic-type" className="text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                  Test Traffic:
                </label>
                <select
                  id="traffic-type"
                  aria-label="Email traffic type"
                  value={mode}
                  onChange={(e) => handleModeChange(e.target.value as TrafficMode)}
                  className="px-2.5 py-1 rounded bg-white border border-slate-400 text-[11px] font-medium text-slate-800 cursor-pointer"
                >
                  <option value="legit">Legitimate Email (SMTP/25 · SPF/DKIM Pass)</option>
                  <option value="phish">Phishing Email (Spoofed Domain · DMARC Fail)</option>
                  <option value="spam">Bulk Spam (Blacklisted IP · ASA Drop)</option>
                </select>
                <div
                  className={`font-mono-tech text-[10px] font-semibold px-2.5 py-1 rounded whitespace-nowrap ${statusBadgeClass}`}
                >
                  {statusText}
                </div>
              </div>
            </div>

            {/* Workspace Mode Bar */}
            <div className="flex items-center justify-between px-3.5 py-1.5 bg-[#DCE0E5] border-b border-slate-300 text-[11px]">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('logical')}
                  className={`px-3 py-0.5 rounded-t cursor-pointer transition-colors ${
                    workspaceTab === 'logical'
                      ? 'bg-white border border-b-0 border-slate-300 font-semibold text-slate-800'
                      : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Logical
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('physical')}
                  className={`px-3 py-0.5 rounded-t cursor-pointer transition-colors ${
                    workspaceTab === 'physical'
                      ? 'bg-white border border-b-0 border-slate-300 font-semibold text-slate-800'
                      : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Physical
                </button>
                <span className="ml-3 text-[10px] text-slate-600 font-mono-tech">
                  {workspaceTab === 'logical'
                    ? '[Root] > Email_Filter_Topology'
                    : '[Intercity] > Corporate_Campus > Main_Wiring_Closet'}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tech text-[10px] text-slate-700">
                  Time: <strong>{currentHop.time} sec</strong>
                </span>
                <div className="flex items-center rounded overflow-hidden border border-slate-400">
                  <button
                    type="button"
                    onClick={() => setSimMode('realtime')}
                    className={`px-2.5 py-0.5 text-[10px] cursor-pointer transition-colors ${
                      simMode === 'realtime'
                        ? 'bg-[#0078D7] text-white font-semibold'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Realtime
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimMode('simulation')}
                    className={`px-2.5 py-0.5 text-[10px] cursor-pointer transition-colors ${
                      simMode === 'simulation'
                        ? 'bg-[#0078D7] text-white font-semibold'
                        : 'bg-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Simulation
                  </button>
                </div>
              </div>
            </div>

            {/* Main Split: Topology Canvas + Simulation Panel */}
            <div className="flex h-[390px] xl:h-[435px]">
              {workspaceTab === 'logical' ? (
                <div className="flex-1 bg-white relative flex items-center justify-center overflow-hidden border-r border-slate-300">
                  <svg
                    viewBox="0 0 840 390"
                    className="w-full h-full"
                    role="img"
                    aria-label="Live Cisco Packet Tracer simulation"
                  >
                    <defs>
                      <pattern id="pt-grid-web" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="840" height="390" fill="url(#pt-grid-web)" />

                    {/* Packet Tracer Subnet Clusters */}
                    <rect
                      x="18"
                      y="18"
                      width="224"
                      height="354"
                      rx="8"
                      fill="#F8FAFC"
                      fillOpacity="0.85"
                      stroke="#CBD5E1"
                      strokeDasharray="4 3"
                    />
                    <text x="28" y="36" fontSize="10" fontWeight="700" fill="#475569">
                      Sender LAN · 192.168.1.0/24
                    </text>

                    <rect
                      x="260"
                      y="18"
                      width="320"
                      height="354"
                      rx="8"
                      fill="#EFF6FF"
                      fillOpacity="0.65"
                      stroke="#93C5FD"
                      strokeDasharray="4 3"
                    />
                    <text x="270" y="36" fontSize="10" fontWeight="700" fill="#1E40AF">
                      Perimeter ASA &amp; DMZ · 192.168.10.0/24
                    </text>

                    <rect
                      x="598"
                      y="18"
                      width="224"
                      height="354"
                      rx="8"
                      fill="#F0FDF4"
                      fillOpacity="0.7"
                      stroke="#86EFAC"
                      strokeDasharray="4 3"
                    />
                    <text x="608" y="36" fontSize="10" fontWeight="700" fill="#166534">
                      Receiver LAN · 192.168.2.0/24
                    </text>

                    {/* Physical Links */}
                    <line x1="80" y1="105" x2="170" y2="195" stroke="#1E293B" strokeWidth="2" />
                    <line x1="170" y1="195" x2="170" y2="295" stroke="#1E293B" strokeWidth="2" />
                    <path
                      d="M 196 295 L 240 295 L 250 286 L 260 304 L 270 295 L 308 295"
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="2.2"
                    />
                    <line x1="335" y1="295" x2="420" y2="125" stroke="#1E293B" strokeWidth="2" />
                    <line x1="420" y1="125" x2="510" y2="295" stroke="#1E293B" strokeWidth="2" />
                    <line x1="362" y1="295" x2="484" y2="295" stroke="#1E293B" strokeWidth="2" />
                    <line x1="510" y1="295" x2="665" y2="195" stroke="#1E293B" strokeWidth="2" />
                    <line x1="665" y1="195" x2="755" y2="105" stroke="#1E293B" strokeWidth="2" />

                    {/* Green Link Status Triangles */}
                    <polygon points="104,125 112,127 106,133" fill="#16A34A" />
                    <polygon points="146,167 140,173 148,175" fill="#16A34A" />
                    <polygon points="170,218 166,225 174,225" fill="#16A34A" />
                    <polygon points="170,266 166,259 174,259" fill="#16A34A" />
                    <polygon points="208,295 215,291 215,299" fill="#16A34A" />
                    <polygon points="300,295 293,291 293,299" fill="#16A34A" />
                    <polygon points="350,262 346,269 354,268" fill="#16A34A" />
                    <polygon points="402,160 398,153 406,154" fill="#16A34A" />
                    <polygon points="438,160 434,153 442,154" fill="#16A34A" />
                    <polygon points="492,262 488,269 496,268" fill="#16A34A" />
                    <polygon points="370,295 377,291 377,299" fill="#16A34A" />
                    <polygon points="476,295 469,291 469,299" fill="#16A34A" />
                    <polygon points="540,275 535,281 543,281" fill="#16A34A" />
                    <polygon points="635,215 628,216 633,222" fill="#16A34A" />
                    <polygon points="688,172 682,174 687,180" fill="#16A34A" />
                    <polygon points="732,128 726,130 731,136" fill="#16A34A" />

                    {/* Interface Port Labels */}
                    <text x="108" y="122" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0</text>
                    <text x="130" y="182" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0/1</text>
                    <text x="178" y="232" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0/24</text>
                    <text x="178" y="264" fontSize="8.5" className="font-mono-tech" fill="#475569">Gig0/0</text>
                    <text x="206" y="286" fontSize="8.5" className="font-mono-tech" fill="#B91C1C">Se0/0/0</text>
                    <text x="276" y="286" fontSize="8.5" className="font-mono-tech" fill="#B91C1C">Eth0/0</text>
                    <text x="356" y="256" fontSize="8.5" className="font-mono-tech" fill="#475569">Eth0/2</text>
                    <text x="382" y="176" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0</text>
                    <text x="444" y="176" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa1</text>
                    <text x="498" y="256" fontSize="8.5" className="font-mono-tech" fill="#475569">Gig0/2</text>
                    <text x="372" y="311" fontSize="8.5" className="font-mono-tech" fill="#475569">Eth0/1</text>
                    <text x="448" y="311" fontSize="8.5" className="font-mono-tech" fill="#475569">Gig0/0</text>
                    <text x="538" y="266" fontSize="8.5" className="font-mono-tech" fill="#475569">Gig0/1</text>
                    <text x="615" y="210" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0/24</text>
                    <text x="692" y="182" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0/1</text>
                    <text x="728" y="118" fontSize="8.5" className="font-mono-tech" fill="#475569">Fa0</text>

                    {/* Devices */}
                    <g transform="translate(80,105)" className="cursor-pointer" onClick={() => handleSelectDevice('Sender-PC')}>
                      {highlightedNames.has('Sender-PC') && (
                        <circle r="34" fill="#3B82F6" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <text x="0" y="-42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Sender-PC</text>
                      <text x="0" y="-30" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">192.168.1.10</text>
                      <rect x="-20" y="-22" width="40" height="28" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />
                      <rect x="-16" y="-18" width="32" height="20" fill="#2563EB" />
                      <rect x="-6" y="6" width="12" height="5" fill="#64748B" />
                      <rect x="-14" y="11" width="28" height="4" rx="1" fill="#475569" />
                    </g>

                    <g transform="translate(170,195)" className="cursor-pointer" onClick={() => handleSelectDevice('Switch0')}>
                      {highlightedNames.has('Switch0') && (
                        <circle r="34" fill="#3B82F6" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <polygon points="-24,-10 24,-10 28,-3 28,11 -20,11 -24,4" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.5" />
                      <path d="M-12,-4 L10,-4 M10,-4 L6,-7 M10,-4 L6,-1 M12,4 L-10,4 M-10,4 L-6,1 M-10,4 L-6,7" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
                      <text x="0" y="24" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Switch0</text>
                    </g>

                    <g transform="translate(170,295)" className="cursor-pointer" onClick={() => handleSelectDevice('Router0')}>
                      {highlightedNames.has('Router0') && (
                        <circle r="34" fill="#3B82F6" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <ellipse cx="0" cy="6" rx="23" ry="11" fill="#0369A1" stroke="#0C4A6E" strokeWidth="1.5" />
                      <rect x="-23" y="-6" width="46" height="12" fill="#0369A1" />
                      <ellipse cx="0" cy="-6" rx="23" ry="11" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="1.5" />
                      <path d="M-10,-9 L10,-3 M10,-9 L-10,-3" stroke="#FFFFFF" strokeWidth="1.8" />
                      <text x="0" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Router0</text>
                      <text x="0" y="42" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">192.168.1.1</text>
                    </g>

                    <g transform="translate(335,295)" className="cursor-pointer" onClick={() => handleSelectDevice('ASA 5505')}>
                      {highlightedNames.has('ASA 5505') && (
                        <circle r="36" fill="#DC2626" fillOpacity="0.12" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <rect x="-25" y="-17" width="50" height="34" rx="3" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
                      <path d="M-25,-6 L25,-6 M-25,6 L25,6 M-8,-17 L-8,-6 M8,-17 L8,-6 M0,-6 L0,6 M-12,6 L-12,17 M12,6 L12,17" stroke="#FCA5A5" strokeWidth="1.2" />
                      <text x="0" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">ASA 5505</text>
                      <text x="0" y="42" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">ACL + SMTP</text>
                    </g>

                    <g transform="translate(420,125)" className="cursor-pointer" onClick={() => handleSelectDevice('Mail-Server')}>
                      {highlightedNames.has('Mail-Server') && (
                        <circle r="38" fill="#1E40AF" fillOpacity="0.12" stroke="#1E40AF" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <text x="0" y="-44" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Mail-Server (DMZ)</text>
                      <text x="0" y="-32" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">192.168.10.2</text>
                      <rect x="-18" y="-26" width="36" height="52" rx="3" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="1.5" />
                      <line x1="-11" y1="-15" x2="11" y2="-15" stroke="#93C5FD" strokeWidth="2" />
                      <line x1="-11" y1="-7" x2="11" y2="-7" stroke="#93C5FD" strokeWidth="2" />
                      <line x1="-11" y1="1" x2="11" y2="1" stroke="#93C5FD" strokeWidth="2" />
                      <circle cx="8" cy="14" r="2.8" fill="#4ADE80" />
                    </g>

                    <g transform="translate(510,295)" className="cursor-pointer" onClick={() => handleSelectDevice('Router1')}>
                      {highlightedNames.has('Router1') && (
                        <circle r="34" fill="#3B82F6" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <ellipse cx="0" cy="6" rx="23" ry="11" fill="#0369A1" stroke="#0C4A6E" strokeWidth="1.5" />
                      <rect x="-23" y="-6" width="46" height="12" fill="#0369A1" />
                      <ellipse cx="0" cy="-6" rx="23" ry="11" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="1.5" />
                      <path d="M-10,-9 L10,-3 M10,-9 L-10,-3" stroke="#FFFFFF" strokeWidth="1.8" />
                      <text x="0" y="30" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Router1</text>
                      <text x="0" y="42" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">192.168.2.1</text>
                    </g>

                    <g transform="translate(665,195)" className="cursor-pointer" onClick={() => handleSelectDevice('Switch1')}>
                      {highlightedNames.has('Switch1') && (
                        <circle r="34" fill="#3B82F6" fillOpacity="0.14" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <polygon points="-24,-10 24,-10 28,-3 28,11 -20,11 -24,4" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.5" />
                      <path d="M-12,-4 L10,-4 M10,-4 L6,-7 M10,-4 L6,-1 M12,4 L-10,4 M-10,4 L-6,1 M-10,4 L-6,7" stroke="#FFFFFF" strokeWidth="1.4" fill="none" />
                      <text x="0" y="24" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Switch1</text>
                    </g>

                    <g transform="translate(755,105)" className="cursor-pointer" onClick={() => handleSelectDevice('Receiver-PC')}>
                      {highlightedNames.has('Receiver-PC') && (
                        <circle r="34" fill="#10B981" fillOpacity="0.16" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 2" />
                      )}
                      <text x="0" y="-42" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">Receiver-PC</text>
                      <text x="0" y="-30" textAnchor="middle" fontSize="9.5" className="font-mono-tech" fill="#475569">192.168.2.20</text>
                      <rect x="-20" y="-22" width="40" height="28" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />
                      <rect x="-16" y="-18" width="32" height="20" fill="#10B981" />
                      <rect x="-6" y="6" width="12" height="5" fill="#64748B" />
                      <rect x="-14" y="11" width="28" height="4" rx="1" fill="#475569" />
                    </g>

                    {/* Live Animated PDU Envelope */}
                    <g
                      className="motion-safe-transform pointer-events-none"
                      style={{
                        transform: `translate(${currentHop.x}px, ${currentHop.y}px)`,
                        transition: simMode === 'realtime' ? 'transform 340ms ease-in-out' : 'transform 650ms ease-in-out',
                      }}
                    >
                      <rect
                        x="-13"
                        y="-9"
                        width="26"
                        height="18"
                        rx="2"
                        fill={packetFill}
                        stroke="#1E293B"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M-12,-8 L0,2 L12,-8"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="1.6"
                      />
                    </g>

                    {/* Drop / Quarantine Badge */}
                    {isFinalHop && mode !== 'legit' && (
                      <g transform={`translate(${currentHop.x}, ${currentHop.y - 44})`}>
                        <rect
                          x="-62"
                          y="-11"
                          width="124"
                          height="20"
                          rx="4"
                          fill="#DC2626"
                          stroke="#7F1D1D"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#FFFFFF"
                        >
                          {mode === 'phish' ? 'QUARANTINED' : 'DROPPED BY ASA'}
                        </text>
                      </g>
                    )}
                  </svg>
                </div>
              ) : (
                <div className="flex-1 bg-[#F4F6F8] p-5 border-r border-slate-300 overflow-auto slim-scroll">
                  <div className="grid grid-cols-3 gap-4 h-full">
                    {[
                      {
                        zone: 'External Sender Site',
                        subnet: '192.168.1.0/24',
                        items: ['Sender-PC', 'Switch0', 'Router0'],
                      },
                      {
                        zone: 'Main Wiring Closet (DMZ)',
                        subnet: '192.168.10.0/24',
                        items: ['ASA 5505', 'Mail-Server'],
                      },
                      {
                        zone: 'Corporate Office LAN',
                        subnet: '192.168.2.0/24',
                        items: ['Router1', 'Switch1', 'Receiver-PC'],
                      },
                    ].map((rack) => (
                      <div
                        key={rack.zone}
                        className="rounded-lg bg-white border border-slate-300 flex flex-col overflow-hidden"
                      >
                        <div className="bg-slate-800 text-white px-3 py-2 flex items-center justify-between">
                          <span className="text-[11px] font-bold">{rack.zone}</span>
                          <span className="font-mono-tech text-[9.5px] text-slate-300">
                            {rack.subnet}
                          </span>
                        </div>
                        <div className="p-3 flex flex-col gap-2.5 flex-1">
                          {rack.items.map((key) => {
                            const dev = NETWORK_DEVICES[key];
                            const isSelected = selectedDevice === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => handleSelectDevice(key)}
                                className={`text-left p-3 rounded border cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-blue-50 border-blue-500'
                                    : 'bg-slate-50 border-slate-200 hover:border-slate-400'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-slate-900">
                                    {dev.name}
                                  </span>
                                  <span className="font-mono-tech text-[9.5px] text-slate-500">
                                    {dev.model}
                                  </span>
                                </div>
                                <div className="font-mono-tech text-[10px] text-blue-700 mt-0.5">
                                  {dev.ip}
                                </div>
                                <div className="text-[10px] text-slate-600 mt-1 leading-snug">
                                  {dev.interfaces}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Right-Hand Simulation Panel */}
              <aside className="w-[340px] bg-[#ECEEF2] flex flex-col justify-between p-3 text-[11px] shrink-0">
                <div className="flex flex-col min-h-0 flex-1">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-300">
                    <span className="font-bold text-slate-800">Simulation Panel</span>
                    <span className="font-mono-tech text-[10px] font-semibold text-blue-700">
                      Event {safeStep + 1}/{hops.length}
                    </span>
                  </div>

                  <div className="mt-2 font-semibold text-slate-700 text-[10px] uppercase tracking-wide">
                    Event List
                  </div>
                  <div className="mt-1 flex-1 bg-white border border-slate-400 rounded-sm overflow-hidden flex flex-col min-h-0">
                    <div className="grid grid-cols-12 bg-[#E5E7EB] border-b border-slate-300 px-1.5 py-1 text-[9.5px] font-bold text-slate-700 shrink-0">
                      <span className="col-span-2">Time</span>
                      <span className="col-span-3">Last Dev</span>
                      <span className="col-span-3">At Dev</span>
                      <span className="col-span-2">Type</span>
                      <span className="col-span-2 text-center">Info</span>
                    </div>
                    <div className="flex-1 overflow-y-auto slim-scroll divide-y divide-slate-200 font-mono-tech text-[9.5px] text-slate-800">
                      {hops.slice(0, safeStep + 1).map((h, i) => {
                        const isCurrent = i === safeStep;
                        const isDrop = h.info === 'DROP';
                        return (
                          <button
                            key={`${mode}-${i}`}
                            type="button"
                            onClick={() => {
                              setRunning(false);
                              setSelectedDevice(null);
                              setStep(i);
                            }}
                            className={`w-full text-left grid grid-cols-12 px-1.5 py-1.5 items-center cursor-pointer hover:bg-blue-50/70 transition-colors ${
                              isCurrent ? 'bg-blue-50 font-semibold' : ''
                            }`}
                          >
                            <span className="col-span-2">{h.time}</span>
                            <span className="col-span-3 truncate">{h.last}</span>
                            <span className="col-span-3 truncate">{h.at}</span>
                            <span className="col-span-2">{h.type}</span>
                            <span
                              className={`col-span-2 text-center font-bold ${
                                isDrop
                                  ? 'text-red-600'
                                  : h.info === 'OK' || h.info === 'PASS'
                                    ? 'text-emerald-600'
                                    : 'text-blue-700'
                              }`}
                            >
                              {h.info}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Play Controls */}
                  <div className="mt-2.5 bg-[#E5E7EB] border border-slate-300 rounded-sm p-2 shrink-0">
                    <div className="text-[10px] font-semibold text-slate-600 mb-1.5">
                      Play Controls
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={handleBack}
                        className="px-2 py-1.5 rounded-sm bg-white border border-slate-400 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        ◀ Back
                      </button>
                      <button
                        type="button"
                        onClick={() => setRunning((r) => !r)}
                        className="px-2 py-1.5 rounded-sm bg-[#0078D7] border border-[#005A9E] text-[10px] font-semibold text-white hover:bg-[#006CBE] cursor-pointer whitespace-nowrap"
                      >
                        {running ? 'Pause' : 'Auto Play'}
                      </button>
                      <button
                        type="button"
                        onClick={handleForward}
                        className="px-2 py-1.5 rounded-sm bg-white border border-slate-400 text-[10px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                      >
                        Forward ▶
                      </button>
                    </div>
                  </div>

                  {/* Live PDU or Clicked Device Inspection */}
                  <div className="mt-2.5 bg-slate-900 text-slate-100 rounded-sm p-2.5 shrink-0 min-h-[78px]">
                    {inspectedDevice ? (
                      <>
                        <div className="flex items-center justify-between text-[9.5px] border-b border-slate-700 pb-1 mb-1">
                          <span className="font-mono-tech font-semibold text-sky-400">
                            {inspectedDevice.name} · {inspectedDevice.model}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedDevice(null)}
                            className="font-mono-tech text-slate-400 hover:text-white cursor-pointer"
                          >
                            PDU ✕
                          </button>
                        </div>
                        <div className="font-mono-tech text-[10px] leading-snug text-slate-200">
                          <span className="text-emerald-300">{inspectedDevice.ip}</span> —{' '}
                          {inspectedDevice.role}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-[9.5px] border-b border-slate-700 pb-1 mb-1">
                          <span className="font-mono-tech font-semibold text-emerald-400">
                            PDU INSPECTION
                          </span>
                          <span className="font-mono-tech text-slate-400">{currentHop.layer}</span>
                        </div>
                        <div className="font-mono-tech text-[10px] leading-snug text-slate-200">
                          {currentHop.detail}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </aside>
            </div>

            {/* Bottom Device Palette Bar */}
            <div className="flex items-center justify-between px-3.5 py-2 bg-[#DCE0E5] border-t border-slate-300 text-[10px] text-slate-700">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceTab('logical');
                    setHighlightPalette('2911');
                  }}
                  className="px-2 py-0.5 rounded bg-white border border-slate-400 font-semibold text-blue-800 cursor-pointer hover:bg-blue-50 whitespace-nowrap"
                >
                  Network Devices
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setWorkspaceTab('logical');
                    setHighlightPalette('PC-PT');
                  }}
                  className="px-2 py-0.5 rounded bg-slate-200 border border-slate-300 cursor-pointer hover:bg-white whitespace-nowrap"
                >
                  End Devices
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHighlightPalette(null);
                    setSelectedDevice(null);
                  }}
                  className="px-2 py-0.5 rounded bg-slate-200 border border-slate-300 cursor-pointer hover:bg-white whitespace-nowrap"
                >
                  Connections ⚡
                </button>
                <span className="text-slate-400">|</span>
                {PALETTE_DEVICES.map((device) => {
                  const active = highlightPalette === device.label;
                  return (
                    <button
                      key={device.label}
                      type="button"
                      onClick={() => {
                        setHighlightPalette((prev) =>
                          prev === device.label ? null : device.label,
                        );
                        setSelectedDevice(null);
                      }}
                      className={`font-mono-tech px-2 py-0.5 rounded border cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-blue-600 text-white border-blue-700'
                          : 'bg-white border-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {device.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-tech text-[10px] text-slate-600 whitespace-nowrap">
                Visible Events: SMTP, TCP, DNS
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
