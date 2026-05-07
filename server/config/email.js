// Simple email module that just logs
const sendResetEmail = async (email, resetLink) => {
    console.log('=========================================');
    console.log('📧 PASSWORD RESET EMAIL (Mock)');
    console.log('To:', email);
    console.log('Reset Link:', resetLink);
    console.log('=========================================');
    console.log('\n✅ This is where a real email would be sent.');
    console.log('For now, copy the link above into your browser.\n');
    return true;
};

module.exports = { sendResetEmail };