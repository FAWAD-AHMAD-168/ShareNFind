type CategoryEditor = {
  userId: string;
  fullName: string | null;
  email: string;
};

export type Category = {
  categoryId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  isActive: boolean;
  itemCount: number;
  createdBy: CategoryEditor | null;
  updatedBy: CategoryEditor | null;
  createdAt: string;
  updatedAt: string;
};

export type CategoryStatusFilter = "all" | "active" | "inactive";