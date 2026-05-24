import { createContext, useEffect, useState} from "react";
import axiosInstance from '../src/utils/axiosInstance';
import toast from "react-hot-toast";


export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [authUser, setAuthUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = async () => {
        // Define the offline guest fallback using the exact data from your DB
        const offlineGuestFallback = {
            _id: "6a08dae02b00723222490b9d", // Stripped the $oid wrapper for frontend use
            username: "Guest",
            email: "guest@jaguar-uche.com",
            role: "guest",
            createdAt: "2026-05-16T21:00:16.367Z",
            updatedAt: "2026-05-16T21:00:16.367Z",
            __v: 0
        };

        try {
            setLoading(true);
            
            const { data } = await axiosInstance.get("/user/status");
            
            if (data.success) {
                setAuthUser(data.user);
                setToken(data.token);
                localStorage.setItem("token", data.token);
            } else {
                // Token is likely invalid or expired
                setAuthUser(offlineGuestFallback);
                setToken(null);
                localStorage.removeItem("token"); 
            }
        } catch (error) {
            console.warn("Network error or backend down. Falling back to offline guest mode.");
            
            // Set the user to guest so they can play
            setAuthUser(offlineGuestFallback);
            
            // Clear the token in state so the app knows it's an unauthenticated session right now
            setToken(null);
            
            // Note: We deliberately DO NOT call localStorage.removeItem("token") here. 
            // If it's just a temporary network drop, we want their real token waiting for them when they reconnect.
        } finally {
            setLoading(false);
        }
    };

    const login = async (status, credentials)=>{
        try {
            // setLoading(true);
            const {data } = await axiosInstance.post(`/user/${status}`, credentials)
        if(data.success){
            // setAuthUser(data.user);
            // setToken(data.token);
            // localStorage.setItem("token", data.token);
            toast.success(data.message)
            return {
                success: true,
                user: data.user,
                token : data.token
            };
        }
        else{
            toast.error(data.message);
            return { success: false };
        }
        } catch (error) {
            const errorMsg =
            error.response?.data?.message || error.message || "Something went wrong";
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
        checkAuth();
    }

    const value = {
    authUser,
    loading,
    setLoading,
    setAuthUser,
    login,
    logout,
    finalizeLogin
    }

    useEffect(()=>{
        checkAuth();
    },[])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )

}