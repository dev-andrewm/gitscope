import { z } from "zod";

export const WatchlistStoreSchema = z.record(z.string(), z.array(z.string()));
