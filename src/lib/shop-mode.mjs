export const shopEnabled = (env = process.env) => env.DEMO_MODE === 'true'
  ? env.SHOP_PREVIEW === 'true'
  : env.SHOP_ENABLED !== 'false';
