import { BRAND_NAME } from '../../shared/brand.js';

export { BRAND_NAME };

export const defaultAgencyName = () => {
  const fromEnv = process.env.AGENCY_NAME?.trim();
  return fromEnv || BRAND_NAME;
};

export default { BRAND_NAME, defaultAgencyName };
