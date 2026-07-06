const getBaseTemplate = (title, content, fallbackUrl) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f4f5; margin: 0; padding: 0; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); margin-top: 40px; margin-bottom: 40px; }
    .logo { text-align: center; margin-bottom: 30px; }
    .logo h1 { color: #f97316; margin: 0; font-size: 28px; letter-spacing: -0.5px; }
    .content { color: #3f3f46; line-height: 1.6; font-size: 16px; }
    .greeting { font-size: 20px; font-weight: 600; color: #18181b; margin-bottom: 20px; }
    .button-container { text-align: center; margin: 35px 0; }
    .button { background-color: #f97316; color: #ffffff !important; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; display: inline-block; font-size: 16px; }
    .fallback { margin-top: 30px; font-size: 14px; color: #71717a; border-top: 1px solid #e4e4e7; padding-top: 20px; word-break: break-all; }
    .footer { text-align: center; margin-top: 40px; font-size: 13px; color: #a1a1aa; }
    .security-note { margin-top: 20px; font-size: 14px; color: #71717a; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">
      <h1>Premium Store</h1>
    </div>
    <div class="content">
      ${content}
      <div class="fallback">
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <a href="${fallbackUrl}" style="color: #f97316;">${fallbackUrl}</a>
      </div>
      <p class="security-note">If you didn't request this email, you can safely ignore it.</p>
    </div>
  </div>
  <div class="footer">
    &copy; ${new Date().getFullYear()} Premium Store. All rights reserved.
  </div>
</body>
</html>
`;

exports.getVerificationEmailTemplate = (name, verifyUrl) => {
  const content = `
    <div class="greeting">Hi ${name},</div>
    <p>Welcome to Premium Store! We're excited to have you on board.</p>
    <p>Please click the button below to verify your email address and activate your account. This link will expire in 1 hour.</p>
    <div class="button-container">
      <a href="${verifyUrl}" class="button">Verify Email Address</a>
    </div>
  `;
  return getBaseTemplate('Verify Your Email', content, verifyUrl);
};

exports.getResetPasswordEmailTemplate = (name, resetUrl) => {
  const greeting = name ? `<div class="greeting">Hi ${name},</div>` : '<div class="greeting">Hello,</div>';
  const content = `
    ${greeting}
    <p>We received a request to reset the password for your account.</p>
    <p>Click the button below to set a new password. This link will expire in 1 hour.</p>
    <div class="button-container">
      <a href="${resetUrl}" class="button">Reset Password</a>
    </div>
  `;
  return getBaseTemplate('Reset Your Password', content, resetUrl);
};
