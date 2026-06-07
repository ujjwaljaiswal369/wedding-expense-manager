'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import { useAppStore } from '@/lib/store';
import * as api from '@/lib/api';
import { toast } from 'sonner';
import Image from 'next/image';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  User,
  Heart,
  RefreshCw,
  Sun,
  Moon,
  LogOut,
  Copy,
  Check,
  AlertTriangle,
  Save,
  Clock,
  CloudOff,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function SettingsScreen() {
  const {
    userName,
    setUserName,
    currentWedding,
    setCurrentWedding,
    expenses,
    setExpenses,
    pendingChanges,
    clearPendingChanges,
    lastSyncTime,
    setLastSyncTime,
    setScreen,
  } = useAppStore();

  const { theme, setTheme } = useTheme();

  // Prevent hydration mismatch from theme-dependent rendering
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const [nameInput, setNameInput] = useState(userName);
  const [isSyncing, setIsSyncing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      toast.error('Name cannot be empty');
      return;
    }
    setUserName(trimmed);
    toast.success('Name updated successfully');
  };

  const handleCopyCode = async () => {
    if (!currentWedding) return;
    try {
      await navigator.clipboard.writeText(currentWedding.code);
      setCopied(true);
      toast.success('Wedding code copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy code');
    }
  };

  const handleSync = async () => {
    if (!currentWedding) return;
    setIsSyncing(true);
    try {
      const result = await api.syncData(currentWedding.id, pendingChanges);
      setExpenses(result.expenses);
      clearPendingChanges();
      setLastSyncTime(new Date().toISOString());
      toast.success('Data synced successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLeaveWedding = () => {
    setCurrentWedding(null);
    setExpenses([]);
    setScreen('home');
    toast.success('You have left the wedding');
  };

  const formatSyncTime = (time: string | null) => {
    if (!time) return 'Never';
    try {
      return new Date(time).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Never';
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <motion.div
      className="space-y-6 p-4 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header with 3D character */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <div className="relative h-14 w-14 shrink-0">
          <Image
            src="/character-couple.png"
            alt="Settings"
            fill
            className="object-contain"
          />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Settings
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage your profile, wedding &amp; preferences
          </p>
        </div>
      </motion.div>

      {/* Profile Section */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-lg">
                <User className="text-primary h-4 w-4" />
              </div>
              <CardTitle className="text-lg">Profile</CardTitle>
            </div>
            <CardDescription>Update your display name</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userName">Your Name</Label>
              <div className="flex gap-2">
                <Input
                  id="userName"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveName();
                  }}
                  className="flex-1"
                />
                <Button
                  onClick={handleSaveName}
                  size="sm"
                  className="gap-1.5 px-4"
                  disabled={nameInput.trim() === userName}
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
              {userName && (
                <p className="text-muted-foreground text-xs">
                  Currently:{' '}
                  <span className="text-foreground font-medium">{userName}</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Wedding Info Section */}
      {currentWedding && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="bg-rose-500/10 flex h-8 w-8 items-center justify-center rounded-lg">
                  <Heart className="h-4 w-4 text-rose-500" />
                </div>
                <CardTitle className="text-lg">Wedding Info</CardTitle>
              </div>
              <CardDescription>Your current wedding details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-muted-foreground text-sm font-medium">
                  Wedding Name
                </p>
                <p className="text-base font-semibold">
                  {currentWedding.name}
                </p>
              </div>

              <Separator />

              <div className="space-y-1">
                <p className="text-muted-foreground text-sm font-medium">
                  Wedding Code
                </p>
                <div className="flex items-center gap-2">
                  <code className="bg-muted rounded-md px-3 py-1.5 font-mono text-sm font-semibold tracking-wider">
                    {currentWedding.code}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 px-2.5"
                    onClick={handleCopyCode}
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                <p className="text-muted-foreground text-xs">
                  Share this code with others to join your wedding
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-muted-foreground text-sm font-medium">
                    Created By
                  </p>
                  <p className="text-sm font-medium">
                    {currentWedding.createdBy}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground text-sm font-medium">
                    Created Date
                  </p>
                  <p className="text-sm font-medium">
                    {formatDate(currentWedding.createdAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Sync Section */}
      {currentWedding && (
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="bg-emerald-500/10 flex h-8 w-8 items-center justify-center rounded-lg">
                  <RefreshCw className="h-4 w-4 text-emerald-500" />
                </div>
                <CardTitle className="text-lg">Data Sync</CardTitle>
              </div>
              <CardDescription>Sync your data across devices</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="text-muted-foreground h-4 w-4" />
                    <span className="text-muted-foreground text-sm">
                      Last synced
                    </span>
                  </div>
                  <span className="text-sm font-medium">
                    {formatSyncTime(lastSyncTime)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CloudOff className="text-muted-foreground h-4 w-4" />
                    <span className="text-muted-foreground text-sm">
                      Pending changes
                    </span>
                  </div>
                  {pendingChanges.length > 0 ? (
                    <Badge variant="destructive" className="text-xs">
                      {pendingChanges.length} unsynced
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      All synced
                    </Badge>
                  )}
                </div>
              </div>

              <Separator />

              <Button
                onClick={handleSync}
                className="w-full gap-2"
                disabled={isSyncing}
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Sync Now
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Theme Section */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <div className="bg-amber-500/10 flex h-8 w-8 items-center justify-center rounded-lg">
                {mounted && theme === 'dark' ? (
                  <Moon className="h-4 w-4 text-amber-500" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <CardTitle className="text-lg">Appearance</CardTitle>
            </div>
            <CardDescription>Customize the look and feel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {mounted && theme === 'dark' ? (
                  <Moon className="h-5 w-5 text-amber-400" />
                ) : (
                  <Sun className="h-5 w-5 text-amber-500" />
                )}
                <div>
                  <p className="text-sm font-medium">Dark Mode</p>
                  <p className="text-muted-foreground text-xs">
                    {mounted && theme === 'dark'
                      ? 'Dark theme is active'
                      : 'Light theme is active'}
                  </p>
                </div>
              </div>
              <Switch
                checked={mounted && theme === 'dark'}
                onCheckedChange={(checked) =>
                  setTheme(checked ? 'dark' : 'light')
                }
                aria-label="Toggle dark mode"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Leave Wedding Section */}
      {currentWedding && (
        <motion.div variants={itemVariants}>
          <Card className="border-destructive/30 dark:border-destructive/20">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="bg-destructive/10 flex h-8 w-8 items-center justify-center rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                </div>
                <CardTitle className="text-destructive text-lg">
                  Danger Zone
                </CardTitle>
              </div>
              <CardDescription>
                Irreversible actions for your wedding membership
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-destructive/5 dark:bg-destructive/10 rounded-lg p-4">
                <p className="text-muted-foreground text-sm">
                  Leaving the wedding will remove your access to all shared
                  expenses and data. This action cannot be undone.
                </p>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full gap-2">
                    <LogOut className="h-4 w-4" />
                    Leave Wedding
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Leave Wedding?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to leave{' '}
                      <span className="text-foreground font-semibold">
                        {currentWedding.name}
                      </span>
                      ? You will lose access to all shared expenses and this
                      action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleLeaveWedding}
                      className="bg-destructive text-white hover:bg-destructive/90"
                    >
                      Yes, Leave Wedding
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
