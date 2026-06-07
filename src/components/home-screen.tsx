'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Loader2, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import * as api from '@/lib/api';
import { toast } from 'sonner';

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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-rose-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 px-4 py-12">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-rose-200/30 dark:bg-rose-900/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-pink-200/30 dark:bg-pink-900/10 blur-3xl" />
        <div className="absolute top-1/3 left-1/4 h-60 w-60 rounded-full bg-amber-100/20 dark:bg-amber-900/5 blur-3xl" />
      </div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-center mb-10 relative z-10"
      >
        <div className="flex items-center justify-center gap-2 mb-3">
          <Sparkles className="h-6 w-6 text-rose-400" />
          <span className="text-sm font-medium text-rose-500 dark:text-rose-400 tracking-wider uppercase">
            Plan Together
          </span>
          <Sparkles className="h-6 w-6 text-rose-400" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
          <span className="bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
            💍 Wedding Expense Manager
          </span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-md mx-auto">
          Track and share wedding expenses with family &amp; friends
        </p>
      </motion.div>

      {/* Cards */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
        {/* Create a Wedding Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
        >
          <Card className="h-full border-rose-200/60 dark:border-rose-800/30 shadow-lg shadow-rose-100/50 dark:shadow-rose-950/20 hover:shadow-xl hover:shadow-rose-200/50 dark:hover:shadow-rose-950/30 transition-shadow duration-300">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/50">
                <Heart className="h-7 w-7 text-rose-500 dark:text-rose-400" />
              </div>
              <CardTitle className="text-xl">Create a Wedding</CardTitle>
              <CardDescription>Start a new wedding and invite others to share expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateWedding} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="wedding-name">Wedding Name</Label>
                  <Input
                    id="wedding-name"
                    placeholder="e.g. Sarah & James Wedding"
                    value={createName}
                    onChange={(e) => setCreateName(e.target.value)}
                    disabled={isCreating}
                    className="transition-colors focus:border-rose-400 focus:ring-rose-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="create-user-name">Your Name</Label>
                  <Input
                    id="create-user-name"
                    placeholder="e.g. Sarah"
                    value={createUserName}
                    onChange={(e) => setCreateUserName(e.target.value)}
                    disabled={isCreating}
                    className="transition-colors focus:border-rose-400 focus:ring-rose-400"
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
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Join a Wedding Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: 'easeOut' }}
        >
          <Card className="h-full border-pink-200/60 dark:border-pink-800/30 shadow-lg shadow-pink-100/50 dark:shadow-pink-950/20 hover:shadow-xl hover:shadow-pink-200/50 dark:hover:shadow-pink-950/30 transition-shadow duration-300">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-pink-100 dark:bg-pink-950/50">
                <Users className="h-7 w-7 text-pink-500 dark:text-pink-400" />
              </div>
              <CardTitle className="text-xl">Join a Wedding</CardTitle>
              <CardDescription>Enter a wedding code to start tracking shared expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleJoinWedding} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="wedding-code">Wedding Code</Label>
                  <Input
                    id="wedding-code"
                    placeholder="e.g. WED-ABC123"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    disabled={isJoining}
                    className="uppercase tracking-wider transition-colors focus:border-pink-400 focus:ring-pink-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="join-user-name">Your Name</Label>
                  <Input
                    id="join-user-name"
                    placeholder="e.g. James"
                    value={joinUserName}
                    onChange={(e) => setJoinUserName(e.target.value)}
                    disabled={isJoining}
                    className="transition-colors focus:border-pink-400 focus:ring-pink-400"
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
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="mt-10 text-sm text-muted-foreground text-center relative z-10"
      >
        Made with 💕 for your special day
      </motion.p>
    </div>
  );
}
