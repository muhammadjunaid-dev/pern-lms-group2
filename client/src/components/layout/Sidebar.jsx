import {
  BookOpen,
  FolderKanban,
  LayoutDashboard,
  PlusCircle,
  UserRound,
  Bell,
  HelpCircle,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const STUDENT_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'My Profile', icon: UserRound, end: true },
  { to: '/courses', label: 'Course Catalog', icon: BookOpen, end: false },
  { to: '/notices', label: 'Notice Board', icon: Bell, end: true },
  { to: '/help', label: 'Help Center', icon: HelpCircle, end: true },
];

const INSTRUCTOR_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'My Profile', icon: UserRound, end: true },
  { to: '/instructor/courses', label: 'Manage Courses', icon: FolderKanban, end: true },
  { to: '/instructor/courses/new', label: 'Create Course', icon: PlusCircle, end: true },
  { to: '/courses', label: 'Course Catalog', icon: BookOpen, end: false },
  { to: '/notices', label: 'Notice Board', icon: Bell, end: true },
  { to: '/help', label: 'Help Center', icon: HelpCircle, end: true },
];

/**
 * Role-aware sidebar navigation for Student and Instructor portals.
 */
function Sidebar({ isOpen = false, onClose }) {
  const { user } = useAuth();
  const links = user?.role === 'instructor' ? INSTRUCTOR_LINKS : STUDENT_LINKS;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 lg:hidden">
          <span className="text-sm font-semibold text-slate-900">Navigation</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-4">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {user?.role === 'instructor' ? 'Instructor Menu' : 'Student Menu'}
          </p>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;