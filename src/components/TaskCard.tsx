import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Edit3, Trash2, Clock, AlertCircle } from 'lucide-react';
import { Task } from '../types/todo';
import { isOverdue, formatDate } from '../utils/dateUtils';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { cn } from '../lib/utils';

interface TaskCardProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

export function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [overdueReason, setOverdueReason] = useState(task.overdueReason || '');
  const [showReasonField, setShowReasonField] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isTaskOverdue = isOverdue(task.dueDate);

  const handleSave = () => {
    if (editTitle.trim()) {
      onUpdate({
        ...task,
        title: editTitle.trim(),
        updatedAt: new Date().toISOString(),
      });
      setIsEditing(false);
    }
  };

  const handleToggleComplete = () => {
    onUpdate({
      ...task,
      completed: !task.completed,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleOverdueReasonSave = () => {
    if (overdueReason.trim()) {
      onUpdate({
        ...task,
        overdueReason: overdueReason.trim(),
        updatedAt: new Date().toISOString(),
      });
      setShowReasonField(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setEditTitle(task.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative bg-card rounded-lg border p-4 shadow-card transition-all duration-200 cursor-grab active:cursor-grabbing",
        "hover:shadow-hover hover:-translate-y-1",
        isDragging && "opacity-50 rotate-3 scale-105",
        isTaskOverdue && !task.overdueReason && "border-overdue bg-overdue-bg",
        task.completed && "opacity-75"
      )}
    >
      {/* Overdue indicator */}
      {isTaskOverdue && (
        <div className="absolute -top-2 -right-2 bg-overdue text-white rounded-full p-1">
          <AlertCircle className="h-3 w-3" />
        </div>
      )}

      {/* Task content */}
      <div className="space-y-3">
        {/* Title and completion */}
        <div className="flex items-start gap-3">
          <Checkbox
            checked={task.completed}
            onCheckedChange={handleToggleComplete}
            className="mt-1 flex-shrink-0"
          />
          
          {isEditing ? (
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={handleKeyPress}
              onBlur={handleSave}
              className="text-sm font-medium bg-transparent border-0 px-0 py-0 h-auto focus-visible:ring-0"
              autoFocus
            />
          ) : (
            <h3
              className={cn(
                "text-sm font-medium leading-tight flex-1 cursor-text",
                task.completed && "line-through text-muted-foreground"
              )}
              onClick={() => setIsEditing(true)}
            >
              {task.title}
            </h3>
          )}
        </div>

        {/* Due date */}
        {task.dueDate && (
          <div className={cn(
            "flex items-center gap-2 text-xs",
            isTaskOverdue ? "text-overdue font-medium" : "text-muted-foreground"
          )}>
            <Calendar className="h-3 w-3" />
            <span>{formatDate(task.dueDate)}</span>
            {isTaskOverdue && <Clock className="h-3 w-3" />}
          </div>
        )}

        {/* Overdue reason field */}
        {isTaskOverdue && (
          <div className="space-y-2">
            {!task.overdueReason && !showReasonField ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowReasonField(true)}
                className="text-xs h-7 text-overdue border-overdue/30 hover:bg-overdue-bg"
              >
                Add overdue reason
              </Button>
            ) : showReasonField ? (
              <div className="space-y-2">
                <Textarea
                  placeholder="Why was this task delayed?"
                  value={overdueReason}
                  onChange={(e) => setOverdueReason(e.target.value)}
                  className="text-xs resize-none h-16"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleOverdueReasonSave} className="h-6 text-xs">
                    Save
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => setShowReasonField(false)}
                    className="h-6 text-xs"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground bg-muted p-2 rounded">
                <strong>Delay reason:</strong> {task.overdueReason}
              </div>
            )}
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-6 w-6 p-0 hover:bg-accent"
            >
              <Edit3 className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(task.id)}
              className="h-6 w-6 p-0 hover:bg-destructive hover:text-destructive-foreground"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
          
          <div className="text-xs text-muted-foreground">
            {task.priority.replace('-', ' & ')}
          </div>
        </div>
      </div>
    </div>
  );
}