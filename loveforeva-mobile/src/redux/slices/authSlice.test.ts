import authReducer, {
  signUp,
  signIn,
  logout,
  restoreAuth,
  clearError,
  AuthState,
} from '../slices/authSlice';

describe('authSlice', () => {
  const initialState: AuthState = {
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
  };

  it('should handle initial state', () => {
    expect(authReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('should handle clearError', () => {
    const previousState: AuthState = {
      ...initialState,
      error: 'Some error',
    };
    expect(authReducer(previousState, clearError())).toEqual(initialState);
  });

  it('should handle signUp.pending', () => {
    const action = { type: signUp.pending.type };
    const state = authReducer(initialState, action);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should handle signUp.fulfilled', () => {
    const payload = {
      accessToken: 'access_token_123',
      refreshToken: 'refresh_token_123',
      user: {
        id: 'user_1',
        email: 'test@example.com',
        first_name: 'John',
        last_name: 'Doe',
      },
    };
    const action = {
      type: signUp.fulfilled.type,
      payload,
    };
    const state = authReducer(initialState, action);
    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('access_token_123');
    expect(state.refreshToken).toBe('refresh_token_123');
  });

  it('should handle signUp.rejected', () => {
    const action = {
      type: signUp.rejected.type,
      payload: 'Email already exists',
    };
    const state = authReducer(initialState, action);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Email already exists');
    expect(state.isAuthenticated).toBe(false);
  });

  it('should handle signIn.pending', () => {
    const action = { type: signIn.pending.type };
    const state = authReducer(initialState, action);
    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should handle signIn.fulfilled', () => {
    const payload = {
      accessToken: 'access_token_456',
      refreshToken: 'refresh_token_456',
      user: {
        id: 'user_1',
        email: 'test@example.com',
        first_name: 'John',
      },
    };
    const action = {
      type: signIn.fulfilled.type,
      payload,
    };
    const state = authReducer(initialState, action);
    expect(state.isLoading).toBe(false);
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('access_token_456');
  });

  it('should handle logout.fulfilled', () => {
    const previousState: AuthState = {
      accessToken: 'access_token_123',
      refreshToken: 'refresh_token_123',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    };
    const action = { type: logout.fulfilled.type };
    const state = authReducer(previousState, action);
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should handle restoreAuth.fulfilled', () => {
    const payload = {
      accessToken: 'restored_access_token',
      refreshToken: 'restored_refresh_token',
    };
    const action = {
      type: restoreAuth.fulfilled.type,
      payload,
    };
    const state = authReducer(initialState, action);
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('restored_access_token');
  });

  it('should handle restoreAuth.rejected', () => {
    const previousState: AuthState = {
      ...initialState,
      isAuthenticated: true,
    };
    const action = { type: restoreAuth.rejected.type };
    const state = authReducer(previousState, action);
    expect(state.isAuthenticated).toBe(false);
  });
});
