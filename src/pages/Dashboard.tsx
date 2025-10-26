import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { MatrixTodo } from '@/components/MatrixTodo';
import { CalendarView } from '@/components/CalendarView';
import { Button } from '@/components/ui/button';
import { LogOut, Calendar, Grid3x3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Dashboard() {
  const { signOut, user } = useAuth();
  const [view, setView] = useState<'matrix' | 'calendar'>('matrix');

  return (
    <div className="min-h-screen bg-gradient-main">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Welcome, {user?.user_metadata?.full_name || 'User'}</h2>
          </div>
          <div className="flex items-center gap-4">
            <Tabs value={view} onValueChange={(v) => setView(v as 'matrix' | 'calendar')}>
              <TabsList>
                <TabsTrigger value="matrix" className="gap-2">
                  <Grid3x3 className="h-4 w-4" />
                  Matrix
                </TabsTrigger>
                <TabsTrigger value="calendar" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="outline" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main>
        {view === 'matrix' ? <MatrixTodo /> : <CalendarView />}
      </main>
    </div>
  );
}
