export interface IdeaCatalog {
  brands: string[];
  pics: string[];
  campaigns: { brand: string; name: string }[];
  pillars: string[];
}

export const DEFAULT_CATALOG: IdeaCatalog = {
  brands: [],
  pics: [],
  campaigns: [],
  pillars: [],
};

export function campaignsForBrand(catalog: IdeaCatalog, brand: string) {
  return catalog.campaigns
    .filter((campaign) => campaign.brand === brand)
    .map((campaign) => campaign.name);
}
