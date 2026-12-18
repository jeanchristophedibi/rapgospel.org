import { notFound } from "next/navigation";
import { CourseDetailPage } from "@/components/courses/course-detail-page";
import { getApiBaseUrl, listenerFetch } from "@/lib/api-base-url";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    notFound();
  }

  const response = await listenerFetch(`${apiBaseUrl}/courses/${slug}`).catch(() => null);

  if (!response?.ok) {
    notFound();
  }

  const course = await response.json();
  return <CourseDetailPage course={course} />;
}
