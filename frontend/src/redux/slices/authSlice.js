import {
    createSlice,
    createAsyncThunk
} from "@reduxjs/toolkit";

import {
    registerAPI,
    loginAPI,
    logoutAPI,
    getCurrentUserAPI
} from "../../services/authApi";

const getError = (error) =>
    error.response?.data?.message ||
    error.message ||
    "Something went wrong";


// REGISTER

export const registerUser = createAsyncThunk(
    "auth/register",
    async (data, { rejectWithValue }) => {
        try {
            const response = await registerAPI(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(getError(error));
        }
    }
);


// LOGIN

export const loginUser = createAsyncThunk(
    "auth/login",
    async (data, { rejectWithValue }) => {
        try {
            const response = await loginAPI(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(getError(error));
        }
    }
);


// LOGOUT

export const logoutUser = createAsyncThunk(
    "auth/logout",
    async (_, { rejectWithValue }) => {
        try {
            await logoutAPI();
            return null;
        } catch (error) {
            return rejectWithValue(getError(error));
        }
    }
);


// CURRENT USER

export const getCurrentUser = createAsyncThunk(
    "auth/getCurrentUser",
    async (_, { rejectWithValue }) => {
        try {
            const response = await getCurrentUserAPI();
            return response.data;
        } catch (error) {
            return rejectWithValue(getError(error));
        }
    }
);


const initialState = {
    user: null,
    isAuthenticated: false,
    loading: false,
    initialized: false,
    error: null
};


const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {

        builder

            // REGISTER

            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
            })

            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // LOGIN

            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
            })

            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // LOGOUT

            .addCase(logoutUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(logoutUser.fulfilled, (state) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
            })

            .addCase(logoutUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })


            // CURRENT USER

            .addCase(getCurrentUser.pending, (state) => {
                state.initialized = false;
            })

            .addCase(getCurrentUser.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
                state.initialized = true;
            })

            .addCase(getCurrentUser.rejected, (state) => {
                state.user = null;
                state.isAuthenticated = false;
                state.initialized = true;
            });
    }
});

export const { clearError } = authSlice.actions;

export default authSlice.reducer;