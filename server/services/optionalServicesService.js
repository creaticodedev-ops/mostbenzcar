import AgencySettings from '../models/AgencySettings.js';
import {
  normalizeCatalog,
  publicCatalog,
  DEFAULT_OPTIONAL_SERVICES,
} from '../../shared/optionalServices.js';

const plainList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((item) => (item?.toObject ? item.toObject() : item));
  return [];
};

/**
 * Catalog of optional services for an agency.
 * Until an administrator saves the list, the Jawaz and baby-seat defaults are
 * offered with no price, so nothing is added to the total.
 */
export const getOptionalServices = async (ownerId) => {
  if (!ownerId) return normalizeCatalog(DEFAULT_OPTIONAL_SERVICES);
  const doc = await AgencySettings.findOne({ owner: ownerId })
    .select('optionalServices optionalServicesConfigured')
    .lean();
  if (!doc?.optionalServicesConfigured) return normalizeCatalog(DEFAULT_OPTIONAL_SERVICES);
  return normalizeCatalog(plainList(doc.optionalServices));
};

export const getPublicOptionalServices = async (ownerId) =>
  publicCatalog(await getOptionalServices(ownerId));

export const updateOptionalServices = async (ownerId, list) => {
  const { getOrCreateAgencySettings } = await import('./agencySettingsService.js');
  const doc = await getOrCreateAgencySettings(ownerId);
  if (!doc) throw new Error('Owner required');
  const normalized = normalizeCatalog(Array.isArray(list) ? list : []);
  doc.optionalServices = normalized;
  doc.optionalServicesConfigured = true;
  doc.markModified('optionalServices');
  await doc.save();
  const fresh = await AgencySettings.findOne({ owner: ownerId }).select('optionalServices').lean();
  return normalizeCatalog(plainList(fresh?.optionalServices));
};
