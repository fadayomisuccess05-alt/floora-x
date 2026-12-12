import pg from 'pg';
const { Client } = pg;
const client = new Client({
  connectionString: 'postgresql://postgres.zrlygqiydtgluckdzvwv:9U8grdGaFX!*tWj@aws-1-eu-west-1.pooler.supabase.com:5432/postgres'
});
async function main() {
  try {
    await client.connect();
    const res = await client.query('SELECT tablename FROM pg_tables WHERE schemaname = \'public\'');
    console.log('Tables:', res.rows);
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await client.end();
  }
}
main();
