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
    giftSelectedAt: string | null;
    giftReadyAt: string | null;
    giftGivenAt: string | null;
    giftReceivedAt: string | null;
    withdrawnAt: string | null;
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
    canRevealRecipient: boolean;
    canViewRecipient: boolean;
    canUpdateGift: boolean;
    canOpenChats: boolean;
    canStartExchange: boolean;
    canCompleteGame: boolean;
    canCancelGame: boolean;
    canSendReminder: boolean;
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
  hasRevealedRecipient?: boolean;
  giftSelected?: boolean;
  giftReady?: boolean;
  giftGiven?: boolean;
  giftReceived?: boolean;
  withdrawn?: boolean;
  leftAt: string | null;
  createdAt: string;
};

export type RecipientSealed = { revealed: false };

export type RecipientOpen = {
  revealed: true;
  revealedAt: string;
  recipient: {
    displayName: string;
    avatarUrl: string | null;
    wishes: string | null;
    antiWishes: string | null;
    profileCompleted: boolean;
    withdrawn: boolean;
  };
};

export type RecipientState = RecipientSealed | RecipientOpen;

export type RecipientWishes = {
  recipient: {
    displayName: string;
    avatarUrl: string | null;
  };
  wishes: string | null;
  antiWishes: string | null;
  wishlist: Array<{
    id: string;
    title: string;
    url: string | null;
    approximatePrice: number | null;
    comment: string | null;
    priority: number;
  }>;
};

export type GiftProgress = {
  giftSelectedAt: string | null;
  giftReadyAt: string | null;
  giftGivenAt: string | null;
  giftReceivedAt: string | null;
};

export type ManageOverview = {
  aggregate: {
    members: number;
    playing: number;
    wishesFilled: number;
    revealed: number;
    giftSelected: number;
    giftReady: number;
    giftGiven: number;
    giftReceived: number;
    withdrawn: number;
  };
  members: Array<{
    id: string;
    displayName: string;
    role: 'ORGANIZER' | 'PARTICIPANT';
    isPlaying: boolean;
    profileCompleted: boolean;
    hasRevealedRecipient: boolean;
    giftSelected: boolean;
    giftReady: boolean;
    giftGiven: boolean;
    giftReceived: boolean;
    withdrawn: boolean;
  }>;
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
