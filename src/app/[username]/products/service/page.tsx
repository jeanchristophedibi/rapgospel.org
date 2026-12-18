import { ArtistProductsPage } from "@/components/products/artist-products-page";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ username: string }>;
};

export default async function Page({ params }: Props) {
  const { username } = await params;
  return <ArtistProductsPage username={username} category="service" />;
}