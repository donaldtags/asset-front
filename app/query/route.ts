// import postgres from 'postgres';

// const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

// async function listassets() {
// 	const data = await sql`
//     SELECT assets.amount, users.name
//     FROM assets
//     JOIN users ON assets.customer_id = users.id
//     WHERE assets.amount = 666;
//   `;

// 	return data;
// }

export async function GET() {
  return Response.json({
    message:
      'Uncomment this file and remove this line. You can delete this file when you are finished.',
  });
  // try {
  // 	return Response.json(await listassets());
  // } catch (error) {
  // 	return Response.json({ error }, { status: 500 });
  // }
}
