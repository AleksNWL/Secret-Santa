import { api } from '@/shared/api/client';
import type {
  CreateGamePayload,
  GameHub,
  GameListItem,
  GameMemberItem,
  GiftProgress,
  InvitePreview,
  ManageOverview,
  RecipientState,
  RecipientWishes,
} from './types';

export function listGames(filter: 'active' | 'archived' = 'active') {
  return api.get<GameListItem[]>(`/games?filter=${filter}`);
}

export function createGame(payload: CreateGamePayload) {
  return api.post<GameHub & { inviteUrl: string }>('/games', payload);
}

export function getGame(id: string) {
  return api.get<GameHub>(`/games/${id}`);
}

export function updateGame(id: string, payload: Partial<CreateGamePayload>) {
  return api.patch<GameHub>(`/games/${id}`, payload);
}

export function cancelGame(id: string) {
  return api.post<GameHub>(`/games/${id}/cancel`);
}

export function getInvitation(gameId: string) {
  return api.get<{ code: string; token: string; isActive: boolean; url: string }>(
    `/games/${gameId}/invitation`,
  );
}

export function previewInviteByToken(token: string) {
  return api.get<InvitePreview>(`/invitations/${token}`);
}

export function previewInviteByCode(code: string) {
  return api.post<InvitePreview>('/invitations/preview-by-code', { code });
}

export function joinByToken(token: string) {
  return api.post<{ gameId: string; alreadyMember: boolean }>(
    `/invitations/${token}/join`,
  );
}

export function joinByCode(code: string) {
  return api.post<{ gameId: string; alreadyMember: boolean }>(
    '/invitations/join-by-code',
    { code },
  );
}

export function listMembers(gameId: string) {
  return api.get<{ items: GameMemberItem[]; count: number }>(
    `/games/${gameId}/members`,
  );
}

export function removeMember(gameId: string, memberId: string) {
  return api.delete<{ ok: boolean }>(`/games/${gameId}/members/${memberId}`);
}

export function leaveGame(gameId: string) {
  return api.post<{ ok: boolean; withdrawn?: boolean }>(`/games/${gameId}/leave`);
}

export function startDraw(gameId: string) {
  return api.post<{ status: string; playingCount: number }>(
    `/games/${gameId}/draw/start`,
  );
}

export function getDrawStatus(gameId: string) {
  return api.get<{
    status: string;
    hasAssignments: boolean;
    assignmentCount: number;
    lastFailure: { type: string; createdAt: string } | null;
  }>(`/games/${gameId}/draw/status`);
}

export function getRecipient(gameId: string) {
  return api.get<RecipientState>(`/games/${gameId}/recipient`);
}

export function revealRecipient(gameId: string) {
  return api.post<Extract<RecipientState, { revealed: true }>>(
    `/games/${gameId}/recipient/reveal`,
  );
}

export function getRecipientWishes(gameId: string) {
  return api.get<RecipientWishes>(`/games/${gameId}/recipient/wishes`);
}

export function updateGift(
  gameId: string,
  payload: Partial<{
    giftSelected: boolean;
    giftReady: boolean;
    giftGiven: boolean;
    giftReceived: boolean;
  }>,
) {
  return api.patch<GiftProgress>(`/games/${gameId}/members/me/gift`, payload);
}

export function getManageOverview(gameId: string) {
  return api.get<ManageOverview>(`/games/${gameId}/manage/overview`);
}

export function startExchange(gameId: string) {
  return api.post<{ status: string; already: boolean }>(
    `/games/${gameId}/exchange/start`,
  );
}

export function completeGame(gameId: string) {
  return api.post<{ status: string; already: boolean }>(
    `/games/${gameId}/complete`,
  );
}

export function sendOrgReminder(gameId: string, message?: string) {
  return api.post<{ ok: boolean; notified: number }>(
    `/games/${gameId}/reminders`,
    { message },
  );
}
