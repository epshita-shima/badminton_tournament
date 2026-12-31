import { configureStore } from '@reduxjs/toolkit'
import { apiSlice } from './features/api/apiSlice.js'
import authReducer from './features/auth/authSlice.js'
import themeReducer from './features/theme/themeSlice.js'

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    auth: authReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
})
