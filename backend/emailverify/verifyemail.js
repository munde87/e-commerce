import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const verifyemail = async (token, email) => {
    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.MAIL_USER,
            to: email,
            subject: "Verify Your Email",
            html: `
                <h1 style="color:#333;">Welcome to Our Platform!</h1>
<p style="font-size:16px; color:#555;">
  Hi there! 👋<br/><br/>
  Thank you for signing up. Before you can access all the features of our platform, we need to make sure this email belongs to you. Verifying your email is quick and easy.
</p>

<p style="font-size:16px; color:#555;">
  Just click the button below to confirm your email address and get started on your journey with us:
</p>

<a href="http://localhost:5173/verify/${token}"
   style="display:inline-block; padding:15px 30px; background:#4CAF50; color:white; text-decoration:none; border-radius:8px; font-weight:bold; font-size:16px; margin:10px 0;">
   Verify My Email
</a>

<p style="font-size:14px; color:#777;">
  ⚠️ <strong>Important:</strong> This link is valid for <strong>30 minutes</strong>. If it expires, you can request a new verification link anytime from our website.
</p>

<hr style="border:none; border-top:1px solid #eee; margin:20px 0;"/>

<p style="font-size:14px; color:#555;">
  If you didn’t create an account with us, you can safely ignore this email. Your information will remain secure and no action is needed.
</p>

<p style="font-size:16px; color:#333;">
  We’re thrilled to have you on board! 🚀<br/>
  – The Team
</p>

            `
        };

        await transporter.sendMail(mailOptions);
        console.log("Verification email sent to:", email);

    } catch (error) {
        console.error("Email error:", error.message);
    }
};
