'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Loader2, Sparkles, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import * as api from '@/lib/api';
import { toast } from 'sonner';
import Image from 'next/image';

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function HomeScreen() {
  const { setCurrentWedding, setUserName, setScreen } = useAppStore();

  // Create Wedding form state
  const [createName, setCreateName] = useState('');
  const [createUserName, setCreateUserName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Join Wedding form state
  const [joinCode, setJoinCode] = useState('');
  const [joinUserName, setJoinUserName] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Active tab state
  const [activeTab, setActiveTab] = useState<'create' | 'join'>('create');

  // Mount guard to prevent hydration mismatch with Framer Motion
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = createName.trim();
    const trimmedUserName = createUserName.trim();

    if (!trimmedName) {
      toast.error('Please enter a wedding name');
      return;
    }
    if (!trimmedUserName) {
      toast.error('Please enter your name');
      return;
    }

    setIsCreating(true);
    try {
      const wedding = await api.createWedding(trimmedName, trimmedUserName);
      setCurrentWedding(wedding);
      setUserName(trimmedUserName);
      toast.success(`Wedding "${trimmedName}" created! Code: ${wedding.code}`);
      setScreen('dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create wedding');
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinWedding = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedCode = joinCode.trim();
    const trimmedUserName = joinUserName.trim();

    if (!trimmedCode) {
      toast.error('Please enter a wedding code');
      return;
    }
    if (!trimmedUserName) {
      toast.error('Please enter your name');
      return;
    }

    setIsJoining(true);
    try {
      const wedding = await api.joinWedding(trimmedCode);
      setCurrentWedding(wedding);
      setUserName(trimmedUserName);
      toast.success(`Joined "${wedding.name}" successfully!`);
      setScreen('dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to join wedding');
    } finally {
      setIsJoining(false);
    }
  };

  // Show a plain skeleton during SSR to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="fixed inset-0 flex flex-col overflow-x-hidden bg-gradient-to-br from-rose-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto overflow-x-hidden">
          <div className="flex w-full max-w-full flex-col items-center pt-8 pb-4 px-4">
            <div className="relative mb-2 flex items-center justify-center">
              <div className="relative h-24 w-24 sm:h-28 sm:w-28" />
              <div className="mx-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500">
                <Heart className="h-5 w-5 text-white fill-white" />
              </div>
              <div className="relative h-24 w-24 sm:h-28 sm:w-28" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-center mt-2">
              <span className="bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
                Wedding Expense Manager
              </span>
            </h1>
            <p className="text-muted-foreground text-sm max-w-xs text-center mt-1">
              Track &amp; share wedding expenses with family &amp; friends
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex flex-col overflow-x-hidden bg-gradient-to-br from-rose-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Decorative background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -right-32 h-64 w-64 rounded-full bg-rose-200/30 dark:bg-rose-900/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-pink-200/30 dark:bg-pink-900/10 blur-3xl" />
        <div className="absolute top-1/3 left-1/4 h-48 w-48 rounded-full bg-amber-100/20 dark:bg-amber-900/5 blur-3xl" />
      </div>

      {/* Scrollable content */}
      <div className="relative z-10 flex flex-1 flex-col items-center overflow-y-auto overflow-x-hidden overscroll-contain">
        {/* Hero Section with 3D Characters */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex w-full max-w-full flex-col items-center pt-8 pb-4 px-4"
        >
          {/* 3D Characters Row */}
          <div className="relative mb-2 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, x: -30, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
              className="relative h-24 w-24 sm:h-28 sm:w-28"
            >
              <Image
                src="/character-bride.png"
                alt="Bride character"
                fill
                className="object-contain drop-shadow-lg"
                priority
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.4, type: 'spring' }}
              className="mx-1 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-pink-500 shadow-lg shadow-rose-300/50"
            >
              <Heart className="h-5 w-5 text-white fill-white" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
              className="relative h-24 w-24 sm:h-28 sm:w-28"
            >
              <Image
                src="/character-groom.png"
                alt="Groom character"
                fill
                className="object-contain drop-shadow-lg"
                priority
              />
            </motion.div>
          </div>

          {/* Title */}
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <span className="text-xs font-semibold text-rose-500 dark:text-rose-400 tracking-widest uppercase">
              Plan Together
            </span>
            <Sparkles className="h-4 w-4 text-rose-400" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-center">
            <span className="bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
              Wedding Expense Manager
            </span>
          </h1>
          <p className="text-muted-foreground text-sm max-w-xs text-center mt-1">
            Track &amp; share wedding expenses with family &amp; friends
          </p>
        </motion.div>

        {/* Tab Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="w-full max-w-md px-4 mb-4"
        >
          <div className="flex rounded-xl bg-muted p-1">
            <button
              onClick={() => setActiveTab('create')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                activeTab === 'create'
                  ? 'bg-white dark:bg-gray-800 text-rose-600 dark:text-rose-400 shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Heart className="h-4 w-4" />
              Create
            </button>
            <button
              onClick={() => setActiveTab('join')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                activeTab === 'join'
                  ? 'bg-white dark:bg-gray-800 text-pink-600 dark:text-pink-400 shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users className="h-4 w-4" />
              Join
            </button>
          </div>
        </motion.div>

        {/* Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="w-full max-w-md px-4 pb-8"
        >
          {activeTab === 'create' ? (
            <Card className="border-rose-200/60 dark:border-rose-800/30 shadow-lg shadow-rose-100/50 dark:shadow-rose-950/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/50">
                    <Heart className="h-5 w-5 text-rose-500 dark:text-rose-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Create a Wedding</CardTitle>
                    <CardDescription className="text-xs">Start a new wedding and invite others</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateWedding} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="wedding-name" className="text-xs">Wedding Name</Label>
                    <Input
                      id="wedding-name"
                      placeholder="e.g. Rahul & Priya Wedding"
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      disabled={isCreating}
                      className="transition-colors focus:border-rose-400 focus:ring-rose-400 h-10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="create-user-name" className="text-xs">Your Name</Label>
                    <Input
                      id="create-user-name"
                      placeholder="e.g. Rahul"
                      value={createUserName}
                      onChange={(e) => setCreateUserName(e.target.value)}
                      disabled={isCreating}
                      className="transition-colors focus:border-rose-400 focus:ring-rose-400 h-10"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-200 dark:shadow-rose-950/30 transition-all duration-200"
                    disabled={isCreating}
                    size="lg"
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Heart className="mr-2 h-4 w-4" />
                        Create Wedding
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-pink-200/60 dark:border-pink-800/30 shadow-lg shadow-pink-100/50 dark:shadow-pink-950/20">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-100 dark:bg-pink-950/50">
                    <Users className="h-5 w-5 text-pink-500 dark:text-pink-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Join a Wedding</CardTitle>
                    <CardDescription className="text-xs">Enter a wedding code to join</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinWedding} className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="wedding-code" className="text-xs">Wedding Code</Label>
                    <Input
                      id="wedding-code"
                      placeholder="e.g. WED-ABC123"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      disabled={isJoining}
                      className="uppercase tracking-wider font-mono text-center text-lg h-12 focus:border-pink-400 focus:ring-pink-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="join-user-name" className="text-xs">Your Name</Label>
                    <Input
                      id="join-user-name"
                      placeholder="e.g. Priya"
                      value={joinUserName}
                      onChange={(e) => setJoinUserName(e.target.value)}
                      disabled={isJoining}
                      className="transition-colors focus:border-pink-400 focus:ring-pink-400 h-10"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-pink-500 hover:bg-pink-600 text-white shadow-md shadow-pink-200 dark:shadow-pink-950/30 transition-all duration-200"
                    disabled={isJoining}
                    size="lg"
                  >
                    {isJoining ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Joining...
                      </>
                    ) : (
                      <>
                        <Users className="mr-2 h-4 w-4" />
                        Join Wedding
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="pb-6 text-xs text-muted-foreground text-center"
        >
          Made with 💕 for your special day
        </motion.p>
      </div>
    </div>
  );
}
