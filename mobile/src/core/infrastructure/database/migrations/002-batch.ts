/** One recoverable import plan; its item identities and metadata are persisted together. */
export const batchSchema = `
CREATE TABLE capture_batch (
  slot INTEGER PRIMARY KEY CHECK(slot=1),
  manifest TEXT NOT NULL CHECK(length(manifest)>0)
);
`;
