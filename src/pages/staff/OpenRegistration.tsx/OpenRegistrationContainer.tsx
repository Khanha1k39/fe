import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  fetchOpenRegistrationData,
  openRegistration,
  selectRooms,
  selectRoomTypes,
  selectLoadStatus,
  selectRegistrationError,
} from "@store/slices/registrationSlice";
import StaffOpenRegistrationPage from "./OpenRegistrationPage";

export default function StaffOpenRegistrationContainer() {
  const dispatch = useAppDispatch();
  const rooms = useAppSelector(selectRooms);
  const roomTypes = useAppSelector(selectRoomTypes);
  const loadStatus = useAppSelector(selectLoadStatus);
  const error = useAppSelector(selectRegistrationError);
  useEffect(() => {
    dispatch(fetchOpenRegistrationData());
  }, [dispatch]);

  if (loadStatus === "loading") return <div>Loading...</div>;
  if (loadStatus === "failed") return <div>Error: {error}</div>;

  return (
    <StaffOpenRegistrationPage
      rooms={rooms.slice(0, 12)}
      roomTypes={roomTypes}
      onSubmit={async (payload, message) => {
        console.log("hihi");
        await dispatch(openRegistration({ payload, message })).unwrap();
      }}
    />
  );
}
