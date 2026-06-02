const nodemailer = require('nodemailer');

const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendEmail = async ({ to, subject, text, html }) => {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER) {
        console.log('[Email skipped - not configured]', { to, subject, text });
        return;
    }

    const message = {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text,
        html,
    };

    await transport.sendMail(message);
};

module.exports = sendEmail;
