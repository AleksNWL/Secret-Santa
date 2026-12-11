export type PublicUser = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  onboardingCompleted: boolean;
  onboardingCompletedAt: string | null;
  createdAt: string;
  updatedAt: string;
};
