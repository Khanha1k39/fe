import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { RootState } from "@store/index";
import type { PayloadAction } from "@reduxjs/toolkit";
import apiClient from "@/services/api/axiosService";
import { message } from "antd";
export type Gender = "MALE" | "FEMALE" | "ALL";

export type RoomDTO = {
  id: number;
  roomNumber: string;
  gender: Gender | null;
  available: number | null;
  roomTypeId: number | null;
  roomTypeName: string | null;
  roomTypeCapacity: number | null;
  pricePerMonth: number | null;
  semesterId: number | null;
  createdAt: string;
  updatedAt: string;
};

export type RoomTypeDTO = {
  id: number;
  name: string;
  capacity: number;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type LoadOpenRegistrationResponse = {
  success: boolean;
  message: string;
  data: {
    rooms: RoomDTO[];
    roomTypes: RoomTypeDTO[];
  };
  errorCode: string | null;
};

export type OpenRegistrationPayload = {
  semesterInfo: {
    code: string;
    name: string;
    regStartAt: string; // ISO datetime
    stayStartDate: string; // YYYY-MM-DD
    stayEndDate: string; // YYYY-MM-DD
  };
  typePrices: { roomTypeId: number; pricePerMonth: number }[];
  roomConfigs: {
    roomId: number;
    roomTypeId: number;
    gender: Gender;
    capacity?: number;
    available?: number;
  }[];
};

type RegistrationState = {
  rooms: RoomDTO[];
  roomTypes: RoomTypeDTO[];
  loadStatus: "idle" | "loading" | "succeeded" | "failed";
  submitStatus: "idle" | "loading" | "succeeded" | "failed";
  error?: string | null;
};

const initialState: RegistrationState = {
  rooms: [],
  roomTypes: [],
  loadStatus: "idle",
  submitStatus: "idle",
  error: null,
};

export const fetchOpenRegistrationData = createAsyncThunk<
  { rooms: RoomDTO[]; roomTypes: RoomTypeDTO[] },
  void,
  { rejectValue: string }
>("registration/fetchOpenRegistrationData", async (_, { rejectWithValue }) => {
  try {
    const res = await apiClient.get("/staff/semesters/open-registration-form");
    const data = res.data as LoadOpenRegistrationResponse;
    console.log(data);

    if (!data?.success) return rejectWithValue(data?.message ?? "Load failed");
    console.log(data);
    return { rooms: data.data.rooms, roomTypes: data.data.roomTypes };
  } catch (e: any) {
    console.log(e);

    return rejectWithValue(e?.message ?? "Load failed");
  }
});

export const openRegistration = createAsyncThunk<
  void,
  OpenRegistrationPayload,
  { rejectValue: string }
>(
  "registration/openRegistration",
  async ({ payload, message }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post(
        "/staff/semesters/open-registration",
        payload
      );
      const data = res.data as { success: boolean; message: string };

      if (data && data.success === false) {
        const errorMsg = data.message ?? "Mở đợt đăng ký thất bại";
        message.error(errorMsg);
        return rejectWithValue(errorMsg);
      }
      message.success(data.message || "Mở đợt đăng ký thành công");
      return;
    } catch (e: any) {
      const errorMsg =
        e?.response?.data?.message ?? e?.message ?? "Mở đợt đăng ký thất bại";
      message.error(errorMsg);
      return rejectWithValue(errorMsg);
    }
  }
);

const registrationSlice = createSlice({
  name: "registration",
  initialState,
  reducers: {
    setRooms(state, action: PayloadAction<RoomDTO[]>) {
      state.rooms = action.payload;
    },
    setRoomTypes(state, action: PayloadAction<RoomTypeDTO[]>) {
      state.roomTypes = action.payload;
    },

    resetSubmitState(state) {
      state.submitStatus = "idle";
      state.error = null;
    },
    clearRegistrationData(state) {
      state.rooms = [];
      state.roomTypes = [];
      state.loadStatus = "idle";
      state.submitStatus = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // load
      .addCase(fetchOpenRegistrationData.pending, (state) => {
        state.loadStatus = "loading";
        state.error = null;
      })
      .addCase(fetchOpenRegistrationData.fulfilled, (state, action) => {
        state.loadStatus = "succeeded";
        state.rooms = action.payload.rooms;
        state.roomTypes = action.payload.roomTypes;
      })
      .addCase(fetchOpenRegistrationData.rejected, (state, action) => {
        state.loadStatus = "failed";
        state.error = action.payload ?? "Load failed";
      })

      // submit
      .addCase(openRegistration.pending, (state) => {
        state.submitStatus = "loading";
        state.error = null;
      })
      .addCase(openRegistration.fulfilled, (state) => {
        state.submitStatus = "succeeded";
      })
      .addCase(openRegistration.rejected, (state, action) => {
        state.submitStatus = "failed";
        state.error = action.payload ?? "Submit failed";
      });
  },
});

export const {
  setRooms,
  setRoomTypes,
  resetSubmitState,
  clearRegistrationData,
} = registrationSlice.actions;

export default registrationSlice.reducer;

// selectors
export const selectRegistration = (state: RootState) => state.registration;
export const selectRooms = (state: RootState) => state.registration.rooms;
export const selectRoomTypes = (state: RootState) =>
  state.registration.roomTypes;
export const selectLoadStatus = (state: RootState) =>
  state.registration.loadStatus;
export const selectSubmitStatus = (state: RootState) =>
  state.registration.submitStatus;
export const selectRegistrationError = (state: RootState) =>
  state.registration.error;
