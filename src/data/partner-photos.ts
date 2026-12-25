import type { GalleryItem } from "@/data/gallery";

const photo = (n: number, alt: string): GalleryItem => ({ src: `/images/gallery/outreach/potters-village-${n}.jpg`, alt, w: 1600, h: 1066, tag: "outreach", type: "image" });

/** Donation-day photos shown on /partners. New ones added in Admin > Gallery > Outreach appear there by themselves. */
export const donationPhotos: GalleryItem[] = [
  photo(27, "The TWC team behind the items donated to The Potter's Village"),
  photo(30, "A TWC volunteer handing out drinks to the children"),
  photo(31, "A TWC volunteer sharing snacks at The Potter's Village"),
  photo(11, "The TWC team being welcomed at The Potter's Village"),
  photo(7, "A prayer with the TWC team at The Potter's Village"),
  photo(19, "A TWC team member speaking at The Potter's Village"),
  photo(21, "A TWC team member sharing a word of encouragement"),
];
