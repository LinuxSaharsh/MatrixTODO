import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Priority } from '../types/todo';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card } from './ui/card';

interface AddTaskFormProps {
  onAddTask: (title: string, priority: Priority, dueDate?: string) => void;
}

export function AddTaskForm({ onAddTask }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('urgent-important');
  const [dueDate, setDueDate] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAddTask(title.trim(), priority, dueDate || undefined);
      setTitle('');
      setDueDate('');
      setIsExpanded(false);
    }
  };

  const priorityOptions = [
    { value: 'urgent-important', label: 'Do First - Urgent & Important', color: 'text-do-first' },
    { value: 'important', label: 'Schedule - Important, Not Urgent', color: 'text-schedule' },
    { value: 'urgent', label: 'Delegate - Urgent, Not Important', color: 'text-delegate' },
    { value: 'neither', label: 'Eliminate - Neither Important nor Urgent', color: 'text-eliminate' },
  ];

  return (
    <Card className="p-6 shadow-card border-2 hover:shadow-hover transition-all duration-300">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3">
          <Input
            type="text"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            className="flex-1 text-base h-12 bg-background/50 border-2 focus:border-primary transition-all duration-200"
          />
          
          {!isExpanded && (
            <Button
              type="button"
              onClick={() => setIsExpanded(true)}
              className="h-12 px-6 bg-primary hover:bg-primary/90 transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Task
            </Button>
          )}
        </div>

        {isExpanded && (
          <div className="space-y-4 animate-slide-up">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Priority Quadrant
                </label>
                <Select value={priority} onValueChange={(value: Priority) => setPriority(value)}>
                  <SelectTrigger className="h-11 bg-background/50 border-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorityOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className={option.color}>{option.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Due Date (Optional)
                </label>
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-11 bg-background/50 border-2"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={!title.trim()}
                className="flex-1 h-11 bg-primary hover:bg-primary/90 disabled:opacity-50 transition-all duration-200"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Task
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsExpanded(false);
                  setTitle('');
                  setDueDate('');
                }}
                className="h-11 px-6 border-2 hover:bg-accent transition-all duration-200"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </form>
    </Card>
  );
}