/**
 * CMS dummy database seeding has been disabled.
 * Websites, customers, orders, enquiries, and audit logs are populated strictly from live actions.
 */
async function seedCMS() {
  console.log("Dummy CMS seeding is disabled. Create accounts and publish websites directly via the app.");
}

if (require.main === module) {
  seedCMS().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = seedCMS;
