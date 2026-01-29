/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as assistantSessions from "../assistantSessions.js";
import type * as eligibility from "../eligibility.js";
import type * as locks from "../locks.js";
import type * as profiles from "../profiles.js";
import type * as shortlists from "../shortlists.js";
import type * as stages from "../stages.js";
import type * as tasks from "../tasks.js";
import type * as universities from "../universities.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  assistantSessions: typeof assistantSessions;
  eligibility: typeof eligibility;
  locks: typeof locks;
  profiles: typeof profiles;
  shortlists: typeof shortlists;
  stages: typeof stages;
  tasks: typeof tasks;
  universities: typeof universities;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
