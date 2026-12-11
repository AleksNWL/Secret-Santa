export type WishlistItem = {
  id: string;
  title: string;
  url: string | null;
  approximatePrice: number | null;
  comment: string | null;
  priority: number;
  createdAt: string;
  updatedAt: string;
};

export type MyWishes = {
  memberId: string;
  displayName: string;
  wishes: string | null;
  antiWishes: string | null;
  profileCompleted: boolean;
  profileCompletedAt: string | null;
  wishlist: WishlistItem[];
  meta: {
    editable: boolean;
    notifySantaOnEdit: boolean;
  };
};
