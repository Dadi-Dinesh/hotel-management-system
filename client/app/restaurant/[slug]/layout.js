export default async function RestaurantLayout({ children, params }) {
  const { slug } = await params;
  return <div data-restaurant={slug}>{children}</div>;
}
