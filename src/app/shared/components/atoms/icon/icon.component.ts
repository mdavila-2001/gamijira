import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  Archive,
  Award,
  BarChart2,
  Calendar,
  Check,
  CheckCircle,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Edit2,
  Flame,
  Folder,
  FolderKanban,
  Gift,
  LayoutGrid,
  LayoutList,
  Lock,
  LogOut,
  LucideAngularModule,
  LucideIconData,
  Menu,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Sun,
  Swords,
  Target,
  TrendingUp,
  User,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-angular';

export type IconName =
  | 'archive'
  | 'award'
  | 'bar-chart-2'
  | 'calendar'
  | 'check'
  | 'check-circle'
  | 'check-square'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'clock'
  | 'coins'
  | 'edit-2'
  | 'flame'
  | 'folder'
  | 'folder-kanban'
  | 'gift'
  | 'layout-grid'
  | 'layout-list'
  | 'lock'
  | 'log-out'
  | 'menu'
  | 'moon'
  | 'more-horizontal'
  | 'panel-left-close'
  | 'panel-left-open'
  | 'plus'
  | 'refresh-cw'
  | 'search'
  | 'settings'
  | 'shield'
  | 'shield-check'
  | 'shopping-bag'
  | 'sliders'
  | 'sun'
  | 'swords'
  | 'target'
  | 'trending-up'
  | 'user'
  | 'user-plus'
  | 'users'
  | 'x'
  | 'zap';

const ICON_MAP: Record<IconName, LucideIconData> = {
  archive: Archive,
  award: Award,
  'bar-chart-2': BarChart2,
  calendar: Calendar,
  check: Check,
  'check-circle': CheckCircle,
  'check-square': CheckSquare,
  'chevron-down': ChevronDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  clock: Clock,
  coins: Coins,
  'edit-2': Edit2,
  flame: Flame,
  folder: Folder,
  'folder-kanban': FolderKanban,
  gift: Gift,
  'layout-grid': LayoutGrid,
  'layout-list': LayoutList,
  lock: Lock,
  'log-out': LogOut,
  menu: Menu,
  moon: Moon,
  'more-horizontal': MoreHorizontal,
  'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen,
  plus: Plus,
  'refresh-cw': RefreshCw,
  search: Search,
  settings: Settings,
  shield: Shield,
  'shield-check': ShieldCheck,
  'shopping-bag': ShoppingBag,
  sliders: Sliders,
  sun: Sun,
  swords: Swords,
  target: Target,
  'trending-up': TrendingUp,
  user: User,
  'user-plus': UserPlus,
  users: Users,
  x: X,
  zap: Zap,
};

@Component({
  selector: 'app-icon',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <lucide-icon
      class="app-icon-svg"
      [img]="resolvedIcon"
      [size]="size"
      [strokeWidth]="strokeWidth"
      aria-hidden="true"
    />
  `,
  styles: [
    `
      :host {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        flex-shrink: 0;
      }
      .app-icon-svg {
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconComponent {
  @Input({ required: true }) name!: IconName;
  @Input() size = 16;
  @Input() strokeWidth = 1.75;

  get resolvedIcon(): LucideIconData {
    return ICON_MAP[this.name] ?? Folder;
  }
}
