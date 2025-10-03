import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Home, Building, Users, UserCheck, CreditCard, Settings, BarChart3, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/button.jsx';
import { authApi } from '../../api/auth';
import { useToast } from '../../hooks/use-toast';

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
    roles: ['SUPER_ADMIN', 'ADMIN', 'CASHIER'],
  },
  {
    label: 'Entreprises',
    href: '/companies',
    icon: Building,
    roles: ['SUPER_ADMIN'],
  },
  {
    label: 'Utilisateurs',
    href: '/users',
    icon: Users,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
  {
    label: 'Employés',
    href: '/employees',
    icon: UserCheck,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
  {
    label: 'Payruns',
    href: '/payruns',
    icon: CreditCard,
    roles: ['ADMIN', 'CASHIER', 'SUPER_ADMIN'],
  },
  {
    label: 'Paiements',
    href: '/payments',
    icon: CreditCard,
    roles: ['ADMIN', 'CASHIER', 'SUPER_ADMIN'],
  },
  {
    label: 'Paramètres',
    href: '/settings',
    icon: Settings,
    roles: ['SUPER_ADMIN', 'ADMIN'],
  },
];

export default function Sidebar({ onClose }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, selectedCompany } = useAuthStore();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      logout();
      toast({
        title: 'Déconnexion réussie',
        description: 'À bientôt !',
      });
      navigate('/login');
    } catch (error) {
      // Même en cas d'erreur, on déconnecte côté client
      logout();
      navigate('/login');
    }
  };

  const filteredNavItems = navItems.filter((item) => {
    if (!user) return false;

    // Check role access
    if (!item.roles.includes(user.role)) return false;

    // For SUPER_ADMIN, some items require company selection
    if (user.role === 'SUPER_ADMIN') {
      const companyRequiredItems = ['Employés', 'Payruns', 'Paiements'];
      if (companyRequiredItems.includes(item.label)) {
        return !!selectedCompany;
      }
    }

    return true;
  });

  return (
    <div className="flex h-full flex-col bg-card border-r border-border">
      {/* Header with Logo and Company Info */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          {/* Company Logo/Colors */}
          {selectedCompany ? (
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg text-white font-semibold text-sm shrink-0"
              style={{
                background: `linear-gradient(135deg, ${selectedCompany.primaryColor}, ${selectedCompany.secondaryColor})`
              }}
            >
              {selectedCompany.name.charAt(0)}
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold">
              💰
            </div>
          )}

          {!isCollapsed && (
            <div className="min-w-0">
              <h2 className="font-semibold text-sm truncate">
                {selectedCompany?.name || 'PayManager'}
              </h2>
              {selectedCompany && (
                <p className="text-xs text-muted-foreground truncate">
                  {selectedCompany.currency}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Exit Company Button */}
          {selectedCompany && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                useAuthStore.getState().setSelectedCompany(null);
                if (user?.role === 'SUPER_ADMIN') {
                  navigate('/companies');
                }
              }}
              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
              title="Sortir de l'entreprise"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}

          {/* Collapse Toggle - Desktop only */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex h-8 w-8 shrink-0"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>

          {/* Mobile Close */}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="lg:hidden h-8 w-8 shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3">
        {filteredNavItems.map((item) => {
          const isActive = location.pathname === item.href ||
            location.pathname.startsWith(item.href + '/');

          const IconComponent = item.icon;

          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose} // Close mobile menu on navigation
              className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent hover:text-accent-foreground ${
                isActive
                  ? 'bg-accent text-accent-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              <IconComponent className="h-5 w-5 shrink-0" />
              {!isCollapsed && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      {user && (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold text-sm shrink-0">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium">
                  {user.fullName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.role === 'SUPER_ADMIN' && 'Super Admin'}
                  {user.role === 'ADMIN' && 'Administrateur'}
                  {user.role === 'CASHIER' && 'Caissier'}
                </p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground hover:bg-accent"
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          )}

          {isCollapsed && (
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="icon"
              className="w-full h-8 text-muted-foreground hover:text-foreground hover:bg-accent"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}