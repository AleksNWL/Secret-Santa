export type GameStatus =
  | 'RECRUITING'
  | 'DRAWING'
  | 'PREPARING'
  | 'EXCHANGE'
  | 'COMPLETED'
  | 'CANCELLED';

export type BudgetDto = {
  type: 'FIXED' | 'RANGE';
  currency: string;
  min: number | null;
  max: number | null;
};

export type GameListItem = {
  id: string;
  title: string;
  status: GameStatus;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  timezone: string;
  budget: BudgetDto;
  memberCount: number;
  myRole: 'ORGANIZER' | 'PARTICIPANT';
  isOrganizer: boolean;
  isPlaying: boolean;
};

export type GameHub = {
  id: string;
  title: string;
  description: string | null;
  status: GameStatus;
  timezone: string;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  budget: BudgetDto;
  rulesText: string | null;
  counts: {
    members: number;
    playing: number;
    wishesFilled: number;
  };
  myMembership: {
    id: string;
    role: 'ORGANIZER' | 'PARTICIPANT';
    isPlaying: boolean;
    displayName: string;
    profileCompleted: boolean;
    hasRevealedRecipient: boolean;
  } | null;
  isOrganizer: boolean;
  invitation?: {
    code: string;
    token: string;
    isActive: boolean;
  };
  inviteUrl?: string;
  cta: {
    canInvite: boolean;
    canManage: boolean;
    canFillWishes: boolean;
    needsWishes: boolean;
    canLeave: boolean;
    canStartDraw: boolean;
  };
};

export type InvitePreview = {
  token: string;
  code: string;
  title: string;
  description: string | null;
  organizerName: string;
  memberCount: number;
  budget: BudgetDto;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  timezone: string;
  rulesText: string | null;
  status: GameStatus;
  canJoin: boolean;
};

export type GameMemberItem = {
  id: string;
  userId: string;
  role: 'ORGANIZER' | 'PARTICIPANT';
  isPlaying: boolean;
  displayName: string;
  avatarUrl: string | null;
  profileCompleted: boolean;
  leftAt: string | null;
  createdAt: string;
};

export type CreateGamePayload = {
  title: string;
  description?: string | null;
  timezone?: string;
  drawAt: string;
  giftDeadlineAt: string;
  exchangeAt: string;
  budgetType: 'FIXED' | 'RANGE';
  budgetMin?: number;
  budgetMax?: number;
  rulesText?: string | null;
  organizerPlays?: boolean;
};
