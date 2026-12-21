import { Portfolio } from './portfolio';

describe('Portfolio', () => {
  it('should create an instance', () => {
    expect(new Portfolio('1', 'Test').name).toBe('Test');
  });
});
