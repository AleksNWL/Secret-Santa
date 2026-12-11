import {
  BudgetType,
  Game,
  GameInvitation,
  GameMember,
  GameStatus,
  MemberRole,
  User,
} from '@prisma/client';
import { kopecksToRubles } from './money.util';

export type MemberWithUser = GameMember & {
  user: Pick<User, 'id' | 'displayName' | 'avatarUrl'>;
};

export function mapBudget(game: Game) {
  return {
    type: game.budgetType,
    currency: game.currency,
    min: kopecksToRubles(game.budgetMin),
    max: kopecksToRubles(game.budgetMax),
  };
}

export function mapMemberPublic(member: MemberWithUser) {
  return {
    id: member.id,
    userId: member.userId,
    role: member.role,
    isPlaying: member.isPlaying,
    displayName: member.displayName,
    avatarUrl: member.user.avatarUrl,
    profileCompleted: Boolean(member.profileCompletedAt),
    hasRevealedRecipient: Boolean(member.recipientViewedAt),
    giftSelected: Boolean(member.giftSelectedAt),
    giftReady: Boolean(member.giftReadyAt),
    giftGiven: Boolean(member.giftGivenAt),
    giftReceived: Boolean(member.giftReceivedAt),
    withdrawn: Boolean(member.withdrawnAt),
    leftAt: member.leftAt,
    createdAt: member.createdAt,
  };
}

export function mapMyMembership(member: GameMember | null) {
  if (!member || member.leftAt) {
    return null;
  }
  return {
    id: member.id,
    role: member.role,
    isPlaying: member.isPlaying,
    displayName: member.displayName,
    profileCompleted: Boolean(member.profileCompletedAt),
    hasRevealedRecipient: Boolean(member.recipientViewedAt),
    giftSelectedAt: member.giftSelectedAt,
    giftReadyAt: member.giftReadyAt,
    giftGivenAt: member.giftGivenAt,
    giftReceivedAt: member.giftReceivedAt,
    withdrawnAt: member.withdrawnAt,
  };
}

export function mapGameListItem(
  game: Game,
  membership: GameMember,
  memberCount: number,
) {
  return {
    id: game.id,
    title: game.title,
    status: game.status,
    drawAt: game.drawAt,
    giftDeadlineAt: game.giftDeadlineAt,
    exchangeAt: game.exchangeAt,
    timezone: game.timezone,
    budget: mapBudget(game),
    memberCount,
    myRole: membership.role,
    isOrganizer: membership.role === MemberRole.ORGANIZER,
    isPlaying: membership.isPlaying && !membership.leftAt,
  };
}

export function mapGameHub(input: {
  game: Game;
  membership: GameMember;
  memberCount: number;
  playingCount: number;
  wishesFilledCount: number;
  invitation: GameInvitation | null;
  isOrganizer: boolean;
}) {
  const {
    game,
    membership,
    memberCount,
    playingCount,
    wishesFilledCount,
    invitation,
    isOrganizer,
  } = input;

  return {
    id: game.id,
    title: game.title,
    description: game.description,
    status: game.status,
    timezone: game.timezone,
    drawAt: game.drawAt,
    giftDeadlineAt: game.giftDeadlineAt,
    exchangeAt: game.exchangeAt,
    budget: mapBudget(game),
    rulesText: game.rulesText,
    counts: {
      members: memberCount,
      playing: playingCount,
      wishesFilled: wishesFilledCount,
    },
    myMembership: mapMyMembership(membership),
    isOrganizer,
    // No secret assignments in hub DTO
    invitation:
      isOrganizer && invitation && game.status === GameStatus.RECRUITING
        ? {
            code: invitation.code,
            token: invitation.token,
            isActive: invitation.isActive,
          }
        : undefined,
    cta: {
      canInvite:
        isOrganizer &&
        game.status === GameStatus.RECRUITING &&
        Boolean(invitation?.isActive),
      canManage: isOrganizer,
      canFillWishes:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        game.status !== GameStatus.CANCELLED,
      needsWishes:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        !membership.profileCompletedAt &&
        game.status !== GameStatus.CANCELLED,
      canLeave:
        membership.role !== MemberRole.ORGANIZER &&
        !membership.leftAt &&
        !membership.withdrawnAt &&
        (game.status === GameStatus.RECRUITING ||
          game.status === GameStatus.PREPARING ||
          game.status === GameStatus.EXCHANGE),
      canStartDraw:
        isOrganizer &&
        game.status === GameStatus.RECRUITING &&
        playingCount >= 3,
      canRevealRecipient:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        !membership.withdrawnAt &&
        !membership.recipientViewedAt &&
        (game.status === GameStatus.PREPARING ||
          game.status === GameStatus.EXCHANGE ||
          game.status === GameStatus.COMPLETED),
      canViewRecipient:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        Boolean(membership.recipientViewedAt) &&
        (game.status === GameStatus.PREPARING ||
          game.status === GameStatus.EXCHANGE ||
          game.status === GameStatus.COMPLETED),
      canUpdateGift:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        !membership.withdrawnAt &&
        Boolean(membership.recipientViewedAt) &&
        (game.status === GameStatus.PREPARING ||
          game.status === GameStatus.EXCHANGE),
      canOpenChats:
        Boolean(membership.isPlaying) &&
        !membership.leftAt &&
        (game.status === GameStatus.PREPARING ||
          game.status === GameStatus.EXCHANGE ||
          game.status === GameStatus.COMPLETED),
      canStartExchange:
        isOrganizer && game.status === GameStatus.PREPARING,
      canCompleteGame:
        isOrganizer && game.status === GameStatus.EXCHANGE,
      canCancelGame:
        isOrganizer &&
        (game.status === GameStatus.RECRUITING ||
          game.status === GameStatus.PREPARING),
      canSendReminder:
        isOrganizer &&
        game.status !== GameStatus.CANCELLED &&
        game.status !== GameStatus.COMPLETED,
    },
  };
}

export function mapInvitePreview(input: {
  game: Game;
  organizerName: string;
  memberCount: number;
  invitationActive: boolean;
}) {
  return {
    title: input.game.title,
    description: input.game.description,
    organizerName: input.organizerName,
    memberCount: input.memberCount,
    budget: mapBudget(input.game),
    drawAt: input.game.drawAt,
    giftDeadlineAt: input.game.giftDeadlineAt,
    exchangeAt: input.game.exchangeAt,
    timezone: input.game.timezone,
    rulesText: input.game.rulesText,
    status: input.game.status,
    canJoin:
      input.invitationActive && input.game.status === GameStatus.RECRUITING,
  };
}

export type { BudgetType, GameStatus, MemberRole };
