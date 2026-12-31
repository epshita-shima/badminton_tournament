import { createSlice } from '@reduxjs/toolkit'
import { readStoredTheme } from '../../utils/storage.js'

const initialState = {
  mode: typeof window === 'undefined' ? 'dark' : readStoredTheme(),
}

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme(state, action) {
      state.mode = action.payload === 'light' ? 'light' : 'dark'
    },
    toggleTheme(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark'
    },
  },
})

export const { setTheme, toggleTheme } = themeSlice.actions
export default themeSlice.reducer
