import { makeExecutableSchema } from "@graphql-tools/schema";
import { mergeResolvers } from "@graphql-tools/merge";
import { baseTypeDefs } from "./base.type-defs";
import { harvestTypeDefs, searchRecordsResolver, fetchAndSaveResolver, uploadAndStoreResolver } from "./resolvers";

const resolvers = mergeResolvers([searchRecordsResolver, fetchAndSaveResolver, uploadAndStoreResolver]);

export const schema = makeExecutableSchema({
  typeDefs: [baseTypeDefs, harvestTypeDefs],
  resolvers,
});
