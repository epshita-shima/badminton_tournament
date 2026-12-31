import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  user: null,
  accessToken: null,
  status: 'idle',
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.status = 'authenticated'
    },
    setAuthStatus(state, action) {
      state.status = action.payload
    },
    clearCredentials(state) {
      state.user = null
      state.accessToken = null
      state.status = 'unauthenticated'
    },
  },
})

export const { setCredentials, setAuthStatus, clearCredentials } = authSlice.actions
export default authSlice.reducer
