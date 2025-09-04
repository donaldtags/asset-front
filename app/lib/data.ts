import postgres from 'postgres';
import {
  CustomerField,
  usersTableType,
  InvoiceForm,
  assetsTable,
  LatestInvoiceRaw,
  Revenue,
} from './definitions';
import { formatCurrency } from './utils';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchRevenue() {
  try {
    // Artificially delay a response for demo purposes.
    // Don't do this in production :)

    // console.log('Fetching revenue data...');
    // await new Promise((resolve) => setTimeout(resolve, 3000));

    const data = await sql<Revenue[]>`SELECT * FROM revenue`;

    // console.log('Data fetch completed after 3 seconds.');

    return data;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch revenue data.');
  }
}

export async function fetchLatestassets() {
  try {
    const data = await sql<LatestInvoiceRaw[]>`
      SELECT assets.amount, users.name, users.image_url, users.email, assets.id
      FROM assets
      JOIN users ON assets.customer_id = users.id
      ORDER BY assets.date DESC
      LIMIT 5`;

    const latestassets = data.map((invoice) => ({
      ...invoice,
      amount: formatCurrency(invoice.amount),
    }));
    return latestassets;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the latest assets.');
  }
}

export async function fetchCardData() {
  try {
    // You can probably combine these into a single SQL query
    // However, we are intentionally splitting them to demonstrate
    // how to initialize multiple queries in parallel with JS.
    const invoiceCountPromise = sql`SELECT COUNT(*) FROM assets`;
    const customerCountPromise = sql`SELECT COUNT(*) FROM users`;
    const assetstatusPromise = sql`SELECT
         SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS "paid",
         SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS "pending"
         FROM assets`;

    const data = await Promise.all([
      invoiceCountPromise,
      customerCountPromise,
      assetstatusPromise,
    ]);

    const numberOfassets = Number(data[0][0].count ?? '0');
    const numberOfusers = Number(data[1][0].count ?? '0');
    const totalPaidassets = formatCurrency(data[2][0].paid ?? '0');
    const totalPendingassets = formatCurrency(data[2][0].pending ?? '0');

    return {
      numberOfusers,
      numberOfassets,
      totalPaidassets,
      totalPendingassets,
    };
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch card data.');
  }
}

const ITEMS_PER_PAGE = 6;
export async function fetchFilteredassets(
  query: string,
  currentPage: number,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const assets = await sql<assetsTable[]>`
      SELECT
        assets.id,
        assets.amount,
        assets.date,
        assets.status,
        users.name,
        users.email,
        users.image_url
      FROM assets
      JOIN users ON assets.customer_id = users.id
      WHERE
        users.name ILIKE ${`%${query}%`} OR
        users.email ILIKE ${`%${query}%`} OR
        assets.amount::text ILIKE ${`%${query}%`} OR
        assets.date::text ILIKE ${`%${query}%`} OR
        assets.status ILIKE ${`%${query}%`}
      ORDER BY assets.date DESC
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `;

    return assets;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch assets.');
  }
}

export async function fetchassetsPages(query: string) {
  try {
    const data = await sql`SELECT COUNT(*)
    FROM assets
    JOIN users ON assets.customer_id = users.id
    WHERE
      users.name ILIKE ${`%${query}%`} OR
      users.email ILIKE ${`%${query}%`} OR
      assets.amount::text ILIKE ${`%${query}%`} OR
      assets.date::text ILIKE ${`%${query}%`} OR
      assets.status ILIKE ${`%${query}%`}
  `;

    const totalPages = Math.ceil(Number(data[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch total number of assets.');
  }
}

export async function fetchInvoiceById(id: string) {
  try {
    const data = await sql<InvoiceForm[]>`
      SELECT
        assets.id,
        assets.customer_id,
        assets.amount,
        assets.status
      FROM assets
      WHERE assets.id = ${id};
    `;

    const invoice = data.map((invoice) => ({
      ...invoice,
      // Convert amount from cents to dollars
      amount: invoice.amount / 100,
    }));

    return invoice[0];
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoice.');
  }
}

export async function fetchusers() {
  try {
    const users = await sql<CustomerField[]>`
      SELECT
        id,
        name
      FROM users
      ORDER BY name ASC
    `;

    return users;
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch all users.');
  }
}

export async function fetchFilteredusers(query: string) {
  try {
    const data = await sql<usersTableType[]>`
		SELECT
		  users.id,
		  users.name,
		  users.email,
		  users.image_url,
		  COUNT(assets.id) AS total_assets,
		  SUM(CASE WHEN assets.status = 'pending' THEN assets.amount ELSE 0 END) AS total_pending,
		  SUM(CASE WHEN assets.status = 'paid' THEN assets.amount ELSE 0 END) AS total_paid
		FROM users
		LEFT JOIN assets ON users.id = assets.customer_id
		WHERE
		  users.name ILIKE ${`%${query}%`} OR
        users.email ILIKE ${`%${query}%`}
		GROUP BY users.id, users.name, users.email, users.image_url
		ORDER BY users.name ASC
	  `;

    const users = data.map((customer) => ({
      ...customer,
      total_pending: formatCurrency(customer.total_pending),
      total_paid: formatCurrency(customer.total_paid),
    }));

    return users;
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch customer table.');
  }
}
