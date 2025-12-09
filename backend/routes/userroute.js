    import express from "express";
    import { register, verifyUser, reverifyEmail, login, logout, forgotPassword, verifyOtp, changePassword, allusers, getuser } from "../controllers/usercontroller.js"; // Import all at once
    import { isAdmin, isAuthenticated } from "../middleware/isauthenticated.js";


    const router = express.Router();

    router.post("/register", register);
    router.post("/verifyuser", verifyUser);
    router.post("/reverifyemail", reverifyEmail); // Fixed path
    router.post("/login", login);
    router.post("/logout", isAuthenticated, logout);
    router.post("/forgotpassword", forgotPassword);
    router.post("/verifyotp", verifyOtp)
  router.post("/changepassword", changePassword);
  router.get("/allusers",isAuthenticated,isAdmin, allusers);
   router.get("/getuser:user-Id", getuser);



    export default router;
