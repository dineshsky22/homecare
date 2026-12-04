import { getDatabase } from './db';

// Only the public service catalogue goes to the browser, never client/staff data
export async function getPublicServices() {
  return ((await getDatabase()).services || []).map(
    ({ id, name, description, hourlyRate, dailyRate, features }) =>
      ({ id, name, description, hourlyRate, dailyRate, features })
  );
}
