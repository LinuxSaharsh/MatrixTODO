import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, QuadrantConfig } from '../types/todo';
import { TaskCard } from './TaskCard';
import { cn } from '../lib/utils';

interface MatrixQuadrantProps {
  quadrant: QuadrantConfig;
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
}

export function MatrixQuadrant({ quadrant, tasks, onUpdateTask, onDeleteTask }: MatrixQuadrantProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: quadrant.id,
  });

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "relative rounded-xl p-6 transition-all duration-300 min-h-[400px] border-2",
        quadrant.bgGradient,
        quadrant.borderColor,
        isOver && "ring-2 ring-primary/50 scale-105 shadow-hover"
      )}
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className={cn("text-xl font-bold", `text-${quadrant.color}`)}>
            {quadrant.title}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              {tasks.length} task{tasks.length !== 1 ? 's' : ''}
            </span>
            {totalTasks > 0 && (
              <div className="flex items-center gap-1">
                <div className="w-12 bg-background/30 rounded-full h-2 overflow-hidden">
                  <div
                    className={cn("h-full transition-all duration-500", `bg-${quadrant.color}`)}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  {progressPercentage}%
                </span>
              </div>
            )}
          </div>
        </div>
        <p className="text-sm text-muted-foreground font-medium">
          {quadrant.description}
        </p>
      </div>

      {/* Tasks */}
      <div className="space-y-3">
        <SortableContext items={tasks.map(task => task.id)} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 border-2 border-dashed border-muted-foreground/30 rounded-lg bg-background/20">
              <p className="text-muted-foreground text-sm">
                Drop tasks here or create new ones
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onUpdate={onUpdateTask}
                onDelete={onDeleteTask}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Drop indicator */}
      {isOver && (
        <div className="absolute inset-0 border-4 border-dashed border-primary/50 rounded-xl bg-primary/5 flex items-center justify-center">
          <p className="text-primary font-semibold text-lg animate-bounce-in">
            Drop task here
          </p>
        </div>
      )}
    </div>
  );
}