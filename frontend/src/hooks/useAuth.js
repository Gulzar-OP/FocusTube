import { useSelector, useDispatch } from "react-redux";

import {
    loginUser,
    registerUser,
    logoutUser
} from "../redux/slices/authSlice";

export default function useAuth() {

    const dispatch = useDispatch();

    const auth = useSelector((state) => state.auth);

    return {
        ...auth,

        login: (data) =>
            dispatch(loginUser(data)).unwrap(),

        register: (data) =>
            dispatch(registerUser(data)).unwrap(),

        logout: () =>
            dispatch(logoutUser()).unwrap()
    };
}