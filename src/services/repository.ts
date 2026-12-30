import { INITIAL_ACADEMY_STATE } from '../data/seedData';
import { AcademyState } from '../types';

const STORAGE_KEY = 'cricket_club_360_demo_state_v1';

/**
 * Firebase-Ready Repository Layer
 * ------------------------------------------------------------
 * In this school showcase DEMO MODE, all state persists in
 * browser localStorage via `LocalStorageAcademyRepository`.
 *
 * Production migration path:
 * 1. Swap `activeRepository` with a `FirestoreAcademyRepository`
 *    backed by Firebase Authentication + Cloud Firestore.
 * 2. Keep `/guardians/{playerId}` in a locked subcollection accessible
 *    only to the authenticated player, verified guardian, and academy admin.
 * 3. Enforce role claims (`player`, `coach`, `admin`) via Firestore Security Rules.
 * 4. Enable moderated chat triggers and signed parental consent flags.
 */
export interface AcademyRepository {
  readonly mode: 'DEMO_LOCAL_STORAGE' | 'FIREBASE_PRODUCTION';
  load(): AcademyState;
  save(state: AcademyState): void;
  reset(): AcademyState;
}

class LocalStorageAcademyRepository implements AcademyRepository {
  readonly mode = 'DEMO_LOCAL_STORAGE' as const;

  load(): AcademyState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return structuredClone(INITIAL_ACADEMY_STATE);
      }
      const parsed = JSON.parse(raw) as Partial<AcademyState>;
      return {
        ...structuredClone(INITIAL_ACADEMY_STATE),
        ...parsed,
      };
    } catch {
      return structuredClone(INITIAL_ACADEMY_STATE);
    }
  }

  save(state: AcademyState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }

  reset(): AcademyState {
    const fresh = structuredClone(INITIAL_ACADEMY_STATE);
    this.save(fresh);
    return fresh;
  }
}

export const activeRepository: AcademyRepository = new LocalStorageAcademyRepository();

export const FIREBASE_BLUEPRINT = {
  authProviders: ['Email/Password', 'School Google Workspace SSO'],
  collections: [
    { path: 'users/{uid}', access: 'Owner read/write profile basics; Coach/Admin directory read' },
    { path: 'guardians/{playerId}', access: 'STRICT PRIVATE: Player, Guardian, and Admin only' },
    { path: 'batches/{batchId}', access: 'Public read (authenticated); Coach/Admin write' },
    { path: 'matches/{matchId}', access: 'Authenticated read; Coach/Admin write; Players apply via Cloud Function' },
    { path: 'attendance/{recordId}', access: 'Player reads own; Coach/Admin reads & marks batch' },
    { path: 'fees/{invoiceId}', access: 'Player/Guardian reads own; Admin/Authorized Coach manages' },
    { path: 'chatThreads/{threadId}/messages/{msgId}', access: 'Participants only; supervised moderation triggers' },
    { path: 'moderationReports/{reportId}', access: 'Create by member; read/resolve by Coach/Admin' },
  ],
};
