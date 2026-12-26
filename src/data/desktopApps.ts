import {
  Bot,
  Calculator,
  CalendarDays,
  Folder,
  FolderKanban,
  Gamepad2,
  Globe,
  Mail,
  Music2,
  NotebookPen,
  Palette,
  Settings,
  ShoppingBag,
  Terminal,
  User,
  type LucideIcon,
} from 'lucide-react';

export type AppId =
  | 'about'
  | 'projects'
  | 'bots'
  | 'chrome'
  | 'playMarket'
  | 'files'
  | 'notepad'
  | 'calculator'
  | 'paint'
  | 'calendar'
  | 'terminal'
  | 'mail'
  | 'game'
  | 'music'
  | 'settings';

export interface DesktopAppMeta {
  id: AppId;
  icon: LucideIcon;
  accent: string;
  defaultSize: { width: number; height: number };
}

export const DESKTOP_APPS: DesktopAppMeta[] = [
  { id: 'chrome', icon: Globe, accent: '#38BDF8', defaultSize: { width: 960, height: 600 } },
  { id: 'playMarket', icon: ShoppingBag, accent: '#10B981', defaultSize: { width: 900, height: 580 } },
  { id: 'files', icon: Folder, accent: '#F59E0B', defaultSize: { width: 660, height: 440 } },
  { id: 'notepad', icon: NotebookPen, accent: '#A78BFA', defaultSize: { width: 640, height: 430 } },
  { id: 'calculator', icon: Calculator, accent: '#20C8E5', defaultSize: { width: 340, height: 460 } },
  { id: 'paint', icon: Palette, accent: '#EC4899', defaultSize: { width: 720, height: 490 } },
  { id: 'calendar', icon: CalendarDays, accent: '#F472B6', defaultSize: { width: 620, height: 420 } },
  { id: 'about', icon: User, accent: '#7667FF', defaultSize: { width: 580, height: 460 } },
  { id: 'projects', icon: FolderKanban, accent: '#20C8E5', defaultSize: { width: 640, height: 440 } },
  { id: 'bots', icon: Bot, accent: '#8B5CF6', defaultSize: { width: 560, height: 410 } },
  { id: 'terminal', icon: Terminal, accent: '#10B981', defaultSize: { width: 600, height: 390 } },
  { id: 'mail', icon: Mail, accent: '#38BDF8', defaultSize: { width: 560, height: 430 } },
  { id: 'game', icon: Gamepad2, accent: '#F472B6', defaultSize: { width: 580, height: 420 } },
  { id: 'music', icon: Music2, accent: '#A78BFA', defaultSize: { width: 520, height: 390 } },
  { id: 'settings', icon: Settings, accent: '#20C8E5', defaultSize: { width: 620, height: 500 } },
];

export interface IconPosition {
  x: number;
  y: number;
}

export function getDefaultIconPositions(): Record<AppId, IconPosition> {
  const colWidth = 104;
  const rowHeight = 102;
  const startX = 20;
  const startY = 20;
  const result = {} as Record<AppId, IconPosition>;

  DESKTOP_APPS.forEach((app, idx) => {
    const col = Math.floor(idx / 5);
    const row = idx % 5;
    result[app.id] = {
      x: startX + col * colWidth,
      y: startY + row * rowHeight,
    };
  });

  return result;
}
