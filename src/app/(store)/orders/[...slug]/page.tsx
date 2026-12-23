export default async function OrderDetailsPage({
  params
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = await params
  const orderId = slug[0]
  const orderItemId = slug[2]

  return (
    <div>
      orderId: {orderId}
      orderItemId: {orderItemId}
    </div>
  );
};