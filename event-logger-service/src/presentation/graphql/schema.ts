import { makeExecutableSchema } from "@graphql-tools/schema";
import { mergeResolvers } from "@graphql-tools/merge";
import { baseTypeDefs } from "./base.type-defs";
import { eventLogTypeDefs, getEventLogsResolver, getMetricsResolver } from "./resolvers";

const resolvers = mergeResolvers([getEventLogsResolver, getMetricsResolver]);

export const schema = makeExecutableSchema({
  typeDefs: [baseTypeDefs, eventLogTypeDefs],
  resolvers,
});
