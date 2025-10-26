import { useState, useCallback, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Target, BarChart3, Clock } from 'lucide-react';
import { Task, Priority, QUADRANTS } from '../types/todo';
import { isOverdue } from '../utils/dateUtils';
import { AddTaskForm } from './AddTaskForm';
import { MatrixQuadrant } from './MatrixQuadrant';
import { TaskCard } from './TaskCard';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export function MatrixTodo() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    if (user) {
      fetchTasks();
      subscribeToTasks();
    }
  }, [user]);

  const fetchTasks = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch tasks',
        variant: 'destructive',
      });
    } else {
      // Map database fields to TypeScript types
      const mappedTasks: Task[] = (data || []).map((task: any) => ({
        id: task.id,
        title: task.title,
        priority: task.priority,
        dueDate: task.due_date,
        completed: task.completed,
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        overdueReason: task.overdue_reason,
      }));
      setTasks(mappedTasks);
    }
    setLoading(false);
  };

  const subscribeToTasks = () => {
    const channel = supabase
      .channel('tasks_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `user_id=eq.${user?.id}`,
        },
        () => {
          fetchTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleAddTask = useCallback(async (title: string, priority: Priority, dueDate?: string) => {
    if (!user) return;

    const { error } = await supabase.from('tasks').insert({
      title,
      priority,
      due_date: dueDate || null,
      completed: false,
      user_id: user.id,
    });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to add task',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Task added successfully',
      });
    }
  }, [user, toast]);

  const handleUpdateTask = useCallback(async (updatedTask: Task) => {
    const { error } = await supabase
      .from('tasks')
      .update({
        title: updatedTask.title,
        priority: updatedTask.priority,
        due_date: updatedTask.dueDate || null,
        completed: updatedTask.completed,
        overdue_reason: updatedTask.overdueReason || null,
      })
      .eq('id', updatedTask.id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update task',
        variant: 'destructive',
      });
    }
  }, [toast]);

  const handleDeleteTask = useCallback(async (taskId: string) => {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete task',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Task deleted successfully',
      });
    }
  }, [toast]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) {
      setActiveTask(null);
      return;
    }

    const taskId = active.id as string;
    const newPriority = over.id as Priority;

    if (Object.keys(QUADRANTS).includes(newPriority)) {
      const { error } = await supabase
        .from('tasks')
        .update({ priority: newPriority })
        .eq('id', taskId);

      if (error) {
        toast({
          title: 'Error',
          description: 'Failed to move task',
          variant: 'destructive',
        });
      }
    }

    setActiveTask(null);
  };

  const getTasksByPriority = (priority: Priority) => {
    return tasks
      .filter(task => task.priority === priority)
      .sort((a, b) => {
        // Sort by completion status first, then by due date, then by creation date
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        if (a.dueDate && b.dueDate) {
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        }
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const overdueTasks = tasks.filter(task => isOverdue(task.dueDate) && !task.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-main p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Target className="h-8 w-8 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Matrix<span className="text-primary">TODO</span>
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Organize your tasks using the Eisenhower Matrix. Prioritize what matters most and get things done efficiently.
          </p>
          
          {/* Stats */}
          {totalTasks > 0 && (
            <div className="flex justify-center gap-4 flex-wrap">
              <Card className="px-4 py-2 bg-background/80">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">
                    {completedTasks}/{totalTasks} completed ({completionRate}%)
                  </span>
                </div>
              </Card>
              
              {overdueTasks > 0 && (
                <Badge variant="destructive" className="px-3 py-1">
                  <Clock className="h-3 w-3 mr-1" />
                  {overdueTasks} overdue
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Add Task Form */}
        <AddTaskForm onAddTask={handleAddTask} />

        {/* Matrix Grid */}
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.values(QUADRANTS).map((quadrant) => (
              <MatrixQuadrant
                key={quadrant.id}
                quadrant={quadrant}
                tasks={getTasksByPriority(quadrant.id)}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <div className="rotate-3 scale-105 opacity-90">
                <TaskCard
                  task={activeTask}
                  onUpdate={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Empty state */}
        {totalTasks === 0 && (
          <div className="text-center py-16">
            <Target className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">
              No tasks yet
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Start by adding your first task above. Use the Eisenhower Matrix to prioritize and organize your work effectively.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}