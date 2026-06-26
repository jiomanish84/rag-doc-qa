import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { auth } from "../firebase";

const firebaseBaseQuery = async (args, api, extraOptions) => {
    const baseQuery = fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_BASE_URL,
        prepareHeaders: async (headers) => {
            const user = auth.currentUser;
            if (user) {
                const token = await user.getIdToken();
                headers.set("Authorization", `Bearer ${token}`);
            }
            return headers;
        },
    });
    return baseQuery(args, api, extraOptions);
};

export const documentsApi = createApi({
    reducerPath: "documentsApi",
    baseQuery: firebaseBaseQuery,
    tagTypes: ["Document"],
    endpoints: (builder) => ({

        // GET all documents
        getDocuments: builder.query({
            query: () => "/documents",
            providesTags: ["Document"],
        }),

        // GET single document
        getDocument: builder.query({
            query: (id) => `/documents/${id}`,
            providesTags: (result, error, id) => [{ type: "Document", id }],
        }),

        // POST upload — sends FormData with file + metadata
        uploadDocument: builder.mutation({
            queryFn: async (file, api, extraOptions, baseQuery) => {
                const formData = new FormData();
                formData.append("file", file);
                return baseQuery({
                    url: "/documents/upload",
                    method: "POST",
                    body: formData,
                });
            },
            invalidatesTags: ["Document"],
        }),

        // DELETE document
        deleteDocument: builder.mutation({
            query: (id) => ({ url: `/documents/${id}`, method: "DELETE" }),
            invalidatesTags: ["Document"],
        }),
    }),
});

export const {
    useGetDocumentsQuery,
    useGetDocumentQuery,
    useUploadDocumentMutation,
    useDeleteDocumentMutation,
} = documentsApi;
