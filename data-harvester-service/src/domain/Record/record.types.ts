import type { ObjectId } from "mongodb";

export interface RecordLocation {
  country: string;
  city: string;
  state: string;
  postcode: string;
}

export interface HarvestedRecord {
  _id: ObjectId;
  externalId: string;
  firstName: string;
  lastName: string;
  email: string;
  gender: string;
  location: RecordLocation;
  phone: string;
  nationality: string;
  createdAt: Date;
}

export interface RawApiUser {
  login: { uuid: string };
  name: { first: string; last: string };
  email: string;
  gender: string;
  location: {
    country: string;
    city: string;
    state: string;
    postcode: string | number;
  };
  phone: string;
  nat: string;
}

export interface RawApiResponse {
  results: RawApiUser[];
  info: {
    seed: string;
    results: number;
    page: number;
    version: string;
  };
}
