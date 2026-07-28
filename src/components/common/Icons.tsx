import React from 'react';

interface IconProps { size?: number; className?: string; }
const I = ({ d, size = 16, cls = '', extra = '' }: { d: string; size?: number; cls?: string; extra?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cls}
    style={{ flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: extra || d }} />
);

export const DashboardIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>' />;
export const BriefcaseIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="12.01"/>' />;
export const UserIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' />;
export const LinkedInIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>' />;
export const StarIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' />;
export const CalendarIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>' />;
export const FileTextIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>' />;
export const BarChartIcon = ({ size = 16 }: IconProps) => <I size={size} d="" extra='<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>' />;
export const PlusIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>' />;
export const CheckIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<polyline points="20 6 9 17 4 12"/>' />;
export const XIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' />;
export const SearchIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>' />;
export const SendIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>' />;
export const EyeIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>' />;
export const TrashIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>' />;
export const UploadIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>' />;
export const DownloadIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>' />;
export const PrinterIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>' />;
export const SparklesIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z"/><path d="M5 3l.75 2.25L8 6l-2.25.75L5 9l-.75-2.25L2 6l2.25-.75L5 3z"/><path d="M19 13l.75 2.25L22 16l-2.25.75L19 19l-.75-2.25L16 16l2.25-.75L19 13z"/>' />;
export const ArrowRightIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>' />;
export const ZapIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' />;
export const LinkIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>' />;
export const CpuIcon = ({ size = 12 }: IconProps) => <I size={size} d="" extra='<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>' />;
export const WifiIcon = ({ size = 12 }: IconProps) => <I size={size} d="" extra='<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>' />;
export const LockIcon = ({ size = 11 }: IconProps) => <I size={size} d="" extra='<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' />;
export const MonitorIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<rect x="2" y="3" width="20" height="14" rx="2"/><polyline points="8 21 12 17 16 21"/>' />;
export const AlertTriangleIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>' />;
export const InfoIcon = ({ size = 14 }: IconProps) => <I size={size} d="" extra='<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>' />;
