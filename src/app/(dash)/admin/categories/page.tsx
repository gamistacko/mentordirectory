import PageHeading from "@/components/page-heading";
import CategoryManager from "@/components/category-manager";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { mentors: true } } },
  });

  return (
    <>
      <PageHeading
        eyebrow="Categories"
        title="Categories"
        description="The fields used to browse the directory. Descriptions appear on category landing pages, which are public and indexed."
      />
      <div className="mt-6">
        <CategoryManager
          categories={categories.map((category) => ({
            id: category.id,
            name: category.name,
            slug: category.slug,
            description: category.description,
            icon: category.icon,
            active: category.active,
            mentors: category._count.mentors,
          }))}
        />
      </div>
    </>
  );
}
