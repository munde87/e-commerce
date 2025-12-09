import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendotpmail = async (otp, email) => {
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
            subject: "password Reset OTP",
            html: `
             <h1>Password Reset Request</h1>
<p>Hello,</p>
<p>We received a request to reset the password for your account associated with this email address. To proceed with resetting your password, please use the One-Time Password (OTP) provided below:</p>
<h2 style="color: #2E86C1;">${otp}</h2>
<p>This OTP is valid for the next <strong>10 minutes</strong>. Please make sure to use it before it expires.</p>
<p>For your security:</p>
<ul>
    <li>Do not share this OTP with anyone.</li>
    <li>If you did not request a password reset, you can safely ignore this email.</li>
    <li>This OTP can only be used once.</li>
</ul>
<p>We recommend that you reset your password immediately if you suspect any suspicious activity on your account.</p>
<p>Thank you,<br><strong>The Quiz Maker Team</strong></p>

            `
        };

        await transporter.sendMail(mailOptions);
        console.log("otp email sent to:", email);

    } catch (error) {
        console.error("Email error:", error.message);
    }
};
