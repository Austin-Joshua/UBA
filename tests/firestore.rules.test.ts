/**
 * Firestore Security Rules test suite (run against Firebase Firestore Emulator).
 *
 * Usage (requires firebase-tools & @firebase/rules-unit-testing installed):
 *   firebase emulators:exec --only firestore "npx vitest run tests/firestore.rules.test.ts"
 *
 * Note: Kept in `tests/` outside `src/` so standard unit test runs remain fast
 * without requiring a running Java Firestore emulator.
 */
import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, afterAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, getDocs, collection, setDoc, updateDoc } from 'firebase/firestore';

const PROJECT_ID = 'uba-event-rules-test';
const ADMIN_EMAIL = 'austinjoshuamj@gmail.com';
const SECOND_ADMIN_EMAIL = 'viswajithrs17@gmail.com';

let testEnv: RulesTestEnvironment;

describe('GRAMATHON 27 Firestore Security Rules (Emulator)', () => {
  beforeAll(async () => {
    const rules = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules },
    });
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'gramathon_team_registrations', 'team_1'), {
        teamId: 'GRM27-TEST01',
        teamName: 'Test Team',
        checkedIn: false,
      });
      await setDoc(doc(db, 'gramathon_email_locks', 'lock_1'), { registrationId: 'team_1' });
      await setDoc(doc(db, 'uba_config', 'gramathon_27'), { name: 'GRAMATHON ’27' });
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('denies unauthenticated reads, queries, creates, updates, and deletes', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(db, 'gramathon_team_registrations', 'team_1')));
    await assertFails(getDocs(collection(db, 'gramathon_team_registrations')));
    await assertFails(setDoc(doc(db, 'gramathon_team_registrations', 'team_new'), { teamName: 'Forged' }));
    await assertFails(updateDoc(doc(db, 'gramathon_team_registrations', 'team_1'), { checkedIn: true }));
    await assertFails(deleteDoc(doc(db, 'gramathon_team_registrations', 'team_1')));
  });

  it('denies unverified allowlisted user and verified non-allowlisted user', async () => {
    const unverified = testEnv
      .authenticatedContext('u1', { email: ADMIN_EMAIL, email_verified: false })
      .firestore();
    await assertFails(getDoc(doc(unverified, 'gramathon_team_registrations', 'team_1')));

    const nonAdmin = testEnv
      .authenticatedContext('u2', { email: 'random@gmail.com', email_verified: true })
      .firestore();
    await assertFails(getDoc(doc(nonAdmin, 'gramathon_team_registrations', 'team_1')));
    await assertFails(setDoc(doc(nonAdmin, 'uba_config', 'gramathon_27'), { name: 'Hacked' }));
  });

  it('allows verified allowlisted admins to read registrations, but denies direct client updates and deletes', async () => {
    const admin1 = testEnv
      .authenticatedContext('a1', { email: ADMIN_EMAIL, email_verified: true })
      .firestore();
    const admin2 = testEnv
      .authenticatedContext('a2', { email: SECOND_ADMIN_EMAIL, email_verified: true })
      .firestore();

    await assertSucceeds(getDoc(doc(admin1, 'gramathon_team_registrations', 'team_1')));
    await assertSucceeds(getDoc(doc(admin2, 'gramathon_team_registrations', 'team_1')));
    // Direct client check-in update & delete must fail; both run through atomic Cloud Functions
    await assertFails(updateDoc(doc(admin1, 'gramathon_team_registrations', 'team_1'), { checkedIn: true }));
    await assertFails(deleteDoc(doc(admin1, 'gramathon_team_registrations', 'team_1')));
    await assertFails(setDoc(doc(admin1, 'gramathon_team_registrations', 'team_forged'), { teamName: 'Forged' }));
  });

  it('denies all client access to internal uniqueness lock collections', async () => {
    const adminDb = testEnv
      .authenticatedContext('a1', { email: ADMIN_EMAIL, email_verified: true })
      .firestore();
    await assertFails(getDoc(doc(adminDb, 'gramathon_email_locks', 'lock_1')));
    await assertFails(setDoc(doc(adminDb, 'gramathon_email_locks', 'lock_2'), { registrationId: 'x' }));
    await assertFails(getDoc(doc(adminDb, 'gramathon_team_name_locks', 'n1')));
  });

  it('allows public reads of uba_config and admin-only writes', async () => {
    const anonDb = testEnv.unauthenticatedContext().firestore();
    const adminDb = testEnv
      .authenticatedContext('a1', { email: ADMIN_EMAIL, email_verified: true })
      .firestore();
    await assertSucceeds(getDoc(doc(anonDb, 'uba_config', 'gramathon_27')));
    await assertFails(setDoc(doc(anonDb, 'uba_config', 'gramathon_27'), { name: 'Bad' }));
    await assertSucceeds(setDoc(doc(adminDb, 'uba_config', 'gramathon_27'), { name: 'GRAMATHON ’27 Updated' }));
  });
});
