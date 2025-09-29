import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Building2,
  DollarSign,
  FileText,
  Settings,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles: string[];
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['SUPER_ADMIN', 'ADMIN', 'CASHIER'],
  },
  {
    label: 'Entreprises',
    href: '/companies',
    icon: Building2,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Employés',
    href: '/employees',
    icon: Users,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
  {
    label: 'Payruns',
    href: '/payruns',
    icon: DollarSign,
    roles: ['ADMIN', 'CASHIER'],
  },
  {
    label: 'Bulletins de paie',
    href: '/payslips',
    icon: FileText,
    roles: ['ADMIN', 'CASHIER'],
  },
  {
    label: 'Paramètres',
    href: '/settings',
    icon: Settings,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
];

export const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  const location = useLocation();
  const { user } = useAuthStore();

  const filteredNavItems = navItems.filter((item) =>
    user ? item.roles.includes(user.role) : false
  );

  return (
    <>
      {/* Mobile Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <AnimatePresence>
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: isOpen ? 0 : -300 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={cn(
            'fixed left-0 top-0 z-40 h-screen bg-sidebar border-r border-sidebar-border',
            'lg:relative lg:translate-x-0',
            isOpen ? 'w-64' : 'w-0 lg:w-20'
          )}
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center justify-center border-b border-sidebar-border px-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-2"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                {isOpen && (
                  <span className="text-lg font-bold text-sidebar-foreground">
                    PayManager
                  </span>
                )}
              </motion.div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-4">
              {filteredNavItems.map((item, index) => {
                const isActive = location.pathname === item.href || 
                  location.pathname.startsWith(item.href + '/');
                const Icon = item.icon;

                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={item.href}
                      className={cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                        isActive
                          ? 'bg-sidebar-accent text-sidebar-primary'
                          : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {isOpen && (
                        <>
                          <span className="flex-1">{item.label}</span>
                          {isActive && (
                            <ChevronRight className="h-4 w-4 text-sidebar-primary" />
                          )}
                        </>
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* User Info */}
            {user && (
              <div className="border-t border-sidebar-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-elegant text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  {isOpen && (
                    <div className="flex-1 overflow-hidden">
                      <p className="truncate text-sm font-medium text-sidebar-foreground">
                        {user.fullName}
                      </p>
                      <p className="truncate text-xs text-sidebar-foreground/60">
                        {user.role === 'SUPER_ADMIN' && 'Super Admin'}
                        {user.role === 'ADMIN' && 'Administrateur'}
                        {user.role === 'CASHIER' && 'Caissier'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      </AnimatePresence>
    </>
  );
};
