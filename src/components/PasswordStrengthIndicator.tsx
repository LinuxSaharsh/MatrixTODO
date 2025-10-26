import { calculatePasswordStrength } from '@/utils/passwordStrength';
import { Progress } from './ui/progress';

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const strength = calculatePasswordStrength(password);

  if (!password) return null;

  return (
    <div className="space-y-2 animate-fade-in">
      <Progress 
        value={(strength.score / 6) * 100} 
        className="h-2"
        style={{
          '--progress-background': strength.color,
        } as React.CSSProperties}
      />
      <p className="text-xs text-muted-foreground">
        Password strength: <span style={{ color: strength.color }} className="font-medium">{strength.label}</span>
      </p>
    </div>
  );
}
