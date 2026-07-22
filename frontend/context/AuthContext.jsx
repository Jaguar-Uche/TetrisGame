import { createContext, useEffect, useState} from "react";
import axiosInstance from '../src/utils/axiosInstance';
import toast from "react-hot-toast";


export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [authUser, setAuthUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = async () => {
        // Offline guest
        const offlineGuestFallback = {
            _id: "6a08dae02b00723222490b9d",
            username: "Guest",
            email: "guest@jaguar-uche.com",
            role: "guest",
            createdAt: "2026-05-16T21:00:16.367Z",
            updatedAt: "2026-05-16T21:00:16.367Z",
            __v: 0
        };

        try {
            // Set Loading to true, so the UI pauses
            setLoading(true);
            // Try to fetch data from the backend, to see whether a user is active
            const { data } = await axiosInstance.get("/user/status");
            
            // If data.success ie, it was successful
            if (data.success) {
                // Update the authUser with the data got from backend
                setAuthUser(data.user);
                // Set the token to the data from backend
                setToken(data.token);
                // Update the localstorage to house the token
                localStorage.setItem("token", data.token);
            } else {
                // Token is likely invalid or expired

                // Set the authUser to the offline version of guest
                setAuthUser(offlineGuestFallback);
                // Set token to null, since it is not an authenticated login
                setToken(null);
                // Remove the token from localStorage since data was most likely not successful ie user not found or stn
                localStorage.removeItem("token"); 
            }
        } catch (error) {
            console.warn("Network error or backend down. Falling back to offline guest mode.");
            // Set the user to guest so they can play
            setAuthUser(offlineGuestFallback);
            // Clear the token in state so the app knows it's an unauthenticated session right now
            setToken(null);
            // We deliberately DO NOT call localStorage.removeItem("token") here. 
            // If it's just a temporary network drop, we want their real token waiting for them when they reconnect.
        } finally {
            // Sync UI back
            setLoading(false);
        }
    };

    const login = async (status, credentials)=>{
        try {
            // Fetch data from the backend, status is for login, and signup, since the routes is the same except for status
            const {data } = await axiosInstance.post(`/user/${status}`, credentials)
            if(data.success){
                // Show the message sent ie login successful
                toast.success(data.message)
                // send the data and the token so it can be used to finalize login
                return { success: true, user: data.user, token : data.token};
            }
            else{
                // Show the error message if there is an error 
                toast.error(data.message);
                // Return false so that it can be used in the request here 
                return { success: false };
            }
        } catch (error) {
            const errorMsg = error.response?.data?.message || error.message || "Something went wrong";
            toast.error(errorMsg);
            return { success: false, error };
        } 
    }

    const finalizeLogin = (user, token) => {
        if (!token) {
            console.error("finalizeLogin was called without a valid token!");
            return;
        }
        setAuthUser(user);
        setToken(token);
        localStorage.setItem("token", token);
    };

    const logout = async ()=>{
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        toast.success("Logged Out Successfully");
        // Call checkAuth so that you get logged in to guest user
        checkAuth();
    }

    const value = {authUser, loading, login, logout, finalizeLogin, setLoading, setAuthUser}

    useEffect(()=>{
        // Run once it is mounted
        checkAuth();
    },[])

    return (<AuthContext.Provider value={value}>{children}</AuthContext.Provider>)
}