import { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Task, QUADRANTS } from '@/types/todo';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

export function CalendarView() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewTask, setIsNewTask] = useState(false);
  const [overdueReason, setOverdueReason] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    priority: 'neither' as Task['priority'],
    dueDate: '',
    completed: false,
  });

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

  const getEventColor = (priority: Task['priority']) => {
    const colors = {
      'urgent-important': '#EF4444',
      'important': '#3B82F6',
      'urgent': '#F97316',
      'neither': '#6B7280',
    };
    return colors[priority];
  };

  const calendarEvents = tasks.map((task) => ({
    id: task.id,
    title: task.title,
    start: task.dueDate || task.createdAt,
    backgroundColor: getEventColor(task.priority),
    borderColor: getEventColor(task.priority),
    extendedProps: task,
  }));

  const handleEventClick = (info: any) => {
    const task = info.event.extendedProps as Task;
    setSelectedTask(task);
    setFormData({
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate || '',
      completed: task.completed,
    });
    setIsNewTask(false);

    // Check if task is overdue
    if (task.dueDate && new Date(task.dueDate) < new Date() && !task.completed) {
      setOverdueReason(task.overdueReason || '');
    }

    setIsDialogOpen(true);
  };

  const handleDateClick = (info: any) => {
    setSelectedTask(null);
    setFormData({
      title: '',
      priority: 'neither',
      dueDate: info.dateStr,
      completed: false,
    });
    setIsNewTask(true);
    setIsDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!user) return;

    const taskData = {
      title: formData.title,
      priority: formData.priority,
      due_date: formData.dueDate || null,
      completed: formData.completed,
      user_id: user.id,
      overdue_reason: overdueReason || null,
    };

    if (isNewTask) {
      const { error } = await supabase.from('tasks').insert(taskData);

      if (error) {
        toast({
          title: 'Error',
          description: 'Failed to create task',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Success',
          description: 'Task created successfully',
        });
        setIsDialogOpen(false);
        setOverdueReason('');
      }
    } else if (selectedTask) {
      const { error } = await supabase
        .from('tasks')
        .update(taskData)
        .eq('id', selectedTask.id);

      if (error) {
        toast({
          title: 'Error',
          description: 'Failed to update task',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Success',
          description: 'Task updated successfully',
        });
        setIsDialogOpen(false);
        setOverdueReason('');
      }
    }
  };

  const handleDeleteTask = async () => {
    if (!selectedTask) return;

    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', selectedTask.id);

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
      setIsDialogOpen(false);
    }
  };

  const isOverdue = selectedTask?.dueDate && 
    new Date(selectedTask.dueDate) < new Date() && 
    !selectedTask.completed;

  return (
    <div className="p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={calendarEvents}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          editable={true}
          selectable={true}
          selectMirror={true}
          dayMaxEvents={true}
          height="auto"
        />

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {isNewTask ? 'Create New Task' : 'Edit Task'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter task title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority Quadrant</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value) =>
                    setFormData({ ...formData, priority: value as Task['priority'] })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(QUADRANTS).map(([key, quad]) => (
                      <SelectItem key={key} value={key}>
                        {quad.title} - {quad.description}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>

              {isOverdue && (
                <div className="space-y-2 p-4 border-2 border-destructive rounded-md bg-overdue-bg animate-fade-in">
                  <Label htmlFor="overdueReason" className="text-destructive font-semibold">
                    This task is overdue! Please provide a reason:
                  </Label>
                  <Textarea
                    id="overdueReason"
                    value={overdueReason}
                    onChange={(e) => setOverdueReason(e.target.value)}
                    placeholder="Explain why this task is delayed..."
                    className="border-destructive"
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="completed"
                  checked={formData.completed}
                  onChange={(e) => setFormData({ ...formData, completed: e.target.checked })}
                  className="h-4 w-4"
                />
                <Label htmlFor="completed">Mark as completed</Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSaveTask} className="flex-1">
                  {isNewTask ? 'Create Task' : 'Save Changes'}
                </Button>
                {!isNewTask && (
                  <Button onClick={handleDeleteTask} variant="destructive">
                    Delete
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
