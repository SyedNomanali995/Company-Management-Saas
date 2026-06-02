import {
  Home,
  Users,
  Bell,
  Layers,
  Clock,
  Briefcase,
  CalendarDays,
  Activity,
  LineChart,
} from 'lucide-react';

export const NAV_ITEMS = [
  { label: 'Overview', shortLabel: 'Home', icon: Home, path: '/dashboard', mobilePrimary: true },
  { label: 'Employee Tracker', shortLabel: 'Tracker', icon: LineChart, path: '/dashboard/tracker', mobilePrimary: true },
  { label: 'Employees', shortLabel: 'Team', icon: Users, path: '/dashboard/employees', mobilePrimary: true },
  { label: 'Attendance', shortLabel: 'Clock', icon: Clock, path: '/dashboard/attendance', mobilePrimary: true },
  { label: 'Leave Requests', shortLabel: 'Leave', icon: CalendarDays, path: '/dashboard/leaves', mobilePrimary: true },
  { label: 'Notifications', shortLabel: 'Alerts', icon: Bell, path: '/dashboard/notifications' },
  { label: 'Projects', shortLabel: 'Projects', icon: Layers, path: '/dashboard/projects' },
  { label: 'HR', shortLabel: 'HR', icon: Briefcase, path: '/dashboard/hr' },
  { label: 'Calendar', shortLabel: 'Calendar', icon: CalendarDays, path: '/dashboard/calendar' },
  { label: 'Activities', shortLabel: 'Feed', icon: Activity, path: '/dashboard/activities' },
];

export const MOBILE_PRIMARY_NAV = NAV_ITEMS.filter((item) => item.mobilePrimary);
