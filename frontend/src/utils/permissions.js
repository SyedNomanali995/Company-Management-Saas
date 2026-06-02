export const ROUTE_ACCESS = {
  '/dashboard': ['Super Admin', 'Admin', 'HR', 'Manager'],
  '/dashboard/tracker': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/employees': ['Super Admin', 'Admin', 'HR', 'Manager'],
  '/dashboard/notifications': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/projects': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/attendance': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/hr': ['Super Admin', 'Admin', 'HR'],
  '/dashboard/leaves': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/calendar': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
  '/dashboard/activities': ['Super Admin', 'Admin', 'HR', 'Manager', 'Employee'],
};

export const canAccessRoute = (role, path) => {
  if (path.startsWith('/dashboard/employees/')) {
    const allowed = ROUTE_ACCESS['/dashboard/employees'];
    return allowed ? allowed.includes(role) : true;
  }
  const basePath = path.split('/').slice(0, 3).join('/') || path;
  const allowed = ROUTE_ACCESS[basePath] || ROUTE_ACCESS[path];
  if (!allowed) return true;
  return allowed.includes(role);
};

export const getDefaultDashboardPath = (role) => {
  if (canAccessRoute(role, '/dashboard')) return '/dashboard';
  if (canAccessRoute(role, '/dashboard/tracker')) return '/dashboard/tracker';
  return '/dashboard/attendance';
};

export const filterNavItems = (items, role) => items.filter((item) => canAccessRoute(role, item.path));
