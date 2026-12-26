import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SolutionDetail } from "@/components/SolutionDetail";
import { getRole, rolePages } from "@/lib/roles";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return rolePages.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getRole((await params).slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: `/hire/${item.slug}` },
  };
}
export default async function RoleDetail({ params }: Props) {
  const item = getRole((await params).slug);
  if (!item) notFound();
  const related = rolePages
    .filter((next) => next.slug !== item.slug)
    .slice(0, 3);
  return <SolutionDetail item={item} section="hire" related={related} />;
}
