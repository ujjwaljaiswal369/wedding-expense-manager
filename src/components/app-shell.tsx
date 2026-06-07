'use client';

import { useAppStore } from '@/lib/store';
import type { AppScreen } from '@/lib/types';
import HomeScreen from '@/components/home-screen';
import DashboardScreen from '@/components/dashboard-screen';
import ExpenseListScreen from '@/components/expense-list-screen';
import { ReportsScreen } from '@/components/reports-screen';
import SettingsScreen from '@/components/settings-screen';
import { Home, Receipt, BarChart3, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import InstallPrompt from '@/components/install-prompt';

const NAV_ITEMS: { screen: AppScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { screen: 'dashboard', label: 'Home', icon: Home },
  { screen: 'expenses', label: 'Expenses', icon: Receipt },
  { screen: 'reports', label: 'Reports', icon: BarChart3 },
  { screen: 'settings', label: 'Settings', icon: Settings },
];

export default function AppShell() {
  const { currentScreen, setScreen, currentWedding } = useAppStore();

  // If no wedding, show home screen
  if (!currentWedding || currentScreen === 'home') {
    return <HomeScreen />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'expenses':
        return <ExpenseListScreen />;
      case 'reports':
        return <ReportsScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Main Content */}
      <main className="flex-1 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {NAV_ITEMS.map(({ screen, label, icon: Icon }) => {
            const isActive = currentScreen === screen;
            return (
              <button
                key={screen}
                onClick={() => setScreen(screen)}
                className={`flex flex-1 flex-col items-center gap-1 py-3 px-2 transition-colors ${
                  isActive
                    ? 'text-rose-500 dark:text-rose-400'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-1.5 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-rose-500 dark:bg-rose-400"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </div>
                <span className="text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Install Prompt for Android */}
      <InstallPrompt />
    </div>
  );
}
