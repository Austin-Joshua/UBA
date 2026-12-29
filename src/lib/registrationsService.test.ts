import { describe, expect, it } from 'vitest';
import {
  buildTeamQrPayload,
  sha256Hex,
  validateTeamSubmission,
  type CreateTeamRegistrationInput,
  type GramathonTeamRegistration,
} from './registrationsService';

function validInput(): CreateTeamRegistrationInput {
  return {
    teamName: 'Green Roots RIT',
    domainId: 'water-management',
    domainTitle: 'Water Management',
    problemSummary: 'Rainwater harvesting monitoring prototype.',
    leader: {
      name: 'Arun Kumar',
      email: 'arun@example.com',
      phone: '+91 9876543210',
      rollNumber: '2117230020001',
      department: 'CSE',
      year: '3rd Year',
    },
    members: [
      {
        name: 'Divya S',
        email: 'divya@example.com',
        phone: '+91 9876543211',
        rollNumber: '2117230020002',
        department: 'ECE',
        year: '3rd Year',
      },
    ],
    commitmentAccepted: true,
  };
}

describe('GRAMATHON 27 team registration validation', () => {
  it('accepts a valid 2-member team', () => {
    expect(validateTeamSubmission(validInput())).toBeNull();
  });

  it('rejects a 1-member team (below minimum of 2)', () => {
    const input = validInput();
    input.members = [];
    expect(validateTeamSubmission(input)).toMatch(/between 2 and 4 members/i);
  });

  it('rejects a 5-member team (above maximum of 4)', () => {
    const input = validInput();
    input.members = [
      { ...input.members[0], email: 'm2@example.com' },
      { ...input.members[0], email: 'm3@example.com' },
      { ...input.members[0], email: 'm4@example.com' },
      { ...input.members[0], email: 'm5@example.com' },
    ];
    expect(validateTeamSubmission(input)).toMatch(/between 2 and 4 members/i);
  });

  it('rejects duplicate member emails within the same team', () => {
    const input = validInput();
    input.members[0].email = input.leader.email;
    expect(validateTeamSubmission(input)).toMatch(/duplicate email/i);
  });

  it('requires accepting the commitment notice before submission', () => {
    const input = validInput();
    input.commitmentAccepted = false;
    expect(validateTeamSubmission(input)).toMatch(/commitment notice/i);
  });

  it('builds a deterministic verifiable QR payload containing v2 schema and SHA-256 hash', async () => {
    const hash = await sha256Hex('gramathon-test-payload');
    expect(hash).toHaveLength(64);
    const reg: GramathonTeamRegistration = {
      id: 'team_abc',
      teamId: 'GRM27-ABC123',
      eventId: 'gramathon-27',
      eventName: 'GRAMATHON ’27',
      teamName: 'Green Roots RIT',
      domainId: 'water-management',
      domainTitle: 'Water Management',
      leader: validInput().leader,
      members: validInput().members,
      teamSize: 2,
      commitmentAccepted: true,
      qrCredentialId: 'CRED-XYZ12345',
      qrHash: hash,
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
      createdAt: '2026-12-29T00:00:00.000Z',
    };
    const parsed = JSON.parse(buildTeamQrPayload(reg));
    expect(parsed.v).toBe(2);
    expect(parsed.org).toBe('UBA-RIT');
    expect(parsed.teamId).toBe('GRM27-ABC123');
    expect(parsed.hash).toBe(hash);
  });
});
