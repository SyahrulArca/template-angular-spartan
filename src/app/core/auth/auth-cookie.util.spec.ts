import { pickAuthTokensFromBody } from './auth-cookie.util';

describe('pickAuthTokensFromBody', () => {
  it('reads configured keys from an object body', () => {
    expect(
      pickAuthTokensFromBody(
        { accessToken: 'a1', refreshToken: 'r1', extra: 1 },
        'accessToken',
        'refreshToken',
      ),
    ).toEqual({ accessToken: 'a1', refreshToken: 'r1' });
  });

  it('returns empty for non-object bodies', () => {
    expect(pickAuthTokensFromBody(null, 'accessToken', 'refreshToken')).toEqual({});
    expect(pickAuthTokensFromBody('x', 'accessToken', 'refreshToken')).toEqual({});
  });
});