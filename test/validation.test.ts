import { describe, expect, it } from 'vitest';
import { createAgentInput, jsonSchema, runSkillInput, searchSkillsInput } from '../src/types.js';

describe('zod validation', () => {
  it('validates create agent', () => {
    const parsed = createAgentInput.parse({
      name: 'Lead Agent',
      description: 'Find leads',
      goals: ['find leads'],
      capabilities: ['web research']
    });
    expect(parsed.name).toBe('Lead Agent');
  });

  it('rejects invalid run skill input', () => {
    expect(() => runSkillInput.parse({ agentId: 'bad', skillId: 'bad', input: {} })).toThrow();
  });

  it('applies search defaults', () => {
    const parsed = searchSkillsInput.parse({});
    expect(parsed.limit).toBe(10);
  });

  it('accepts json object schemas', () => {
    expect(jsonSchema.parse({ input: 'string' })).toEqual({ input: 'string' });
  });
});
