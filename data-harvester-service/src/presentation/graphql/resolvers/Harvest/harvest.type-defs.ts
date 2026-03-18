import gql from "graphql-tag";

export const harvestTypeDefs = gql`
  type RecordLocation {
    country: String!
    city: String!
    state: String!
    postcode: String!
  }

  type HarvestedRecord {
    _id: ID!
    externalId: String!
    firstName: String!
    lastName: String!
    email: String!
    gender: String!
    location: RecordLocation!
    phone: String!
    nationality: String!
    createdAt: DateTime!
  }

  type FetchAndSaveResult {
    filePath: String!
    totalRecords: Int!
    executionTimeMs: Int!
  }

  type UploadAndStoreResult {
    storedCount: Int!
    executionTimeMs: Int!
  }

  input SearchFiltersInput {
    firstName: String
    lastName: String
    email: String
    gender: String
    nationality: String
    country: String
  }

  input PaginationInput {
    page: Int!
    limit: Int!
  }

  input SearchRecordsInput {
    filters: SearchFiltersInput
    pagination: PaginationInput!
  }

  type SearchRecordsResult {
    data: [HarvestedRecord!]!
    total: Int!
    page: Int!
    limit: Int!
    hasMore: Boolean!
  }

  extend type Query {
    searchRecords(input: SearchRecordsInput!): SearchRecordsResult!
  }

  extend type Mutation {
    fetchAndSaveRecords: FetchAndSaveResult!
    uploadAndStoreRecords(filePath: String!): UploadAndStoreResult!
  }
`;
