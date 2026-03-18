import gql from "graphql-tag";

export const eventLogTypeDefs = gql`
  type EventLog {
    _id: ID!
    eventType: String!
    executionTimeMs: Int!
    recordCount: Int!
    metadata: String!
    timestamp: DateTime!
    receivedAt: DateTime!
  }

  type GetEventLogsResult {
    data: [EventLog!]!
    total: Int!
    page: Int!
    limit: Int!
    hasMore: Boolean!
  }

  input GetEventLogsFiltersInput {
    eventType: String
    fromDate: DateTime
    toDate: DateTime
  }

  input GetEventLogsPaginationInput {
    page: Int!
    limit: Int!
  }

  input GetEventLogsInput {
    filters: GetEventLogsFiltersInput
    pagination: GetEventLogsPaginationInput!
  }

  type MetricPoint {
    timestamp: Float!
    executionTimeMs: Float!
  }

  type GetMetricsResult {
    operation: String!
    points: [MetricPoint!]!
  }

  input GetMetricsInput {
    operation: String!
    fromMs: Float!
    toMs: Float!
  }

  extend type Query {
    getEventLogs(input: GetEventLogsInput!): GetEventLogsResult!
    getMetrics(input: GetMetricsInput!): GetMetricsResult!
  }
`;
