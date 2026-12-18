export type CourseItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  cover_url: { small: string; medium: string; large: string };
  author: { username: string; name: string; avatar_url: { small: string; medium: string; large: string } };
  price: number;
  currency: string;
  duration: string;
  level: string;
  category: string;
  created_at: string;
  lessons?: number;
  free?: boolean;
  instructor?: string;
  outcomes?: string[];
  modules?: Array<{ title: string; duration: string }>;
};

export const courses: CourseItem[] = [];
