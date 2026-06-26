import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import { documentsApi } from "./documentsApi";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [documentsApi.reducerPath]: documentsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(documentsApi.middleware),
});
